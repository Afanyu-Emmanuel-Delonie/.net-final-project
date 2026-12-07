using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using backend.Data;
using backend.Entities;
using backend.Options;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace backend.Services.Auth;

public class TokenService : ITokenService
{
    private readonly ApplicationDbContext _db;
    private readonly JwtOptions _jwt;

    public TokenService(ApplicationDbContext db, IOptions<JwtOptions> jwt)
    {
        _db = db;
        _jwt = jwt.Value;
    }

    public AccessTokenResult GenerateAccessToken(AppUser user, IList<string> roles)
    {
        var expiresAt = DateTime.UtcNow.AddMinutes(_jwt.AccessTokenMinutes);

        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new(ClaimTypes.Email, user.Email ?? string.Empty),
            new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
        };

        if (!user.TotpEnabled)
        {
            claims.Add(new Claim("mfa_enrollment_required", "true"));
        }

        // Single-role system: one role per user, matching the five nav components.
        var role = roles.FirstOrDefault();
        if (role is not null)
        {
            claims.Add(new Claim(ClaimTypes.Role, role));
        }

        if (user.ClubId is Guid clubId)
        {
            claims.Add(new Claim("clubId", clubId.ToString()));
        }

        if (user.RefereeId is Guid refereeId)
        {
            claims.Add(new Claim("refereeId", refereeId.ToString()));
        }

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwt.SigningKey));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer: _jwt.Issuer,
            audience: _jwt.Audience,
            claims: claims,
            expires: expiresAt,
            signingCredentials: creds);

        return new AccessTokenResult(new JwtSecurityTokenHandler().WriteToken(token), expiresAt);
    }

    public async Task<string> IssueRefreshTokenAsync(Guid userId, string? createdByIp, CancellationToken ct)
    {
        var raw = GenerateRawToken();
        var entity = new RefreshToken
        {
            UserId = userId,
            TokenHash = Hash(raw),
            ExpiresAt = DateTime.UtcNow.AddDays(_jwt.RefreshTokenDays),
            CreatedByIp = createdByIp,
        };

        _db.RefreshTokens.Add(entity);
        await _db.SaveChangesAsync(ct);
        return raw;
    }

    public async Task<(Guid userId, string newRefreshToken)?> RotateRefreshTokenAsync(string rawToken, string? createdByIp, CancellationToken ct)
    {
        var hash = Hash(rawToken);
        var existing = await _db.RefreshTokens.SingleOrDefaultAsync(r => r.TokenHash == hash, ct);
        if (existing is null)
        {
            return null;
        }

        if (existing.RevokedAt is not null)
        {
            // Reuse of an already-rotated token: treat as compromised, kill the whole chain.
            await RevokeDescendantsAsync(existing, ct);
            return null;
        }

        if (DateTime.UtcNow >= existing.ExpiresAt)
        {
            return null;
        }

        var newRaw = GenerateRawToken();
        var replacement = new RefreshToken
        {
            UserId = existing.UserId,
            TokenHash = Hash(newRaw),
            ExpiresAt = DateTime.UtcNow.AddDays(_jwt.RefreshTokenDays),
            CreatedByIp = createdByIp,
        };

        existing.RevokedAt = DateTime.UtcNow;
        existing.ReplacedByTokenId = replacement.Id;

        _db.RefreshTokens.Add(replacement);
        await _db.SaveChangesAsync(ct);

        return (existing.UserId, newRaw);
    }

    public async Task RevokeRefreshTokenAsync(string rawToken, CancellationToken ct)
    {
        var hash = Hash(rawToken);
        var existing = await _db.RefreshTokens.SingleOrDefaultAsync(r => r.TokenHash == hash, ct);
        if (existing is not null && existing.RevokedAt is null)
        {
            existing.RevokedAt = DateTime.UtcNow;
            await _db.SaveChangesAsync(ct);
        }
    }

    private async Task RevokeDescendantsAsync(RefreshToken token, CancellationToken ct)
    {
        token.RevokedAt ??= DateTime.UtcNow;
        var current = token;
        while (current.ReplacedByTokenId is Guid nextId)
        {
            var next = await _db.RefreshTokens.SingleOrDefaultAsync(r => r.Id == nextId, ct);
            if (next is null) break;
            next.RevokedAt ??= DateTime.UtcNow;
            current = next;
        }
        await _db.SaveChangesAsync(ct);
    }

    private static string GenerateRawToken() => Convert.ToBase64String(RandomNumberGenerator.GetBytes(64));

    private static string Hash(string raw)
    {
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(raw));
        return Convert.ToHexString(bytes);
    }
}
