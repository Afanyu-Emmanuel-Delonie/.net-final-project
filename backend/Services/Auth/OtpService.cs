using System.Security.Cryptography;
using System.Text;
using backend.Data;
using backend.Entities;
using backend.Options;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace backend.Services.Auth;

public class OtpService : IOtpService
{
    private readonly ApplicationDbContext _db;
    private readonly OtpOptions _options;

    public OtpService(ApplicationDbContext db, IOptions<OtpOptions> options)
    {
        _db = db;
        _options = options.Value;
    }

    public async Task<string> IssueAsync(Guid userId, OtpPurpose purpose, CancellationToken ct)
    {
        // Supersede any still-active code for the same purpose so only the latest one is valid.
        var existing = await _db.OtpCodes
            .Where(o => o.UserId == userId && o.Purpose == purpose && o.ConsumedAt == null)
            .ToListAsync(ct);
        foreach (var old in existing)
        {
            old.ConsumedAt = DateTime.UtcNow;
        }

        var code = GenerateNumericCode(_options.Length);
        _db.OtpCodes.Add(new OtpCode
        {
            UserId = userId,
            Purpose = purpose,
            CodeHash = Hash(code),
            ExpiresAt = DateTime.UtcNow.AddMinutes(_options.ExpiryMinutes),
        });

        await _db.SaveChangesAsync(ct);
        return code;
    }

    public async Task<OtpVerifyResult> VerifyAsync(Guid userId, OtpPurpose purpose, string code, CancellationToken ct)
    {
        var otp = await _db.OtpCodes
            .Where(o => o.UserId == userId && o.Purpose == purpose && o.ConsumedAt == null)
            .OrderByDescending(o => o.CreatedAt)
            .FirstOrDefaultAsync(ct);

        if (otp is null)
        {
            return OtpVerifyResult.NotFound;
        }

        if (DateTime.UtcNow >= otp.ExpiresAt)
        {
            return OtpVerifyResult.Expired;
        }

        if (otp.Attempts >= OtpCode.MaxAttempts)
        {
            return OtpVerifyResult.TooManyAttempts;
        }

        if (otp.CodeHash != Hash(code))
        {
            otp.Attempts++;
            await _db.SaveChangesAsync(ct);
            return otp.Attempts >= OtpCode.MaxAttempts ? OtpVerifyResult.TooManyAttempts : OtpVerifyResult.Incorrect;
        }

        otp.ConsumedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
        return OtpVerifyResult.Valid;
    }

    private static string GenerateNumericCode(int length)
    {
        var sb = new StringBuilder(length);
        for (var i = 0; i < length; i++)
        {
            sb.Append(RandomNumberGenerator.GetInt32(0, 10));
        }
        return sb.ToString();
    }

    private static string Hash(string code)
    {
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(code));
        return Convert.ToHexString(bytes);
    }
}
