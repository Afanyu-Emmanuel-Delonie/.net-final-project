namespace backend.Entities;

public enum MatchOfficialRole
{
    Main = 0,
    AssistantOne = 1,
    AssistantTwo = 2,
    Fourth = 3,
}

/// <summary>Assigns one referee to one officiating role on one match.</summary>
public class RefereeAssignment
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid MatchId { get; set; }
    public Match? Match { get; set; }

    public Guid RefereeId { get; set; }
    public Referee? Referee { get; set; }

    public MatchOfficialRole Role { get; set; }

    public DateTime AssignedAt { get; set; } = DateTime.UtcNow;
    public Guid AssignedBy { get; set; }
}
