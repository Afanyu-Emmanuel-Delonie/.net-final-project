namespace backend.Entities;

public enum MatchEventType
{
    Goal = 0,
    OwnGoal = 1,
    YellowCard = 2,
    RedCard = 3,
}

/// <summary>A goal or disciplinary card recorded against a player in a match (see FFMS blueprint - discipline/scorers).</summary>
public class MatchEvent
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid MatchId { get; set; }
    public Match? Match { get; set; }

    public Guid PlayerId { get; set; }
    public Player? Player { get; set; }

    public Guid ClubId { get; set; }
    public Club? Club { get; set; }

    public MatchEventType Type { get; set; }
    public int Minute { get; set; }
}
