using backend.Data;
using backend.Dtos.AccessRequests;
using backend.Entities;
using backend.Services.Auth;
using backend.Services.Email;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers;

/// <summary>
/// Self-service account requests. Submitting is anonymous; only an Admin can approve
/// (which actually creates the AppUser, same provisioning as UsersController.Create) or
/// reject one.
/// </summary>
[ApiController]
[Route("api/access-requests")]
[EnableRateLimiting("auth")]
public class AccessRequestsController : ControllerBase
{
    private static readonly string[] SelfRequestableRoles = Roles.All.Where(r => r != Roles.Admin).ToArray();

    private readonly ApplicationDbContext _db;
    private readonly UserManager<AppUser> _userManager;
    private readonly IOtpService _otpService;
    private readonly IEmailOutbox _emailOutbox;
    private readonly ICurrentUserService _currentUser;

    public AccessRequestsController(
        ApplicationDbContext db,
        UserManager<AppUser> userManager,
        IOtpService otpService,
        IEmailOutbox emailOutbox,
        ICurrentUserService currentUser)
    {
        _db = db;
        _userManager = userManager;
        _otpService = otpService;
        _emailOutbox = emailOutbox;
        _currentUser = currentUser;
    }

    /// <summary>Submits a new access request. Anonymous - this is how someone without an account asks for one.</summary>
    [HttpPost]
    public async Task<ActionResult<AccessRequestResponse>> Create(CreateAccessRequestRequest request, CancellationToken ct)
    {
        if (!SelfRequestableRoles.Contains(request.RequestedRole))
        {
            return BadRequest(new { message = $"Role must be one of: {string.Join(", ", SelfRequestableRoles)}." });
        }
        if (request.RequestedRole == Roles.Club && request.ClubId is null)
        {
            return BadRequest(new { message = "ClubId is required for the Club role." });
        }
        if (request.RequestedRole != Roles.Club && request.ClubId is not null)
        {
            return BadRequest(new { message = "ClubId may only be set for the Club role." });
        }

        var existingUser = await _userManager.FindByEmailAsync(request.Email);
        if (existingUser is not null)
        {
            return Conflict(new { message = "A user with this email already exists. Sign in instead." });
        }

        var hasPending = await _db.AccessRequests
            .AnyAsync(r => r.Email == request.Email && r.Status == AccessRequestStatus.Pending, ct);
        if (hasPending)
        {
            return Conflict(new { message = "A request for this email is already pending review." });
        }

        if (request.ClubId is not null)
        {
            var clubExists = await _db.Clubs.AnyAsync(c => c.Id == request.ClubId, ct);
            if (!clubExists) return BadRequest(new { message = "Club not found." });
        }

        var accessRequest = new AccessRequest
        {
            FullName = request.FullName,
            Email = request.Email,
            RequestedRole = request.RequestedRole,
            ClubId = request.ClubId,
            Message = request.Message,
        };
        _db.AccessRequests.Add(accessRequest);

        _emailOutbox.Enqueue(EmailTemplateKeys.AccessRequestReceived, request.Email, null, new
        {
            displayName = request.FullName,
        });

        await _db.SaveChangesAsync(ct);

        return CreatedAtAction(nameof(Get), new { id = accessRequest.Id }, await ToResponseAsync(accessRequest, ct));
    }

    /// <summary>Lists all access requests, newest first. Admin-only review queue.</summary>
    [HttpGet]
    [Authorize(Roles = Roles.Admin)]
    public async Task<ActionResult<List<AccessRequestResponse>>> List(CancellationToken ct)
    {
        var requests = await _db.AccessRequests.AsNoTracking().OrderByDescending(r => r.SubmittedAt).ToListAsync(ct);
        var clubNames = await _db.Clubs.AsNoTracking().ToDictionaryAsync(c => c.Id, c => c.Name, ct);
        return Ok(requests.Select(r => ToResponse(r, clubNames)).ToList());
    }

    /// <summary>Gets a single access request by id.</summary>
    [HttpGet("{id:guid}")]
    [Authorize(Roles = Roles.Admin)]
    public async Task<ActionResult<AccessRequestResponse>> Get(Guid id, CancellationToken ct)
    {
        var request = await _db.AccessRequests.AsNoTracking().FirstOrDefaultAsync(r => r.Id == id, ct);
        if (request is null) return NotFound();
        return Ok(await ToResponseAsync(request, ct));
    }

    /// <summary>
    /// Approves (creating the AppUser with a generated temp password - same flow as
    /// UsersController.Create) or rejects a pending access request.
    /// </summary>
    [HttpPatch("{id:guid}/decision")]
    [Authorize(Roles = Roles.Admin)]
    public async Task<ActionResult<AccessRequestResponse>> Decide(Guid id, DecideAccessRequestRequest request, CancellationToken ct)
    {
        if (request.Status == AccessRequestStatus.Pending)
        {
            return BadRequest(new { message = "Status must be Approved or Rejected." });
        }
        if (request.Status == AccessRequestStatus.Rejected && string.IsNullOrWhiteSpace(request.RejectionReason))
        {
            return BadRequest(new { message = "RejectionReason is required when rejecting." });
        }

        var performedBy = _currentUser.UserId;
        if (performedBy is null) return Unauthorized();

        var accessRequest = await _db.AccessRequests.FirstOrDefaultAsync(r => r.Id == id, ct);
        if (accessRequest is null) return NotFound();
        if (accessRequest.Status != AccessRequestStatus.Pending)
        {
            return BadRequest(new { message = "This request has already been decided." });
        }

        await using var tx = await _db.Database.BeginTransactionAsync(ct);

        if (request.Status == AccessRequestStatus.Approved)
        {
            var existingUser = await _userManager.FindByEmailAsync(accessRequest.Email);
            if (existingUser is not null)
            {
                await tx.RollbackAsync(ct);
                return Conflict(new { message = "A user with this email already exists." });
            }

            var tempPassword = TempPasswordGenerator.Generate();
            var user = new AppUser
            {
                Email = accessRequest.Email,
                UserName = accessRequest.Email,
                DisplayName = accessRequest.FullName,
                ClubId = accessRequest.ClubId,
                EmailConfirmed = false,
                MustChangePassword = true,
            };

            var createResult = await _userManager.CreateAsync(user, tempPassword);
            if (!createResult.Succeeded)
            {
                await tx.RollbackAsync(ct);
                return BadRequest(new { message = string.Join("; ", createResult.Errors.Select(e => e.Description)) });
            }

            await _userManager.AddToRoleAsync(user, accessRequest.RequestedRole);

            var otp = await _otpService.IssueAsync(user.Id, OtpPurpose.EmailVerification, ct);

            _emailOutbox.Enqueue(EmailTemplateKeys.AccountInvited, user.Email!, user.Id, new
            {
                displayName = user.DisplayName,
                role = accessRequest.RequestedRole,
                tempPassword,
            });
            _emailOutbox.Enqueue(EmailTemplateKeys.EmailVerificationOtp, user.Email!, user.Id, new
            {
                displayName = user.DisplayName,
                code = otp,
                expiryMinutes = 10,
            });

            accessRequest.CreatedUserId = user.Id;
        }
        else
        {
            _emailOutbox.Enqueue(EmailTemplateKeys.AccessRequestRejected, accessRequest.Email, null, new
            {
                displayName = accessRequest.FullName,
                rejectionReason = request.RejectionReason ?? "",
            });
        }

        accessRequest.Status = request.Status;
        accessRequest.RejectionReason = request.Status == AccessRequestStatus.Rejected ? request.RejectionReason : null;
        accessRequest.DecidedAt = DateTime.UtcNow;
        accessRequest.DecidedBy = performedBy;

        await _db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);

        return Ok(await ToResponseAsync(accessRequest, ct));
    }

    private async Task<AccessRequestResponse> ToResponseAsync(AccessRequest r, CancellationToken ct)
    {
        string? clubName = r.ClubId is null
            ? null
            : await _db.Clubs.Where(c => c.Id == r.ClubId).Select(c => c.Name).FirstOrDefaultAsync(ct);
        return ToResponse(r, clubName);
    }

    private static AccessRequestResponse ToResponse(AccessRequest r, string? clubName) => new(
        r.Id, r.FullName, r.Email, r.RequestedRole, r.ClubId, clubName, r.Message,
        r.Status, r.RejectionReason, r.SubmittedAt, r.DecidedAt);

    private static AccessRequestResponse ToResponse(AccessRequest r, Dictionary<Guid, string> clubNames) =>
        ToResponse(r, r.ClubId is not null && clubNames.TryGetValue(r.ClubId.Value, out var name) ? name : null);
}
