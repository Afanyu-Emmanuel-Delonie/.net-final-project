namespace backend.Entities;

public enum MatchStatus
{
    Scheduled = 0,
    Played = 1,
    Postponed = 2,
    Cancelled = 3,
}

/// <summary>A fixture between two clubs within a season. Scores are only set once Status is Played.</summary>
public class Match
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid SeasonId { get; set; }
    public Season? Season { get; set; }

    public Guid HomeClubId { get; set; }
    public Club? HomeClub { get; set; }

    public Guid AwayClubId { get; set; }
    public Club? AwayClub { get; set; }

    public DateTime KickoffAt { get; set; }
    public string? Venue { get; set; }

    public MatchStatus Status { get; set; } = MatchStatus.Scheduled;
    public int? HomeScore { get; set; }
    public int? AwayScore { get; set; }
    public string? PostponeReason { get; set; }
}
