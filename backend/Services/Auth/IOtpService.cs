using backend.Entities;

namespace backend.Services.Auth;

public enum OtpVerifyResult
{
    Valid,
    NotFound,
    Expired,
    TooManyAttempts,
    Incorrect,
}

public interface IOtpService
{
    /// <summary>Invalidates any existing active code for this user+purpose and issues a new one. Returns the raw (unhashed) code to embed in the email.</summary>
    Task<string> IssueAsync(Guid userId, OtpPurpose purpose, CancellationToken ct);

    Task<OtpVerifyResult> VerifyAsync(Guid userId, OtpPurpose purpose, string code, CancellationToken ct);
}
