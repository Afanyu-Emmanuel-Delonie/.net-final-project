namespace backend.Entities;

public enum PlayerPosition
{
    Goalkeeper = 0,
    Defender = 1,
    Midfielder = 2,
    Forward = 3,
}

public enum PlayerStatus
{
    Active = 0,
    Injured = 1,
    Suspended = 2,
}

public class Player
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public DateOnly DateOfBirth { get; set; }
    public string Nationality { get; set; } = string.Empty;
    public string NationalIdOrPassport { get; set; } = string.Empty;
    public PlayerPosition Position { get; set; }
    public bool IsForeign { get; set; }
    public PlayerStatus Status { get; set; } = PlayerStatus.Active;

    /// <summary>Set once a registration is approved - never at submission time.</summary>
    public string? LicenseNumber { get; set; }
    public Guid? ClubId { get; set; }
    public Club? Club { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
