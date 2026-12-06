namespace backend.Dtos.Competition;

public record StandingRow(
    Guid ClubId,
    string ClubName,
    int Played,
    int Won,
    int Drawn,
    int Lost,
    int GoalsFor,
    int GoalsAgainst,
    int GoalDifference,
    int Points);

public record ScorerRow(Guid PlayerId, string PlayerName, Guid ClubId, string ClubName, int Goals);
