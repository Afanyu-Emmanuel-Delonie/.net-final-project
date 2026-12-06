namespace backend.Entities;

public enum RegistrationType
{
    New = 0,
    Renewal = 1,
}

public enum PlayerRegistrationStatus
{
    Pending = 0,
    Approved = 1,
    Rejected = 2,
}

/// <summary>A club's application to register a player - new signing or contract renewal. Decided by Admin (see FFMS blueprint §05).</summary>
public class PlayerRegistration
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid PlayerId { get; set; }
    public Player? Player { get; set; }

    public Guid ClubId { get; set; }
    public Club? Club { get; set; }

    public Guid RegistrationWindowId { get; set; }
    public RegistrationWindow? RegistrationWindow { get; set; }

    public RegistrationType RegistrationType { get; set; }

    public DateOnly ContractStartDate { get; set; }
    public DateOnly ContractEndDate { get; set; }

    /// <summary>FR2.4: a foreign registration can't be approved until FeePaidAt is set.</summary>
    public int? ForeignFeeRwf { get; set; }
    public DateTime? FeePaidAt { get; set; }

    public PlayerRegistrationStatus Status { get; set; } = PlayerRegistrationStatus.Pending;

    public DateTime SubmittedAt { get; set; } = DateTime.UtcNow;
    public Guid SubmittedBy { get; set; }
    public DateTime? ReviewedAt { get; set; }
    public Guid? ReviewedBy { get; set; }
    public string? Remarks { get; set; }
}
