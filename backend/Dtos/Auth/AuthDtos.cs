using System.ComponentModel.DataAnnotations;

namespace backend.Dtos.Auth;

/// <summary>Credentials used to begin a sign-in. Enrolled users receive an MFA challenge before access tokens are issued.</summary>
public record LoginRequest(
    [Required, EmailAddress] string Email,
    [Required] string Password);

/// <summary>Access and refresh tokens issued after all required sign-in factors are verified.</summary>
public record LoginResponse(
    string AccessToken,
    DateTime AccessTokenExpiresAt,
    string RefreshToken,
    string Role,
    bool MustChangePassword,
    bool MfaEnrollmentRequired = false);

/// <summary>A short-lived, single-use login challenge that cannot authorize API requests.</summary>
public record MfaLoginResponse(bool MfaRequired, string ChallengeToken);
/// <summary>Authenticator code submitted to finish an MFA login challenge.</summary>
public record MfaVerifyRequest([Required] string ChallengeToken, [Required, RegularExpression("^[0-9]{6}$")] string Code);
/// <summary>Authenticator enrollment secret and URI for QR-code or manual setup.</summary>
public record MfaEnrollResponse(string Secret, string ProvisioningUri);
/// <summary>First authenticator code used to confirm enrollment.</summary>
public record MfaEnrollVerifyRequest([Required, RegularExpression("^[0-9]{6}$")] string Code);

public record RefreshRequest([Required] string RefreshToken);

public record RefreshResponse(
    string AccessToken,
    DateTime AccessTokenExpiresAt,
    string RefreshToken);

public record LogoutRequest([Required] string RefreshToken);

public record VerifyEmailRequest(
    [Required, EmailAddress] string Email,
    [Required] string Code);

public record ResendVerificationRequest([Required, EmailAddress] string Email);

public record ForgotPasswordRequest([Required, EmailAddress] string Email);

public record ResetPasswordRequest(
    [Required, EmailAddress] string Email,
    [Required] string Code,
    [Required, MinLength(8)] string NewPassword);

public record ChangePasswordRequest(
    [Required] string CurrentPassword,
    [Required, MinLength(8)] string NewPassword);
