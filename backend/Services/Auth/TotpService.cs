using System.IdentityModel.Tokens.Jwt;
using System.Security.Cryptography;
using System.Security.Claims;
using System.Text;
using backend.Options;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using OtpNet;

namespace backend.Services.Auth;

public sealed class TotpService : ITotpService
{
    private const string ChallengeAudience = "FFMS-MFA-Challenge";
    private readonly JwtOptions _jwt;
    private readonly IMemoryCache _cache;
    private readonly byte[] _encryptionKey;

    public TotpService(IOptions<JwtOptions> jwt, IOptions<TotpOptions> totp, IMemoryCache cache)
    {
        _jwt = jwt.Value;
        _cache = cache;
        try { _encryptionKey = Convert.FromBase64String(totp.Value.EncryptionKey); }
        catch (FormatException ex) { throw new InvalidOperationException("Totp:EncryptionKey must be a base64-encoded 256-bit key.", ex); }
        if (_encryptionKey.Length != 32) throw new InvalidOperationException("Totp:EncryptionKey must decode to exactly 32 bytes.");
    }

    public string GenerateSecret() => Base32Encoding.ToString(KeyGeneration.GenerateRandomKey(20));
    public string ProtectSecret(string secret)
    {
        var nonce = RandomNumberGenerator.GetBytes(12);
        var plaintext = Encoding.UTF8.GetBytes(secret);
        var ciphertext = new byte[plaintext.Length];
        var tag = new byte[16];
        using var aes = new AesGcm(_encryptionKey, tag.Length);
        aes.Encrypt(nonce, plaintext, ciphertext, tag);
        var payload = new byte[nonce.Length + tag.Length + ciphertext.Length];
        Buffer.BlockCopy(nonce, 0, payload, 0, nonce.Length);
        Buffer.BlockCopy(tag, 0, payload, nonce.Length, tag.Length);
        Buffer.BlockCopy(ciphertext, 0, payload, nonce.Length + tag.Length, ciphertext.Length);
        return Convert.ToBase64String(payload);
    }

    public string UnprotectSecret(string encryptedSecret)
    {
        byte[] payload;
        try { payload = Convert.FromBase64String(encryptedSecret); }
        catch (FormatException ex) { throw new CryptographicException("The stored TOTP secret is invalid.", ex); }
        if (payload.Length < 28) throw new CryptographicException("The stored TOTP secret is invalid.");
        var plaintext = new byte[payload.Length - 28];
        using var aes = new AesGcm(_encryptionKey, 16);
        aes.Decrypt(payload.AsSpan(0, 12), payload.AsSpan(28), payload.AsSpan(12, 16), plaintext);
        return Encoding.UTF8.GetString(plaintext);
    }

    public string BuildProvisioningUri(string email, string secret)
    {
        var label = Uri.EscapeDataString($"FFMS:{email}");
        return $"otpauth://totp/{label}?secret={Uri.EscapeDataString(secret)}&issuer=FFMS&digits=6&period=30";
    }

    public bool VerifyCode(string secret, string code)
    {
        if (code.Length != 6 || code.Any(c => c is < '0' or > '9')) return false;
        try
        {
            var totp = new Totp(Base32Encoding.ToBytes(secret));
            return totp.VerifyTotp(code, out _, new VerificationWindow(previous: 1, future: 1));
        }
        catch (FormatException) { return false; }
    }

    public string CreateLoginChallenge(Guid userId)
    {
        var now = DateTime.UtcNow;
        var challengeId = Guid.NewGuid().ToString();
        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub, userId.ToString()),
            new Claim("purpose", "mfa-login"),
            new Claim(JwtRegisteredClaimNames.Jti, challengeId),
        };
        var credentials = new SigningCredentials(
            new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwt.SigningKey)), SecurityAlgorithms.HmacSha256);
        var token = new JwtSecurityToken(_jwt.Issuer, ChallengeAudience, claims, now, now.AddMinutes(5), credentials);
        _cache.Set($"mfa:{challengeId}", userId, TimeSpan.FromMinutes(5));
        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    public Guid? ValidateLoginChallenge(string token)
    {
        try
        {
            var handler = new JwtSecurityTokenHandler { MapInboundClaims = false };
            var principal = handler.ValidateToken(token, new TokenValidationParameters
            {
                ValidateIssuer = true,
                ValidIssuer = _jwt.Issuer,
                ValidateAudience = true,
                ValidAudience = ChallengeAudience,
                ValidateIssuerSigningKey = true,
                IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwt.SigningKey)),
                ValidateLifetime = true,
                ClockSkew = TimeSpan.FromSeconds(5),
            }, out _);
            if (principal.FindFirst("purpose")?.Value != "mfa-login") return null;
            var challengeId = principal.FindFirst(JwtRegisteredClaimNames.Jti)?.Value;
            var subject = principal.FindFirst(JwtRegisteredClaimNames.Sub)?.Value;
            if (challengeId is null || !_cache.TryGetValue<Guid>($"mfa:{challengeId}", out var id) || id.ToString() != subject)
                return null;
            _cache.Remove($"mfa:{challengeId}");
            return id;
        }
        catch (SecurityTokenException) { return null; }
    }
}
