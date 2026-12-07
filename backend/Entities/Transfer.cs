namespace backend.Entities;

public enum TransferStatus
{
    Pending = 0,
    Approved = 1,
    Rejected = 2,
}

/// <summary>
/// A club's request to sign a player currently registered to another club. Submitted by the
/// receiving club (ToClub), decided by Admin (same decision-workflow shape as
/// PlayerRegistration - see FFMS blueprint §05).
/// </summary>
public class Transfer
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid PlayerId { get; set; }
    public Player? Player { get; set; }

    public Guid FromClubId { get; set; }
    public Club? FromClub { get; set; }

    public Guid ToClubId { get; set; }
    public Club? ToClub { get; set; }

    public Guid RegistrationWindowId { get; set; }
    public RegistrationWindow? RegistrationWindow { get; set; }

    public DateOnly ContractStartDate { get; set; }
    public DateOnly ContractEndDate { get; set; }

    public int? TransferFeeRwf { get; set; }

    public TransferStatus Status { get; set; } = TransferStatus.Pending;

    public DateTime SubmittedAt { get; set; } = DateTime.UtcNow;
    public Guid SubmittedBy { get; set; }
    public DateTime? ReviewedAt { get; set; }
    public Guid? ReviewedBy { get; set; }
    public string? Remarks { get; set; }
}
