namespace backend.Entities;

public enum ClubLicenseStatus
{
    Pending = 0,
    Licensed = 1,
    LicensedWithFine = 2,
    Rejected = 3,
}

/// <summary>One license application per club per season - the first real "decision workflow" (see FFMS blueprint §05).</summary>
public class ClubLicense
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid ClubId { get; set; }
    public Club? Club { get; set; }

    public string Season { get; set; } = string.Empty;
    public ClubLicenseStatus Status { get; set; } = ClubLicenseStatus.Pending;

    public int? FineRwf { get; set; }
    public string? RejectionReason { get; set; }

    // The four checklist items on the admin licensing page.
    public bool HasGroundCert { get; set; }
    public bool HasFinancials { get; set; }
    public bool HasInsurance { get; set; }
    public bool HasInspection { get; set; }

    public DateTime SubmittedAt { get; set; } = DateTime.UtcNow;
    public DateTime? DecidedAt { get; set; }
    public Guid? DecidedBy { get; set; }
}
