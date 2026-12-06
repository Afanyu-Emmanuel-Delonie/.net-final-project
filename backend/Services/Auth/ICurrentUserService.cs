namespace backend.Services.Auth;

/// <summary>
/// Reads identity out of the current HTTP context's JWT claims.
/// Resource controllers (not built yet - clubs, registrations, etc.) will use
/// ClubId/RefereeId here to scope queries instead of re-deriving it from the DB.
/// </summary>
public interface ICurrentUserService
{
    Guid? UserId { get; }
    string? Email { get; }
    string? Role { get; }
    Guid? ClubId { get; }
    Guid? RefereeId { get; }
    bool IsAuthenticated { get; }
}
