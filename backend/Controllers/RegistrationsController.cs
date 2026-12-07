using backend.Data;
using backend.Dtos.Players;
using backend.Entities;
using backend.Services.Audit;
using backend.Services.Auth;
using backend.Services.Email;
using backend.Services.Storage;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers;

/// <summary>
/// Player registration - new signings and renewals. Same decision-workflow shape as
/// LicensesController: a club submits, an admin decides, and the decision + notification
/// email commit in one transaction (see FFMS blueprint §05).
/// </summary>
[ApiController]
[Route("api/registrations")]
[Authorize(Roles = $"{Roles.Admin},{Roles.Club}")]
public class RegistrationsController : ControllerBase
{
    private readonly ApplicationDbContext _db;
    private readonly ICurrentUserService _currentUser;
    private readonly IAuditLogger _auditLogger;
    private readonly IEmailOutbox _emailOutbox;
    private readonly IFileStorage _fileStorage;

    public RegistrationsController(
        ApplicationDbContext db,
        ICurrentUserService currentUser,
        IAuditLogger auditLogger,
        IEmailOutbox emailOutbox,
        IFileStorage fileStorage)
    {
        _db = db;
        _currentUser = currentUser;
        _auditLogger = auditLogger;
        _emailOutbox = emailOutbox;
        _fileStorage = fileStorage;
    }

    /// <summary>Lists registrations. A Club-role token only ever sees its own (EF query filter) - Admin sees all.</summary>
    [HttpGet]
    public async Task<ActionResult<List<RegistrationResponse>>> List(CancellationToken ct)
    {
        var registrations = await Query().OrderByDescending(r => r.SubmittedAt).ToListAsync(ct);
        return Ok(await ToResponsesAsync(registrations, ct));
    }

    /// <summary>Gets a single registration, subject to the same scoping as List.</summary>
    [HttpGet("{id:guid}")]
    public async Task<ActionResult<RegistrationResponse>> Get(Guid id, CancellationToken ct)
    {
        var registration = await Query().FirstOrDefaultAsync(r => r.Id == id, ct);
        if (registration is null) return NotFound();
        return Ok((await ToResponsesAsync([registration], ct)).Single());
    }

    /// <summary>
    /// Submits a New or Renewal registration for the signed-in Club user's own club.
    /// New: supply the player's bio fields - a Player row is created, unapproved (ClubId stays
    /// null until a decision is made). Renewal: supply PlayerId for a player already on this
    /// club's squad.
    /// </summary>
    [HttpPost]
    [Authorize(Roles = Roles.Club)]
    public async Task<ActionResult<RegistrationResponse>> Submit(SubmitRegistrationRequest request, CancellationToken ct)
    {
        var clubId = _currentUser.ClubId;
        var userId = _currentUser.UserId;
        if (clubId is null || userId is null)
        {
            return BadRequest(new { message = "This account has no club scope." });
        }

        if (request.ContractEndDate <= request.ContractStartDate)
        {
            return BadRequest(new { message = "ContractEndDate must be after ContractStartDate." });
        }

        var window = await _db.RegistrationWindows.FindAsync([request.RegistrationWindowId], ct);
        if (window is null)
        {
            return BadRequest(new { message = "Unknown registration window." });
        }
        if (!window.IsOpenAt(DateTime.UtcNow))
        {
            return BadRequest(new { message = $"Registration window '{window.Name}' is not currently open." });
        }

        Player player;

        if (request.RegistrationType == RegistrationType.New)
        {
            if (string.IsNullOrWhiteSpace(request.FirstName) || string.IsNullOrWhiteSpace(request.LastName) ||
                request.DateOfBirth is null || string.IsNullOrWhiteSpace(request.Nationality) ||
                string.IsNullOrWhiteSpace(request.NationalIdOrPassport) || request.Position is null)
            {
                return BadRequest(new { message = "FirstName, LastName, DateOfBirth, Nationality, NationalIdOrPassport and Position are required for a New registration." });
            }
            if (request.IsForeign && (request.ForeignFeeRwf is null || request.ForeignFeeRwf <= 0))
            {
                return BadRequest(new { message = "ForeignFeeRwf is required and must be positive for a foreign player." });
            }

            player = new Player
            {
                FirstName = request.FirstName,
                LastName = request.LastName,
                DateOfBirth = request.DateOfBirth.Value,
                Nationality = request.Nationality,
                NationalIdOrPassport = request.NationalIdOrPassport,
                Position = request.Position.Value,
                IsForeign = request.IsForeign,
            };
            _db.Players.Add(player);
        }
        else
        {
            if (request.PlayerId is null)
            {
                return BadRequest(new { message = "PlayerId is required for a Renewal registration." });
            }

            var existing = await _db.Players.FirstOrDefaultAsync(p => p.Id == request.PlayerId, ct);
            if (existing is null) return NotFound(new { message = "Player not found." });
            if (existing.ClubId != clubId)
            {
                return Forbid();
            }
            player = existing;
        }

        var registration = new PlayerRegistration
        {
            PlayerId = player.Id,
            Player = player,
            ClubId = clubId.Value,
            RegistrationWindowId = window.Id,
            RegistrationType = request.RegistrationType,
            ContractStartDate = request.ContractStartDate,
            ContractEndDate = request.ContractEndDate,
            ForeignFeeRwf = player.IsForeign ? request.ForeignFeeRwf : null,
            SubmittedBy = userId.Value,
        };
        _db.PlayerRegistrations.Add(registration);

        if (request.Documents is not null)
        {
            foreach (var doc in request.Documents)
            {
                _db.PlayerDocuments.Add(new PlayerDocument
                {
                    PlayerRegistrationId = registration.Id,
                    Type = doc.Type,
                    StoredPath = doc.StoredPath,
                    ContentType = doc.ContentType,
                    SizeBytes = doc.SizeBytes,
                });
            }
        }

        var submittingUser = await _db.Users.FindAsync([userId.Value], ct);
        if (submittingUser?.Email is not null)
        {
            _emailOutbox.Enqueue(EmailTemplateKeys.RegistrationSubmitted, submittingUser.Email, submittingUser.Id, new
            {
                displayName = submittingUser.DisplayName,
                playerName = $"{player.FirstName} {player.LastName}",
                referenceId = registration.Id.ToString(),
            });
        }

        await _db.SaveChangesAsync(ct);

        var full = await Query().FirstAsync(r => r.Id == registration.Id, ct);
        return CreatedAtAction(nameof(Get), new { id = registration.Id }, (await ToResponsesAsync([full], ct)).Single());
    }

    /// <summary>
    /// Uploads one registration document (PDF, max 5 MB) and returns its storage key - call
    /// this once per file before submitting, then pass the returned info in
    /// SubmitRegistrationRequest.Documents.
    /// </summary>
    [HttpPost("documents/upload")]
    [Authorize(Roles = Roles.Club)]
    [RequestSizeLimit(5_500_000)]
    public async Task<ActionResult<UploadedDocumentResponse>> UploadDocument(IFormFile? file, CancellationToken ct)
    {
        if (file is null || file.Length == 0)
        {
            return BadRequest(new { message = "No file provided." });
        }
        if (file.Length > 5_000_000)
        {
            return BadRequest(new { message = "File must be 5 MB or smaller." });
        }
        if (file.ContentType != "application/pdf")
        {
            return BadRequest(new { message = "Only PDF files are accepted." });
        }

        await using var stream = file.OpenReadStream();
        var (key, size) = await _fileStorage.SaveAsync(stream, file.FileName, ct);
        return Ok(new UploadedDocumentResponse(key, file.ContentType, size));
    }

    /// <summary>Downloads one document attached to a registration, subject to the same scoping as Get.</summary>
    [HttpGet("{registrationId:guid}/documents/{documentId:guid}/download")]
    public async Task<IActionResult> DownloadDocument(Guid registrationId, Guid documentId, CancellationToken ct)
    {
        var registration = await Query().FirstOrDefaultAsync(r => r.Id == registrationId, ct);
        if (registration is null) return NotFound();

        var document = await _db.PlayerDocuments.FirstOrDefaultAsync(d => d.Id == documentId && d.PlayerRegistrationId == registrationId, ct);
        if (document is null) return NotFound();

        var stream = await _fileStorage.OpenAsync(document.StoredPath, ct);
        if (stream is null) return NotFound(new { message = "This document's file is not available." });

        var fileName = $"{document.Type}-{document.Id:N}.pdf";
        return File(stream, document.ContentType ?? "application/octet-stream", fileName);
    }

    /// <summary>
    /// Approves or rejects a registration. Admin only. On approval: sets Player.ClubId,
    /// generates a license number, and (FR2.4) blocks approval of a foreign player's
    /// registration until the fee has been marked paid.
    /// </summary>
    [HttpPatch("{id:guid}/decision")]
    [Authorize(Roles = Roles.Admin)]
    public async Task<ActionResult<RegistrationResponse>> Decide(Guid id, RegistrationDecisionRequest request, CancellationToken ct)
    {
        if (request.Status == PlayerRegistrationStatus.Pending)
        {
            return BadRequest(new { message = "Status must be Approved or Rejected." });
        }
        if (request.Status == PlayerRegistrationStatus.Rejected && string.IsNullOrWhiteSpace(request.Remarks))
        {
            return BadRequest(new { message = "Remarks is required when rejecting." });
        }

        var performedBy = _currentUser.UserId;
        if (performedBy is null) return Unauthorized();

        var registration = await _db.PlayerRegistrations.Include(r => r.Player).Include(r => r.Club).FirstOrDefaultAsync(r => r.Id == id, ct);
        if (registration is null) return NotFound();
        if (registration.Status != PlayerRegistrationStatus.Pending)
        {
            return Conflict(new { message = "This registration has already been decided." });
        }

        if (request.Status == PlayerRegistrationStatus.Approved && registration.Player!.IsForeign && registration.FeePaidAt is null)
        {
            return BadRequest(new { message = "The foreign registration fee must be marked paid before this registration can be approved." });
        }

        var clubUser = await _db.Users.FirstOrDefaultAsync(u => u.ClubId == registration.ClubId, ct);

        await using var tx = await _db.Database.BeginTransactionAsync(ct);

        var previousStatus = registration.Status;
        registration.Status = request.Status;
        registration.Remarks = request.Remarks;
        registration.ReviewedAt = DateTime.UtcNow;
        registration.ReviewedBy = performedBy;

        if (request.Status == PlayerRegistrationStatus.Approved)
        {
            registration.Player!.ClubId = registration.ClubId;
            registration.Player!.LicenseNumber ??= GenerateLicenseNumber();
        }

        _auditLogger.Log("PlayerRegistration", registration.Id, request.Status.ToString(), performedBy.Value, new
        {
            before = new { status = previousStatus.ToString() },
            after = new { status = registration.Status.ToString(), registration.Remarks },
        });

        if (clubUser?.Email is not null)
        {
            var templateKey = request.Status == PlayerRegistrationStatus.Approved
                ? EmailTemplateKeys.RegistrationApproved
                : EmailTemplateKeys.RegistrationRejected;

            _emailOutbox.Enqueue(templateKey, clubUser.Email, clubUser.Id, new
            {
                displayName = clubUser.DisplayName,
                playerName = $"{registration.Player!.FirstName} {registration.Player!.LastName}",
                licenseNumber = registration.Player!.LicenseNumber ?? "",
                remarks = registration.Remarks ?? "",
            });
        }

        await _db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);

        var full = await Query().FirstAsync(r => r.Id == registration.Id, ct);
        return Ok((await ToResponsesAsync([full], ct)).Single());
    }

    /// <summary>Marks a foreign registration's fee as paid - stands in for a real payment reconciliation step.</summary>
    [HttpPatch("{id:guid}/mark-fee-paid")]
    [Authorize(Roles = Roles.Admin)]
    public async Task<IActionResult> MarkFeePaid(Guid id, CancellationToken ct)
    {
        var registration = await _db.PlayerRegistrations.FirstOrDefaultAsync(r => r.Id == id, ct);
        if (registration is null) return NotFound();
        if (registration.ForeignFeeRwf is null)
        {
            return BadRequest(new { message = "This registration has no foreign fee to pay." });
        }
        if (registration.FeePaidAt is not null)
        {
            return Conflict(new { message = "Fee already marked paid." });
        }

        registration.FeePaidAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
        return NoContent();
    }

    private IQueryable<PlayerRegistration> Query() => _db.PlayerRegistrations
        .AsNoTracking()
        .Include(r => r.Player)
        .Include(r => r.Club);

    /// <summary>PlayerDocument has no inverse navigation property, so documents for all given registrations are batch-loaded in one query (avoids N+1).</summary>
    private async Task<List<RegistrationResponse>> ToResponsesAsync(List<PlayerRegistration> registrations, CancellationToken ct)
    {
        var ids = registrations.Select(r => r.Id).ToList();
        var documentsByRegistration = (await _db.PlayerDocuments
                .Where(d => ids.Contains(d.PlayerRegistrationId))
                .ToListAsync(ct))
            .GroupBy(d => d.PlayerRegistrationId)
            .ToDictionary(g => g.Key, g => g
                .Select(d => new PlayerDocumentResponse(d.Id, d.Type, d.StoredPath, d.ContentType, d.SizeBytes, d.CreatedAt))
                .ToList());

        return registrations.Select(r => new RegistrationResponse(
            r.Id, r.PlayerId, $"{r.Player!.FirstName} {r.Player!.LastName}", r.ClubId, r.Club?.Name ?? string.Empty,
            r.RegistrationWindowId, r.RegistrationType, r.ContractStartDate, r.ContractEndDate,
            r.ForeignFeeRwf, r.FeePaidAt, r.Status, r.SubmittedAt, r.SubmittedBy, r.ReviewedAt, r.ReviewedBy, r.Remarks,
            documentsByRegistration.GetValueOrDefault(r.Id, []))).ToList();
    }

    private static string GenerateLicenseNumber() => $"LIC-{Guid.NewGuid().ToString("N")[..8].ToUpperInvariant()}";
}
