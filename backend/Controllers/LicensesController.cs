using backend.Data;
using backend.Dtos.Clubs;
using backend.Entities;
using backend.Services.Audit;
using backend.Services.Auth;
using backend.Services.Email;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers;

/// <summary>
/// Club licensing - the first decision workflow (see FFMS blueprint §05): a club submits,
/// an admin decides, and the decision + notification email commit in one transaction. League
/// and Staff also read this (read-only, via not being Admin/Club for the per-action overrides
/// below) - League to know which clubs are eligible for fixtures when setting up a season,
/// Staff because LeagueWorkspaceService pulls license status into its shared workspace view.
/// </summary>
[ApiController]
[Route("api/licenses")]
[Authorize(Roles = $"{Roles.Admin},{Roles.Club},{Roles.League},{Roles.Staff}")]
public class LicensesController : ControllerBase
{
    private readonly ApplicationDbContext _db;
    private readonly ICurrentUserService _currentUser;
    private readonly IAuditLogger _auditLogger;
    private readonly IEmailOutbox _emailOutbox;

    public LicensesController(ApplicationDbContext db, ICurrentUserService currentUser, IAuditLogger auditLogger, IEmailOutbox emailOutbox)
    {
        _db = db;
        _currentUser = currentUser;
        _auditLogger = auditLogger;
        _emailOutbox = emailOutbox;
    }

    /// <summary>Lists licenses. A Club-role token only ever sees its own (enforced by the EF query filter) - Admin sees all.</summary>
    [HttpGet]
    public async Task<ActionResult<List<LicenseResponse>>> List(CancellationToken ct)
    {
        var licenses = await _db.ClubLicenses.AsNoTracking().Include(l => l.Club).OrderByDescending(l => l.SubmittedAt).ToListAsync(ct);
        return Ok(licenses.Select(l => ToResponse(l)));
    }

    /// <summary>Gets a single license by id (still subject to the same club-scoping as List).</summary>
    [HttpGet("{id:guid}")]
    public async Task<ActionResult<LicenseResponse>> Get(Guid id, CancellationToken ct)
    {
        var license = await _db.ClubLicenses.AsNoTracking().Include(l => l.Club).FirstOrDefaultAsync(l => l.Id == id, ct);
        if (license is null) return NotFound();
        return Ok(ToResponse(license));
    }

    /// <summary>Submits a license application for the signed-in Club user's own club.</summary>
    [HttpPost]
    [Authorize(Roles = Roles.Club)]
    public async Task<ActionResult<LicenseResponse>> Submit(SubmitLicenseRequest request, CancellationToken ct)
    {
        var clubId = _currentUser.ClubId;
        if (clubId is null)
        {
            return BadRequest(new { message = "This account has no club scope." });
        }

        var alreadyExists = await _db.ClubLicenses.AnyAsync(l => l.ClubId == clubId && l.Season == request.Season, ct);
        if (alreadyExists)
        {
            return Conflict(new { message = $"A license application for season '{request.Season}' already exists." });
        }

        var license = new ClubLicense
        {
            ClubId = clubId.Value,
            Season = request.Season,
            HasGroundCert = request.HasGroundCert,
            HasFinancials = request.HasFinancials,
            HasInsurance = request.HasInsurance,
            HasInspection = request.HasInspection,
        };

        _db.ClubLicenses.Add(license);
        await _db.SaveChangesAsync(ct);

        var club = await _db.Clubs.FindAsync([clubId.Value], ct);
        return CreatedAtAction(nameof(Get), new { id = license.Id }, ToResponse(license, club));
    }

    /// <summary>
    /// Approves, fines, or rejects a license. Admin only. Writes the status change and an
    /// AuditLog row in the same transaction, and queues the decision email via the outbox -
    /// none of this blocks on actually sending mail (see FFMS blueprint §01/§05).
    /// </summary>
    [HttpPatch("{id:guid}/decision")]
    [Authorize(Roles = Roles.Admin)]
    public async Task<ActionResult<LicenseResponse>> Decide(Guid id, LicenseDecisionRequest request, CancellationToken ct)
    {
        if (request.Status == ClubLicenseStatus.Pending)
        {
            return BadRequest(new { message = "Status must be Licensed, LicensedWithFine, or Rejected." });
        }
        if (request.Status == ClubLicenseStatus.LicensedWithFine && (request.FineRwf is null || request.FineRwf <= 0))
        {
            return BadRequest(new { message = "FineRwf is required and must be positive for LicensedWithFine." });
        }
        if (request.Status == ClubLicenseStatus.Rejected && string.IsNullOrWhiteSpace(request.RejectionReason))
        {
            return BadRequest(new { message = "RejectionReason is required when rejecting." });
        }

        var performedBy = _currentUser.UserId;
        if (performedBy is null) return Unauthorized();

        // Admin bypasses the Club-scoped query filter (see DbContext.OnModelCreating), so this
        // reaches the license regardless of which club it belongs to.
        var license = await _db.ClubLicenses.Include(l => l.Club).FirstOrDefaultAsync(l => l.Id == id, ct);
        if (license is null) return NotFound();

        var club = await _db.Clubs.FindAsync([license.ClubId], ct);
        if (club is null) return NotFound();

        var clubUser = await _db.Users.FirstOrDefaultAsync(u => u.ClubId == license.ClubId, ct);

        await using var tx = await _db.Database.BeginTransactionAsync(ct);

        var previousStatus = license.Status;
        license.Status = request.Status;
        license.FineRwf = request.Status == ClubLicenseStatus.LicensedWithFine ? request.FineRwf : null;
        license.RejectionReason = request.Status == ClubLicenseStatus.Rejected ? request.RejectionReason : null;
        license.DecidedAt = DateTime.UtcNow;
        license.DecidedBy = performedBy;

        _auditLogger.Log("ClubLicense", license.Id, request.Status.ToString(), performedBy.Value, new
        {
            before = new { status = previousStatus.ToString() },
            after = new { status = license.Status.ToString(), license.FineRwf, license.RejectionReason },
        });

        if (clubUser?.Email is not null)
        {
            var templateKey = request.Status switch
            {
                ClubLicenseStatus.Licensed => EmailTemplateKeys.LicenseApproved,
                ClubLicenseStatus.LicensedWithFine => EmailTemplateKeys.LicenseFined,
                ClubLicenseStatus.Rejected => EmailTemplateKeys.LicenseRejected,
                _ => throw new InvalidOperationException(),
            };

            _emailOutbox.Enqueue(templateKey, clubUser.Email, clubUser.Id, new
            {
                displayName = clubUser.DisplayName,
                clubName = club.Name,
                season = license.Season,
                fineRwf = license.FineRwf?.ToString() ?? "",
                rejectionReason = license.RejectionReason ?? "",
            });
        }

        await _db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);

        return Ok(ToResponse(license, club));
    }

    private static LicenseResponse ToResponse(ClubLicense l, Club? club = null) => new(
        l.Id, l.ClubId, (club ?? l.Club)?.Name ?? string.Empty, l.Season, l.Status,
        l.FineRwf, l.RejectionReason, l.HasGroundCert, l.HasFinancials, l.HasInsurance, l.HasInspection,
        l.SubmittedAt, l.DecidedAt, l.DecidedBy);
}
