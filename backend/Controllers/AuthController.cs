using backend.Data;
using backend.Dtos.Auth;
using backend.Entities;
using backend.Services.Auth;
using backend.Services.Email;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers;

[ApiController]
[Route("api/auth")]
[EnableRateLimiting("auth")]
public class AuthController : ControllerBase
{
    private readonly ApplicationDbContext _db;
    private readonly UserManager<AppUser> _userManager;
    private readonly SignInManager<AppUser> _signInManager;
    private readonly ITokenService _tokenService;
    private readonly IOtpService _otpService;
    private readonly IEmailOutbox _emailOutbox;
    private readonly ICurrentUserService _currentUser;
    private readonly ITotpService _totpService;

    public AuthController(
        ApplicationDbContext db,
        UserManager<AppUser> userManager,
        SignInManager<AppUser> signInManager,
        ITokenService tokenService,
        IOtpService otpService,
        IEmailOutbox emailOutbox,
        ICurrentUserService currentUser,
        ITotpService totpService)
    {
        _db = db;
        _userManager = userManager;
        _signInManager = signInManager;
        _tokenService = tokenService;
        _otpService = otpService;
        _emailOutbox = emailOutbox;
        _currentUser = currentUser;
        _totpService = totpService;
    }

    /// <summary>Authenticates with email + password and issues an access/refresh token pair. The account's email must be verified first.</summary>
    [HttpPost("login")]
    public async Task<ActionResult<LoginResponse>> Login(LoginRequest request, CancellationToken ct)
    {
        var user = await _userManager.FindByEmailAsync(request.Email);
        if (user is null || !user.IsActive)
        {
            return Unauthorized(new { message = "Invalid email or password." });
        }

        var signIn = await _signInManager.CheckPasswordSignInAsync(user, request.Password, lockoutOnFailure: true);
        if (signIn.IsLockedOut)
        {
            return Unauthorized(new { message = "Account locked due to repeated failed attempts. Try again later." });
        }
        if (!signIn.Succeeded)
        {
            return Unauthorized(new { message = "Invalid email or password." });
        }

        if (!user.EmailConfirmed)
        {
            return StatusCode(StatusCodes.Status403Forbidden, new
            {
                message = "Email not verified. Request a new code at /api/auth/resend-verification.",
                emailVerified = false,
            });
        }

        if (user.TotpEnabled)
        {
            return Ok(new MfaLoginResponse(true, _totpService.CreateLoginChallenge(user.Id)));
        }

        var roles = await _userManager.GetRolesAsync(user);
        var access = _tokenService.GenerateAccessToken(user, roles);
        var refresh = await _tokenService.IssueRefreshTokenAsync(user.Id, HttpContext.Connection.RemoteIpAddress?.ToString(), ct);

        return Ok(new LoginResponse(access.Token, access.ExpiresAt, refresh, roles.FirstOrDefault() ?? string.Empty, user.MustChangePassword, MfaEnrollmentRequired: true));
    }

    /// <summary>Completes sign-in with the authenticator code. The challenge is short-lived and single-use.</summary>
    [HttpPost("mfa/verify")]
    public async Task<ActionResult<LoginResponse>> VerifyMfa(MfaVerifyRequest request, CancellationToken ct)
    {
        var userId = _totpService.ValidateLoginChallenge(request.ChallengeToken);
        var user = userId is null ? null : await _userManager.FindByIdAsync(userId.Value.ToString());
        if (user is null || !user.IsActive || !user.TotpEnabled || string.IsNullOrWhiteSpace(user.TotpSecretEncrypted))
            return Unauthorized(new { message = "MFA challenge is invalid or expired." });

        string secret;
        try { secret = _totpService.UnprotectSecret(user.TotpSecretEncrypted); }
        catch (System.Security.Cryptography.CryptographicException) { return Unauthorized(new { message = "MFA is unavailable for this account." }); }
        if (!_totpService.VerifyCode(secret, request.Code))
            return Unauthorized(new { message = "The authenticator code is invalid." });

        var roles = await _userManager.GetRolesAsync(user);
        var access = _tokenService.GenerateAccessToken(user, roles);
        var refresh = await _tokenService.IssueRefreshTokenAsync(user.Id, HttpContext.Connection.RemoteIpAddress?.ToString(), ct);
        return Ok(new LoginResponse(access.Token, access.ExpiresAt, refresh, roles.FirstOrDefault() ?? string.Empty, user.MustChangePassword));
    }

    /// <summary>Starts authenticator enrollment and returns a secret and otpauth URI for QR/manual setup.</summary>
    [HttpPost("mfa/enroll")]
    [Authorize]
    public async Task<ActionResult<MfaEnrollResponse>> EnrollMfa(CancellationToken ct)
    {
        var userId = _currentUser.UserId;
        var user = userId is null ? null : await _userManager.FindByIdAsync(userId.Value.ToString());
        if (user is null) return Unauthorized();
        if (user.TotpEnabled) return Conflict(new { message = "Authenticator MFA is already enabled." });

        // Reuse a still-pending secret instead of generating a new one on every call. Without this,
        // a duplicate request (React Strict Mode double-invokes effects in dev, or the user simply
        // reloading this page) silently replaces the secret behind whatever QR code is already on
        // screen, so the code the user enters next can never match what the server now expects.
        string secret;
        if (!string.IsNullOrWhiteSpace(user.TotpSecretEncrypted))
        {
            try { secret = _totpService.UnprotectSecret(user.TotpSecretEncrypted); }
            catch (System.Security.Cryptography.CryptographicException)
            {
                secret = _totpService.GenerateSecret();
                user.TotpSecretEncrypted = _totpService.ProtectSecret(secret);
                await _userManager.UpdateAsync(user);
            }
        }
        else
        {
            secret = _totpService.GenerateSecret();
            user.TotpSecretEncrypted = _totpService.ProtectSecret(secret);
            await _userManager.UpdateAsync(user);
        }

        return Ok(new MfaEnrollResponse(secret, _totpService.BuildProvisioningUri(user.Email ?? string.Empty, secret)));
    }

    /// <summary>Confirms the first authenticator code and enables MFA for this account.</summary>
    [HttpPost("mfa/enroll/verify")]
    [Authorize]
    public async Task<ActionResult<LoginResponse>> VerifyMfaEnrollment(MfaEnrollVerifyRequest request, CancellationToken ct)
    {
        var userId = _currentUser.UserId;
        var user = userId is null ? null : await _userManager.FindByIdAsync(userId.Value.ToString());
        if (user is null) return Unauthorized();
        if (user.TotpEnabled) return Conflict(new { message = "Authenticator MFA is already enabled." });
        if (string.IsNullOrWhiteSpace(user.TotpSecretEncrypted)) return BadRequest(new { message = "Start MFA enrollment first." });

        string secret;
        try { secret = _totpService.UnprotectSecret(user.TotpSecretEncrypted); }
        catch (System.Security.Cryptography.CryptographicException) { return BadRequest(new { message = "MFA enrollment must be restarted." }); }
        if (!_totpService.VerifyCode(secret, request.Code)) return BadRequest(new { message = "The authenticator code is invalid." });
        user.TotpEnabled = true;
        await _userManager.UpdateAsync(user);
        await RevokeAllRefreshTokensAsync(user.Id, ct);
        var roles = await _userManager.GetRolesAsync(user);
        var access = _tokenService.GenerateAccessToken(user, roles);
        var refresh = await _tokenService.IssueRefreshTokenAsync(user.Id, HttpContext.Connection.RemoteIpAddress?.ToString(), ct);
        return Ok(new LoginResponse(access.Token, access.ExpiresAt, refresh, roles.FirstOrDefault() ?? string.Empty, user.MustChangePassword));
    }

    /// <summary>Rotates a refresh token: the presented token is revoked and a new access/refresh pair is issued.</summary>
    [HttpPost("refresh")]
    public async Task<ActionResult<RefreshResponse>> Refresh(RefreshRequest request, CancellationToken ct)
    {
        var rotated = await _tokenService.RotateRefreshTokenAsync(request.RefreshToken, HttpContext.Connection.RemoteIpAddress?.ToString(), ct);
        if (rotated is null)
        {
            return Unauthorized(new { message = "Refresh token is invalid, expired, or has already been used." });
        }

        var (userId, newRefreshToken) = rotated.Value;
        var user = await _userManager.FindByIdAsync(userId.ToString());
        if (user is null || !user.IsActive)
        {
            return Unauthorized();
        }

        var roles = await _userManager.GetRolesAsync(user);
        var access = _tokenService.GenerateAccessToken(user, roles);

        return Ok(new RefreshResponse(access.Token, access.ExpiresAt, newRefreshToken));
    }

    /// <summary>Revokes a refresh token (sign-out on this device).</summary>
    [HttpPost("logout")]
    [Authorize]
    public async Task<IActionResult> Logout(LogoutRequest request, CancellationToken ct)
    {
        await _tokenService.RevokeRefreshTokenAsync(request.RefreshToken, ct);
        return NoContent();
    }

    /// <summary>Confirms an account's email using the OTP sent on invite (or via resend-verification).</summary>
    [HttpPost("verify-email")]
    public async Task<IActionResult> VerifyEmail(VerifyEmailRequest request, CancellationToken ct)
    {
        var user = await _userManager.FindByEmailAsync(request.Email);
        if (user is null)
        {
            return BadRequest(new { message = "Invalid code." });
        }

        var result = await _otpService.VerifyAsync(user.Id, OtpPurpose.EmailVerification, request.Code, ct);
        if (result != OtpVerifyResult.Valid)
        {
            return BadRequest(new { message = DescribeOtpFailure(result) });
        }

        user.EmailConfirmed = true;
        await _userManager.UpdateAsync(user);
        return Ok(new { message = "Email verified. You can now log in." });
    }

    /// <summary>Issues a fresh email-verification OTP, superseding any earlier one.</summary>
    [HttpPost("resend-verification")]
    public async Task<IActionResult> ResendVerification(ResendVerificationRequest request, CancellationToken ct)
    {
        var user = await _userManager.FindByEmailAsync(request.Email);
        // Always return 200 - don't let this endpoint reveal whether an email is registered.
        if (user is null || user.EmailConfirmed)
        {
            return Ok(GenericAck);
        }

        await using var tx = await _db.Database.BeginTransactionAsync(ct);
        var code = await _otpService.IssueAsync(user.Id, OtpPurpose.EmailVerification, ct);
        _emailOutbox.Enqueue(EmailTemplateKeys.EmailVerificationOtp, user.Email!, user.Id, new
        {
            displayName = user.DisplayName,
            code,
            expiryMinutes = 10,
        });
        await _db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);

        return Ok(GenericAck);
    }

    /// <summary>Issues a password-reset OTP if the email belongs to an active account.</summary>
    [HttpPost("forgot-password")]
    public async Task<IActionResult> ForgotPassword(ForgotPasswordRequest request, CancellationToken ct)
    {
        var user = await _userManager.FindByEmailAsync(request.Email);
        if (user is null || !user.IsActive)
        {
            return Ok(GenericAck);
        }

        await using var tx = await _db.Database.BeginTransactionAsync(ct);
        var code = await _otpService.IssueAsync(user.Id, OtpPurpose.PasswordReset, ct);
        _emailOutbox.Enqueue(EmailTemplateKeys.PasswordResetOtp, user.Email!, user.Id, new
        {
            displayName = user.DisplayName,
            code,
            expiryMinutes = 10,
        });
        await _db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);

        return Ok(GenericAck);
    }

    /// <summary>Sets a new password after verifying the OTP from forgot-password. Revokes all existing refresh tokens.</summary>
    [HttpPost("reset-password")]
    public async Task<IActionResult> ResetPassword(ResetPasswordRequest request, CancellationToken ct)
    {
        var user = await _userManager.FindByEmailAsync(request.Email);
        if (user is null)
        {
            return BadRequest(new { message = "Invalid code." });
        }

        var otpResult = await _otpService.VerifyAsync(user.Id, OtpPurpose.PasswordReset, request.Code, ct);
        if (otpResult != OtpVerifyResult.Valid)
        {
            return BadRequest(new { message = DescribeOtpFailure(otpResult) });
        }

        var resetToken = await _userManager.GeneratePasswordResetTokenAsync(user);
        var result = await _userManager.ResetPasswordAsync(user, resetToken, request.NewPassword);
        if (!result.Succeeded)
        {
            return BadRequest(new { message = string.Join("; ", result.Errors.Select(e => e.Description)) });
        }

        user.MustChangePassword = false;
        await _userManager.UpdateAsync(user);
        await RevokeAllRefreshTokensAsync(user.Id, ct);

        _emailOutbox.Enqueue(EmailTemplateKeys.PasswordChanged, user.Email!, user.Id, new { displayName = user.DisplayName });
        await _db.SaveChangesAsync(ct);

        return Ok(new { message = "Password reset. Please log in again." });
    }

    /// <summary>Changes the signed-in user's own password.</summary>
    [HttpPost("change-password")]
    [Authorize]
    public async Task<IActionResult> ChangePassword(ChangePasswordRequest request, CancellationToken ct)
    {
        var userId = _currentUser.UserId;
        if (userId is null) return Unauthorized();

        var user = await _userManager.FindByIdAsync(userId.Value.ToString());
        if (user is null) return Unauthorized();

        var result = await _userManager.ChangePasswordAsync(user, request.CurrentPassword, request.NewPassword);
        if (!result.Succeeded)
        {
            return BadRequest(new { message = string.Join("; ", result.Errors.Select(e => e.Description)) });
        }

        user.MustChangePassword = false;
        await _userManager.UpdateAsync(user);

        _emailOutbox.Enqueue(EmailTemplateKeys.PasswordChanged, user.Email!, user.Id, new { displayName = user.DisplayName });
        await _db.SaveChangesAsync(ct);

        return Ok(new { message = "Password changed." });
    }

    /// <summary>Returns the signed-in user's own profile and role/scope claims.</summary>
    [HttpGet("me")]
    [Authorize]
    public async Task<IActionResult> Me()
    {
        var userId = _currentUser.UserId;
        if (userId is null) return Unauthorized();

        var user = await _userManager.FindByIdAsync(userId.Value.ToString());
        if (user is null) return Unauthorized();

        return Ok(new
        {
            userId = _currentUser.UserId,
            email = _currentUser.Email,
            displayName = user.DisplayName,
            role = _currentUser.Role,
            clubId = _currentUser.ClubId,
            refereeId = _currentUser.RefereeId,
            mustChangePassword = user.MustChangePassword,
        });
    }

    private async Task RevokeAllRefreshTokensAsync(Guid userId, CancellationToken ct)
    {
        var tokens = await _db.RefreshTokens
            .Where(t => t.UserId == userId && t.RevokedAt == null)
            .ToListAsync(ct);
        foreach (var t in tokens)
        {
            t.RevokedAt = DateTime.UtcNow;
        }
    }

    private static object GenericAck => new { message = "If that account exists, a code has been sent to its email." };

    private static string DescribeOtpFailure(OtpVerifyResult result) => result switch
    {
        OtpVerifyResult.NotFound => "No active code for this account. Request a new one.",
        OtpVerifyResult.Expired => "This code has expired. Request a new one.",
        OtpVerifyResult.TooManyAttempts => "Too many incorrect attempts. Request a new code.",
        OtpVerifyResult.Incorrect => "Incorrect code.",
        _ => "Invalid code.",
    };
}
