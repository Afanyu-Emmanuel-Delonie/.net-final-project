using backend.Entities;

namespace backend.Services.Auth;

public record AccessTokenResult(string Token, DateTime ExpiresAt);

public interface ITokenService
{
    AccessTokenResult GenerateAccessToken(AppUser user, IList<string> roles);

    /// <summary>Generates a new opaque refresh token, stores its hash, and returns the raw value (shown to the client once).</summary>
    Task<string> IssueRefreshTokenAsync(Guid userId, string? createdByIp, CancellationToken ct);

    /// <summary>
    /// Validates a raw refresh token, revokes it, and issues its replacement in one step (rotation).
    /// Returns null if the token is unknown/expired/already revoked.
    /// If a *revoked* token is presented again, the whole chain is revoked (reuse/theft detection).
    /// </summary>
    Task<(Guid userId, string newRefreshToken)?> RotateRefreshTokenAsync(string rawToken, string? createdByIp, CancellationToken ct);

    Task RevokeRefreshTokenAsync(string rawToken, CancellationToken ct);
}
