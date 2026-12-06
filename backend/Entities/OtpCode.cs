namespace backend.Entities;

public enum OtpPurpose
{
    EmailVerification = 0,
    PasswordReset = 1,
}

/// <summary>
/// Short-lived one-time code, stored only as a hash (same reasoning as RefreshToken).
/// Each purpose+user has at most one *active* code at a time - requesting a new one
/// supersedes the previous one rather than piling up rows.
/// </summary>
public class OtpCode
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid UserId { get; set; }
    public AppUser? User { get; set; }

    public OtpPurpose Purpose { get; set; }
    public string CodeHash { get; set; } = string.Empty;

    public int Attempts { get; set; }
    public const int MaxAttempts = 5;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime ExpiresAt { get; set; }
    public DateTime? ConsumedAt { get; set; }

    public bool IsActive => ConsumedAt is null && Attempts < MaxAttempts && DateTime.UtcNow < ExpiresAt;
}
