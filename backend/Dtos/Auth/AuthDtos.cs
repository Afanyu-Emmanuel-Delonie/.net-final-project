using System.ComponentModel.DataAnnotations;

namespace backend.Dtos.Auth;

public record LoginRequest(
    [Required, EmailAddress] string Email,
    [Required] string Password);

public record LoginResponse(
    string AccessToken,
    DateTime AccessTokenExpiresAt,
    string RefreshToken,
    string Role,
    bool MustChangePassword);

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
