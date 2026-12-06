namespace backend.Entities;

/// <summary>
/// Opaque refresh token, stored only as a hash. Rotates on every use:
/// the old row is revoked and chained to its replacement via ReplacedByTokenId,
/// so a reused/stolen token is detectable (replay of a revoked token with a
/// known successor means the chain was stolen).
/// </summary>
public class RefreshToken
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid UserId { get; set; }
    public AppUser? User { get; set; }

    public string TokenHash { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime ExpiresAt { get; set; }
    public DateTime? RevokedAt { get; set; }
    public Guid? ReplacedByTokenId { get; set; }
    public string? CreatedByIp { get; set; }

    public bool IsActive => RevokedAt is null && DateTime.UtcNow < ExpiresAt;
}
