using backend.Data;
using backend.Dtos.Competition;
using backend.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers;

/// <summary>Fixtures and results. Reading is open to every role; writing (fixtures, results) is Admin/League only.</summary>
[ApiController]
[Route("api/matches")]
[Authorize]
public class MatchesController : ControllerBase
{
    private readonly ApplicationDbContext _db;

    public MatchesController(ApplicationDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<ActionResult<List<MatchResponse>>> List(Guid? seasonId, CancellationToken ct)
    {
        var query = Query();
        if (seasonId is not null) query = query.Where(m => m.SeasonId == seasonId);

        var matches = await query.OrderBy(m => m.KickoffAt).ToListAsync(ct);
        return Ok(await ToResponsesAsync(matches, ct));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<MatchResponse>> Get(Guid id, CancellationToken ct)
    {
        var match = await Query().FirstOrDefaultAsync(m => m.Id == id, ct);
        if (match is null) return NotFound();
        return Ok((await ToResponsesAsync([match], ct)).Single());
    }

    [HttpPost]
    [Authorize(Roles = $"{Roles.Admin},{Roles.League}")]
    public async Task<ActionResult<MatchResponse>> Create(CreateMatchRequest request, CancellationToken ct)
    {
        if (request.HomeClubId == request.AwayClubId)
        {
            return BadRequest(new { message = "A club cannot play itself." });
        }

        var seasonExists = await _db.Seasons.AnyAsync(s => s.Id == request.SeasonId, ct);
        if (!seasonExists) return BadRequest(new { message = "Unknown season." });

        var clubIds = new[] { request.HomeClubId, request.AwayClubId };
        var clubCount = await _db.Clubs.CountAsync(c => clubIds.Contains(c.Id), ct);
        if (clubCount != 2) return BadRequest(new { message = "Unknown club." });

        var match = new Match
        {
            SeasonId = request.SeasonId,
            HomeClubId = request.HomeClubId,
            AwayClubId = request.AwayClubId,
            KickoffAt = request.KickoffAt,
            Venue = request.Venue,
        };
        _db.Matches.Add(match);
        await _db.SaveChangesAsync(ct);

        var full = await Query().FirstAsync(m => m.Id == match.Id, ct);
        return CreatedAtAction(nameof(Get), new { id = match.Id }, (await ToResponsesAsync([full], ct)).Single());
    }

    /// <summary>
    /// Records a final score plus any goals/cards. A RedCard, or a player's 3rd (or every
    /// subsequent 3rd) YellowCard of the season, auto-suspends that player (Player.Status)
    /// until an admin lifts it via PATCH /api/players/{id}/status. Staff may record results too -
    /// match reporting is one of its core duties (see Roles.Staff) - but may not create, postpone
    /// or reschedule fixtures, which stay League/Admin scheduling decisions.
    /// </summary>
    [HttpPatch("{id:guid}/result")]
    [Authorize(Roles = $"{Roles.Admin},{Roles.League},{Roles.Staff}")]
    public async Task<ActionResult<MatchResponse>> RecordResult(Guid id, RecordResultRequest request, CancellationToken ct)
    {
        var match = await _db.Matches.FirstOrDefaultAsync(m => m.Id == id, ct);
        if (match is null) return NotFound();
        if (match.Status == MatchStatus.Played)
        {
            return Conflict(new { message = "This match's result has already been recorded." });
        }

        var validClubIds = new[] { match.HomeClubId, match.AwayClubId };
        var events = request.Events ?? [];

        // One batched lookup for every player referenced in the request instead of a query per event (N+1).
        var playerIds = events.Select(e => e.PlayerId).Distinct().ToList();
        var players = await _db.Players.Where(p => playerIds.Contains(p.Id)).ToDictionaryAsync(p => p.Id, ct);

        foreach (var ev in events)
        {
            if (!players.TryGetValue(ev.PlayerId, out var player))
            {
                return BadRequest(new { message = $"Unknown player {ev.PlayerId}." });
            }
            if (player.ClubId is null || !validClubIds.Contains(player.ClubId.Value))
            {
                return BadRequest(new { message = $"Player {ev.PlayerId} is not on either side of this match." });
            }

            _db.MatchEvents.Add(new MatchEvent
            {
                MatchId = match.Id,
                PlayerId = player.Id,
                ClubId = player.ClubId.Value,
                Type = ev.Type,
                Minute = ev.Minute,
            });

            if (ev.Type == MatchEventType.RedCard)
            {
                player.Status = PlayerStatus.Suspended;
            }
            else if (ev.Type == MatchEventType.YellowCard)
            {
                var priorYellows = await _db.MatchEvents.CountAsync(e =>
                    e.PlayerId == player.Id && e.Type == MatchEventType.YellowCard &&
                    _db.Matches.Any(m => m.Id == e.MatchId && m.SeasonId == match.SeasonId), ct);
                if ((priorYellows + 1) % 3 == 0)
                {
                    player.Status = PlayerStatus.Suspended;
                }
            }
        }

        match.HomeScore = request.HomeScore;
        match.AwayScore = request.AwayScore;
        match.Status = MatchStatus.Played;

        await _db.SaveChangesAsync(ct);

        var full = await Query().FirstAsync(m => m.Id == match.Id, ct);
        return Ok((await ToResponsesAsync([full], ct)).Single());
    }

    /// <summary>Sets a match to Scheduled, Postponed or Cancelled. Rejects once a result has been recorded, and rejects Played (only RecordResult may set that).</summary>
    [HttpPatch("{id:guid}/status")]
    [Authorize(Roles = $"{Roles.Admin},{Roles.League}")]
    public async Task<ActionResult<MatchResponse>> SetStatus(Guid id, SetMatchStatusRequest request, CancellationToken ct)
    {
        if (request.Status == MatchStatus.Played)
        {
            return BadRequest(new { message = "Played can only be set via the result endpoint." });
        }
        if (request.Status == MatchStatus.Postponed && string.IsNullOrWhiteSpace(request.Reason))
        {
            return BadRequest(new { message = "A reason is required to postpone a match." });
        }

        var match = await _db.Matches.FirstOrDefaultAsync(m => m.Id == id, ct);
        if (match is null) return NotFound();
        if (match.Status == MatchStatus.Played)
        {
            return Conflict(new { message = "This match's result has already been recorded." });
        }

        match.Status = request.Status;
        match.PostponeReason = request.Status == MatchStatus.Postponed ? request.Reason!.Trim() : null;
        await _db.SaveChangesAsync(ct);

        var full = await Query().FirstAsync(m => m.Id == match.Id, ct);
        return Ok((await ToResponsesAsync([full], ct)).Single());
    }

    /// <summary>Moves a match to a new kickoff time and marks it Scheduled - the "when" step after a postpone.</summary>
    [HttpPatch("{id:guid}/reschedule")]
    [Authorize(Roles = $"{Roles.Admin},{Roles.League}")]
    public async Task<ActionResult<MatchResponse>> Reschedule(Guid id, RescheduleMatchRequest request, CancellationToken ct)
    {
        var match = await _db.Matches.FirstOrDefaultAsync(m => m.Id == id, ct);
        if (match is null) return NotFound();
        if (match.Status == MatchStatus.Played)
        {
            return Conflict(new { message = "This match's result has already been recorded." });
        }

        match.KickoffAt = request.KickoffAt;
        match.Status = MatchStatus.Scheduled;
        match.PostponeReason = null;
        await _db.SaveChangesAsync(ct);

        var full = await Query().FirstAsync(m => m.Id == match.Id, ct);
        return Ok((await ToResponsesAsync([full], ct)).Single());
    }

    private IQueryable<Match> Query() => _db.Matches.AsNoTracking().Include(m => m.HomeClub).Include(m => m.AwayClub);

    private async Task<List<MatchResponse>> ToResponsesAsync(List<Match> matches, CancellationToken ct)
    {
        var ids = matches.Select(m => m.Id).ToList();
        var eventsByMatch = (await _db.MatchEvents
                .Where(e => ids.Contains(e.MatchId))
                .Include(e => e.Player)
                .ToListAsync(ct))
            .GroupBy(e => e.MatchId)
            .ToDictionary(g => g.Key, g => g
                .Select(e => new MatchEventResponse(e.Id, e.PlayerId, $"{e.Player!.FirstName} {e.Player!.LastName}", e.ClubId, e.Type, e.Minute))
                .ToList());

        return matches.Select(m => new MatchResponse(
            m.Id, m.SeasonId, m.HomeClubId, m.HomeClub?.Name ?? string.Empty, m.AwayClubId, m.AwayClub?.Name ?? string.Empty,
            m.KickoffAt, m.Venue, m.Status, m.HomeScore, m.AwayScore, m.PostponeReason,
            eventsByMatch.GetValueOrDefault(m.Id, []))).ToList();
    }
}
