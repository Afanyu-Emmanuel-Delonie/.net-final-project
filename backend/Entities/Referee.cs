namespace backend.Entities;

public enum RefereeLicenseLevel
{
    Local = 0,
    Regional = 1,
    National = 2,
}

public enum RefereeStatus
{
    Active = 0,
    Inactive = 1,
    Suspended = 2,
}

/// <summary>A match official managed by RefereeManager/Admin. May optionally have a login (AppUser.RefereeId).</summary>
public class Referee
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public RefereeLicenseLevel LicenseLevel { get; set; }
    public RefereeStatus Status { get; set; } = RefereeStatus.Active;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
