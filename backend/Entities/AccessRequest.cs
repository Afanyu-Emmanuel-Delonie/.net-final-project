namespace backend.Entities;

public enum AccessRequestStatus
{
    Pending = 0,
    Approved = 1,
    Rejected = 2,
}

/// <summary>
/// A self-submitted request for an FFMS account. Account creation stays Admin-initiated
/// (see UsersController) - approving one of these is the only way a request turns into
/// an actual AppUser.
/// </summary>
public class AccessRequest
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string RequestedRole { get; set; } = string.Empty;

    public Guid? ClubId { get; set; }
    public Club? Club { get; set; }

    public string? Message { get; set; }

    public AccessRequestStatus Status { get; set; } = AccessRequestStatus.Pending;
    public string? RejectionReason { get; set; }
    public Guid? CreatedUserId { get; set; }

    public DateTime SubmittedAt { get; set; } = DateTime.UtcNow;
    public DateTime? DecidedAt { get; set; }
    public Guid? DecidedBy { get; set; }
}
