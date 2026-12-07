using System.Security.Cryptography;
using backend.Data;
using backend.Dtos.Users;
using backend.Entities;
using backend.Services.Auth;
using backend.Services.Email;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers;

/// <summary>User provisioning. Admin-only - this is how every other role's accounts come into existence.</summary>
[ApiController]
[Route("api/users")]
[Authorize(Roles = Roles.Admin)]
public class UsersController : ControllerBase
{
    private readonly ApplicationDbContext _db;
    private readonly UserManager<AppUser> _userManager;
    private readonly IOtpService _otpService;
    private readonly IEmailOutbox _emailOutbox;

    public UsersController(ApplicationDbContext db, UserManager<AppUser> userManager, IOtpService otpService, IEmailOutbox emailOutbox)
    {
        _db = db;
        _userManager = userManager;
        _otpService = otpService;
        _emailOutbox = emailOutbox;
    }

    /// <summary>Lists all users.</summary>
    [HttpGet]
    public async Task<ActionResult<List<UserResponse>>> List(CancellationToken ct)
    {
        var users = await _db.Users.OrderBy(u => u.Email).ToListAsync(ct);
        var result = new List<UserResponse>();
        foreach (var u in users)
        {
            var roles = await _userManager.GetRolesAsync(u);
            result.Add(ToResponse(u, roles.FirstOrDefault() ?? string.Empty));
        }
        return Ok(result);
    }

    /// <summary>Gets a single user by id.</summary>
    [HttpGet("{id:guid}")]
    public async Task<ActionResult<UserResponse>> Get(Guid id)
    {
        var user = await _userManager.FindByIdAsync(id.ToString());
        if (user is null) return NotFound();

        var roles = await _userManager.GetRolesAsync(user);
        return Ok(ToResponse(user, roles.FirstOrDefault() ?? string.Empty));
    }

    /// <summary>
    /// Creates a user with a generated temporary password, emails the invite + an
    /// email-verification OTP, and assigns exactly one role.
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<UserResponse>> Create(CreateUserRequest request, CancellationToken ct)
    {
        if (!Roles.All.Contains(request.Role))
        {
            return BadRequest(new { message = $"Role must be one of: {string.Join(", ", Roles.All)}." });
        }

        if (request.Role == Roles.Club && request.ClubId is null)
        {
            return BadRequest(new { message = "ClubId is required for the Club role." });
        }
        if (request.Role != Roles.Club && request.ClubId is not null)
        {
            return BadRequest(new { message = "ClubId may only be set for the Club role." });
        }

        var existing = await _userManager.FindByEmailAsync(request.Email);
        if (existing is not null)
        {
            return Conflict(new { message = "A user with this email already exists." });
        }

        var tempPassword = GenerateTempPassword();
        var user = new AppUser
        {
            Email = request.Email,
            UserName = request.Email,
            DisplayName = request.DisplayName,
            ClubId = request.ClubId,
            RefereeId = request.RefereeId,
            EmailConfirmed = false,
            MustChangePassword = true,
        };

        await using var tx = await _db.Database.BeginTransactionAsync(ct);

        var createResult = await _userManager.CreateAsync(user, tempPassword);
        if (!createResult.Succeeded)
        {
            await tx.RollbackAsync(ct);
            return BadRequest(new { message = string.Join("; ", createResult.Errors.Select(e => e.Description)) });
        }

        await _userManager.AddToRoleAsync(user, request.Role);

        var otp = await _otpService.IssueAsync(user.Id, OtpPurpose.EmailVerification, ct);

        _emailOutbox.Enqueue(EmailTemplateKeys.AccountInvited, user.Email!, user.Id, new
        {
            displayName = user.DisplayName,
            role = request.Role,
            tempPassword,
        });
        _emailOutbox.Enqueue(EmailTemplateKeys.EmailVerificationOtp, user.Email!, user.Id, new
        {
            displayName = user.DisplayName,
            code = otp,
            expiryMinutes = 10,
        });

        await _db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);

        return CreatedAtAction(nameof(Get), new { id = user.Id }, ToResponse(user, request.Role));
    }

    /// <summary>Activates or deactivates a user. Deactivating revokes all of their refresh tokens immediately.</summary>
    [HttpPatch("{id:guid}/active")]
    public async Task<IActionResult> SetActive(Guid id, SetUserActiveRequest request, CancellationToken ct)
    {
        var user = await _userManager.FindByIdAsync(id.ToString());
        if (user is null) return NotFound();

        user.IsActive = request.IsActive;
        await _userManager.UpdateAsync(user);

        if (!request.IsActive)
        {
            var tokens = await _db.RefreshTokens.Where(t => t.UserId == id && t.RevokedAt == null).ToListAsync(ct);
            foreach (var t in tokens) t.RevokedAt = DateTime.UtcNow;
            await _db.SaveChangesAsync(ct);
        }

        return NoContent();
    }

    /// <summary>
    /// Permanently deletes a user. Only allowed once the account is already deactivated, as a
    /// guard against deleting someone who still has active sessions. Refresh tokens and OTP
    /// codes cascade-delete with the user (see ApplicationDbContext); audit/decision records
    /// that merely reference the user's id by value are left in place.
    /// </summary>
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var user = await _userManager.FindByIdAsync(id.ToString());
        if (user is null) return NotFound();

        if (user.IsActive)
        {
            return BadRequest(new { message = "Deactivate this user before deleting them." });
        }

        var result = await _userManager.DeleteAsync(user);
        if (!result.Succeeded)
        {
            return Conflict(new { message = string.Join("; ", result.Errors.Select(e => e.Description)) });
        }

        return NoContent();
    }

    private static UserResponse ToResponse(AppUser u, string role) => new(
        u.Id, u.Email ?? string.Empty, u.DisplayName, role, u.ClubId, u.RefereeId,
        u.IsActive, u.EmailConfirmed, u.MustChangePassword, u.CreatedAt);

    private static string GenerateTempPassword()
    {
        // Meets the Identity password policy (upper, lower, digit, non-alphanumeric) by
        // construction - one guaranteed char from each required class, not left to chance.
        const string uppers = "ABCDEFGHJKLMNPQRSTUVWXYZ";
        const string lowers = "abcdefghijkmnpqrstuvwxyz";
        const string digits = "23456789";
        const string symbols = "!@#$%^&*";
        const string all = uppers + lowers + digits + symbols;

        var required = new[]
        {
            uppers[RandomNumberGenerator.GetInt32(uppers.Length)],
            lowers[RandomNumberGenerator.GetInt32(lowers.Length)],
            digits[RandomNumberGenerator.GetInt32(digits.Length)],
            symbols[RandomNumberGenerator.GetInt32(symbols.Length)],
        };

        const int length = 12;
        var rest = new char[length - required.Length];
        for (var i = 0; i < rest.Length; i++)
        {
            rest[i] = all[RandomNumberGenerator.GetInt32(all.Length)];
        }

        var combined = required.Concat(rest).ToArray();
        // Shuffle (Fisher-Yates) so the required chars aren't always in the same positions.
        for (var i = combined.Length - 1; i > 0; i--)
        {
            var j = RandomNumberGenerator.GetInt32(i + 1);
            (combined[i], combined[j]) = (combined[j], combined[i]);
        }

        return new string(combined);
    }
}
