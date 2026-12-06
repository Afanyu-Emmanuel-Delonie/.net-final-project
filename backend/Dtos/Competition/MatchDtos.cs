using System.ComponentModel.DataAnnotations;
using backend.Entities;

namespace backend.Dtos.Competition;

public record CreateMatchRequest(
    [Required] Guid SeasonId,
    [Required] Guid HomeClubId,
    [Required] Guid AwayClubId,
    [Required] DateTime KickoffAt,
    string? Venue);

public record MatchEventRequest(
    [Required] Guid PlayerId,
    [Required] MatchEventType Type,
    [Required, Range(0, 130)] int Minute);

public record RecordResultRequest(
    [Required, Range(0, 99)] int HomeScore,
    [Required, Range(0, 99)] int AwayScore,
    List<MatchEventRequest>? Events);

/// <summary>Sets a match to Scheduled, Postponed or Cancelled. Played is set only via RecordResult.</summary>
public record SetMatchStatusRequest([Required] MatchStatus Status);

public record MatchEventResponse(Guid Id, Guid PlayerId, string PlayerName, Guid ClubId, MatchEventType Type, int Minute);

public record MatchResponse(
    Guid Id,
    Guid SeasonId,
    Guid HomeClubId,
    string HomeClubName,
    Guid AwayClubId,
    string AwayClubName,
    DateTime KickoffAt,
    string? Venue,
    MatchStatus Status,
    int? HomeScore,
    int? AwayScore,
    List<MatchEventResponse> Events);
