using backend.Data;
using backend.Dtos.Competition;
using backend.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers;

/// <summary>Standings and top scorers - both derived on the fly from played matches, never stored.</summary>
[ApiController]
[Route("api/competition")]
[Authorize]
public class CompetitionController : ControllerBase
{
    private readonly ApplicationDbContext _db;

    public CompetitionController(ApplicationDbContext db)
    {
        _db = db;
    }

    [HttpGet("standings")]
    public async Task<ActionResult<List<StandingRow>>> Standings(Guid seasonId, CancellationToken ct)
    {
        var played = await _db.Matches
            .AsNoTracking()
            .Where(m => m.SeasonId == seasonId && m.Status == MatchStatus.Played)
            .Select(m => new
            {
                m.HomeClubId,
                HomeClubName = m.HomeClub!.Name,
                m.AwayClubId,
                AwayClubName = m.AwayClub!.Name,
                m.HomeScore,
                m.AwayScore,
            })
            .ToListAsync(ct);

        var rows = new Dictionary<Guid, StandingAccumulator>();

        void Accumulate(Guid clubId, string clubName, int goalsFor, int goalsAgainst)
        {
            if (!rows.TryGetValue(clubId, out var acc))
            {
                acc = new StandingAccumulator(clubId, clubName);
                rows[clubId] = acc;
            }

            acc.Played++;
            acc.GoalsFor += goalsFor;
            acc.GoalsAgainst += goalsAgainst;
            if (goalsFor > goalsAgainst) { acc.Won++; }
            else if (goalsFor < goalsAgainst) { acc.Lost++; }
            else { acc.Drawn++; }
        }

        foreach (var m in played)
        {
            Accumulate(m.HomeClubId, m.HomeClubName, m.HomeScore!.Value, m.AwayScore!.Value);
            Accumulate(m.AwayClubId, m.AwayClubName, m.AwayScore!.Value, m.HomeScore!.Value);
        }

        var table = rows.Values
            .Select(a => new StandingRow(
                a.ClubId, a.ClubName, a.Played, a.Won, a.Drawn, a.Lost,
                a.GoalsFor, a.GoalsAgainst, a.GoalsFor - a.GoalsAgainst, a.Won * 3 + a.Drawn))
            .OrderByDescending(r => r.Points)
            .ThenByDescending(r => r.GoalDifference)
            .ThenByDescending(r => r.GoalsFor)
            .ToList();

        return Ok(table);
    }

    [HttpGet("scorers")]
    public async Task<ActionResult<List<ScorerRow>>> Scorers(Guid seasonId, CancellationToken ct)
    {
        var scorers = await _db.MatchEvents
            .Include(e => e.Player)
            .Include(e => e.Club)
            .Where(e => e.Type == MatchEventType.Goal && e.Match!.SeasonId == seasonId)
            .GroupBy(e => new { e.PlayerId, e.ClubId })
            .Select(g => new
            {
                g.Key.PlayerId,
                g.Key.ClubId,
                Goals = g.Count(),
            })
            .OrderByDescending(x => x.Goals)
            .ToListAsync(ct);

        var playerIds = scorers.Select(s => s.PlayerId).ToList();
        var players = await _db.Players.Where(p => playerIds.Contains(p.Id)).ToDictionaryAsync(p => p.Id, ct);
        var clubIds = scorers.Select(s => s.ClubId).Distinct().ToList();
        var clubs = await _db.Clubs.Where(c => clubIds.Contains(c.Id)).ToDictionaryAsync(c => c.Id, ct);

        var rows = scorers.Select(s => new ScorerRow(
            s.PlayerId,
            players.TryGetValue(s.PlayerId, out var p) ? $"{p.FirstName} {p.LastName}" : "",
            s.ClubId,
            clubs.TryGetValue(s.ClubId, out var c) ? c.Name : "",
            s.Goals)).ToList();

        return Ok(rows);
    }

    private class StandingAccumulator
    {
        public StandingAccumulator(Guid clubId, string clubName)
        {
            ClubId = clubId;
            ClubName = clubName;
        }

        public Guid ClubId { get; }
        public string ClubName { get; }
        public int Played { get; set; }
        public int Won { get; set; }
        public int Drawn { get; set; }
        public int Lost { get; set; }
        public int GoalsFor { get; set; }
        public int GoalsAgainst { get; set; }
    }
}
