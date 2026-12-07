using backend.Data;
using backend.Dtos.Players;
using backend.Entities;
using backend.Services.Audit;
using backend.Services.Auth;
using backend.Services.Email;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers;

/// <summary>
/// Transfers - a receiving club (ToClub) requests to sign a player currently registered to
/// another club (FromClub), either the club itself or Staff submitting on its behalf. Same
/// decision-workflow shape as RegistrationsController: a request is submitted, Admin decides,
/// and on approval the player's Club changes hands. Class-level roles gate List/Get; each
/// action below narrows further via its own [Authorize] (combined with AND, not overridden).
/// </summary>
[ApiController]
[Route("api/transfers")]
[Authorize(Roles = $"{Roles.Admin},{Roles.Club},{Roles.Staff}")]
public class TransfersController : ControllerBase
{
    private readonly ApplicationDbContext _db;
    private readonly ICurrentUserService _currentUser;
    private readonly IAuditLogger _auditLogger;
    private readonly IEmailOutbox _emailOutbox;

    public TransfersController(ApplicationDbContext db, ICurrentUserService currentUser, IAuditLogger auditLogger, IEmailOutbox emailOutbox)
    {
        _db = db;
        _currentUser = currentUser;
        _auditLogger = auditLogger;
        _emailOutbox = emailOutbox;
    }

    /// <summary>Lists transfers. A Club-role token sees transfers where its club is either side (EF query filter) - Admin sees all.</summary>
    [HttpGet]
    public async Task<ActionResult<List<TransferResponse>>> List(CancellationToken ct)
    {
        var transfers = await Query().OrderByDescending(t => t.SubmittedAt).ToListAsync(ct);
        return Ok(transfers.Select(ToResponse));
    }

    /// <summary>Gets a single transfer, subject to the same scoping as List.</summary>
    [HttpGet("{id:guid}")]
    public async Task<ActionResult<TransferResponse>> Get(Guid id, CancellationToken ct)
    {
        var transfer = await Query().FirstOrDefaultAsync(t => t.Id == id, ct);
        if (transfer is null) return NotFound();
        return Ok(ToResponse(transfer));
    }

    /// <summary>
    /// Submits a request to sign a player currently registered to another club. A Club user
    /// submits for its own club; a Staff user (operations, submitting on a club's behalf) must
    /// supply ToClubId instead.
    /// </summary>
    [HttpPost]
    [Authorize(Roles = $"{Roles.Club},{Roles.Staff}")]
    public async Task<ActionResult<TransferResponse>> Submit(SubmitTransferRequest request, CancellationToken ct)
    {
        var userId = _currentUser.UserId;
        if (userId is null) return Unauthorized();

        Guid toClubId;
        if (_currentUser.Role == Roles.Staff)
        {
            if (request.ToClubId is null)
            {
                return BadRequest(new { message = "ToClubId is required when submitting on a club's behalf." });
            }
            if (!await _db.Clubs.AnyAsync(c => c.Id == request.ToClubId, ct))
            {
                return BadRequest(new { message = "Unknown club." });
            }
            toClubId = request.ToClubId.Value;
        }
        else
        {
            if (_currentUser.ClubId is null)
            {
                return BadRequest(new { message = "This account has no club scope." });
            }
            toClubId = _currentUser.ClubId.Value;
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
            return BadRequest(new { message = $"Transfer window '{window.Name}' is not currently open." });
        }

        var player = await _db.Players.FirstOrDefaultAsync(p => p.Id == request.PlayerId, ct);
        if (player is null) return NotFound(new { message = "Player not found." });
        if (player.ClubId is null)
        {
            return BadRequest(new { message = "This player is not currently registered to any club." });
        }
        if (player.ClubId == toClubId)
        {
            return BadRequest(new { message = "This player is already registered to that club." });
        }

        var alreadyPending = await _db.Transfers.AnyAsync(t => t.PlayerId == player.Id && t.Status == TransferStatus.Pending, ct);
        if (alreadyPending)
        {
            return Conflict(new { message = "This player already has a pending transfer request." });
        }

        var transfer = new Transfer
        {
            PlayerId = player.Id,
            FromClubId = player.ClubId.Value,
            ToClubId = toClubId,
            RegistrationWindowId = window.Id,
            ContractStartDate = request.ContractStartDate,
            ContractEndDate = request.ContractEndDate,
            TransferFeeRwf = request.TransferFeeRwf,
            SubmittedBy = userId.Value,
        };
        _db.Transfers.Add(transfer);

        var submittingUser = await _db.Users.FindAsync([userId.Value], ct);
        if (submittingUser?.Email is not null)
        {
            var fromClub = await _db.Clubs.FindAsync([player.ClubId.Value], ct);
            _emailOutbox.Enqueue(EmailTemplateKeys.TransferSubmitted, submittingUser.Email, submittingUser.Id, new
            {
                displayName = submittingUser.DisplayName,
                playerName = $"{player.FirstName} {player.LastName}",
                fromClubName = fromClub?.Name ?? "",
            });
        }

        await _db.SaveChangesAsync(ct);

        var full = await Query().FirstAsync(t => t.Id == transfer.Id, ct);
        return CreatedAtAction(nameof(Get), new { id = transfer.Id }, ToResponse(full));
    }

    /// <summary>Approves or rejects a transfer. Admin only. On approval, the player's Club moves from FromClub to ToClub.</summary>
    [HttpPatch("{id:guid}/decision")]
    [Authorize(Roles = Roles.Admin)]
    public async Task<ActionResult<TransferResponse>> Decide(Guid id, TransferDecisionRequest request, CancellationToken ct)
    {
        if (request.Status == TransferStatus.Pending)
        {
            return BadRequest(new { message = "Status must be Approved or Rejected." });
        }
        if (request.Status == TransferStatus.Rejected && string.IsNullOrWhiteSpace(request.Remarks))
        {
            return BadRequest(new { message = "Remarks is required when rejecting." });
        }

        var performedBy = _currentUser.UserId;
        if (performedBy is null) return Unauthorized();

        var transfer = await _db.Transfers.Include(t => t.Player).Include(t => t.FromClub).Include(t => t.ToClub).FirstOrDefaultAsync(t => t.Id == id, ct);
        if (transfer is null) return NotFound();
        if (transfer.Status != TransferStatus.Pending)
        {
            return Conflict(new { message = "This transfer has already been decided." });
        }

        var fromClubUser = await _db.Users.FirstOrDefaultAsync(u => u.ClubId == transfer.FromClubId, ct);
        var toClubUser = await _db.Users.FirstOrDefaultAsync(u => u.ClubId == transfer.ToClubId, ct);

        await using var tx = await _db.Database.BeginTransactionAsync(ct);

        var previousStatus = transfer.Status;
        transfer.Status = request.Status;
        transfer.Remarks = request.Remarks;
        transfer.ReviewedAt = DateTime.UtcNow;
        transfer.ReviewedBy = performedBy;

        if (request.Status == TransferStatus.Approved)
        {
            transfer.Player!.ClubId = transfer.ToClubId;
        }

        _auditLogger.Log("Transfer", transfer.Id, request.Status.ToString(), performedBy.Value, new
        {
            before = new { status = previousStatus.ToString() },
            after = new { status = transfer.Status.ToString(), transfer.Remarks },
        });

        var templateKey = request.Status == TransferStatus.Approved ? EmailTemplateKeys.TransferApproved : EmailTemplateKeys.TransferRejected;
        foreach (var recipient in new[] { fromClubUser, toClubUser })
        {
            if (recipient?.Email is null) continue;
            _emailOutbox.Enqueue(templateKey, recipient.Email, recipient.Id, new
            {
                displayName = recipient.DisplayName,
                playerName = $"{transfer.Player!.FirstName} {transfer.Player!.LastName}",
                fromClubName = transfer.FromClub?.Name ?? "",
                toClubName = transfer.ToClub?.Name ?? "",
                remarks = transfer.Remarks ?? "",
            });
        }

        await _db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);

        var full = await Query().FirstAsync(t => t.Id == transfer.Id, ct);
        return Ok(ToResponse(full));
    }

    private IQueryable<Transfer> Query() => _db.Transfers
        .AsNoTracking()
        .Include(t => t.Player)
        .Include(t => t.FromClub)
        .Include(t => t.ToClub);

    private static TransferResponse ToResponse(Transfer t) => new(
        t.Id, t.PlayerId, $"{t.Player!.FirstName} {t.Player!.LastName}",
        t.FromClubId, t.FromClub?.Name ?? string.Empty,
        t.ToClubId, t.ToClub?.Name ?? string.Empty,
        t.RegistrationWindowId, t.ContractStartDate, t.ContractEndDate, t.TransferFeeRwf,
        t.Status, t.SubmittedAt, t.SubmittedBy, t.ReviewedAt, t.ReviewedBy, t.Remarks);
}
