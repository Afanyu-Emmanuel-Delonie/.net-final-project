using backend.Data;
using backend.Dtos.Players;
using backend.Entities;
using backend.Services.Auth;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers;

/// <summary>
/// Read-only player directory. Players are created only via PlayerRegistration (see
/// RegistrationsController) - there's no direct POST here.
/// </summary>
[ApiController]
[Route("api/players")]
[Authorize]
public class PlayersController : ControllerBase
{
    private readonly ApplicationDbContext _db;
    private readonly ICurrentUserService _currentUser;

    public PlayersController(ApplicationDbContext db, ICurrentUserService currentUser)
    {
        _db = db;
        _currentUser = currentUser;
    }

    /// <summary>
    /// Lists players. Admin/League/RefereeManager/Staff see everyone. A Club-role user sees
    /// only players currently on its squad, or that it has a (pending or decided) registration
    /// for - PlayerRegistration is already club-scoped by the DbContext query filter, so the
    /// EXISTS subquery below only ever reaches that club's own registrations.
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<List<PlayerResponse>>> List(CancellationToken ct)
    {
        IQueryable<Player> query = _db.Players.AsNoTracking();

        if (_currentUser.Role == Roles.Club)
        {
            var clubId = _currentUser.ClubId;
            query = query.Where(p => p.ClubId == clubId || _db.PlayerRegistrations.Any(r => r.PlayerId == p.Id));
        }

        var players = await query.OrderBy(p => p.LastName).ToListAsync(ct);
        return Ok(players.Select(ToResponse));
    }

    /// <summary>
    /// Searches players registered at other clubs by name, for picking a transfer target -
    /// only name and current club are exposed. Players with no club are always excluded; for a
    /// Club user, players already at their own club are excluded too (a Staff caller has no
    /// club to exclude, so sees every registered player).
    /// </summary>
    [HttpGet("search")]
    [Authorize(Roles = $"{Roles.Club},{Roles.Staff}")]
    public async Task<ActionResult<List<PlayerTransferSearchResponse>>> Search([FromQuery] string? q, CancellationToken ct)
    {
        var clubId = _currentUser.ClubId;
        IQueryable<Player> query = _db.Players.Where(p => p.ClubId != null && p.ClubId != clubId);

        if (!string.IsNullOrWhiteSpace(q))
        {
            var term = q.Trim();
            query = query.Where(p => (p.FirstName + " " + p.LastName).Contains(term));
        }

        var players = await query
            .OrderBy(p => p.LastName)
            .Take(20)
            .Select(p => new PlayerTransferSearchResponse(p.Id, p.FirstName, p.LastName, p.Position, p.ClubId!.Value, p.Club!.Name))
            .ToListAsync(ct);

        return Ok(players);
    }

    /// <summary>Gets a single player, subject to the same scoping as List.</summary>
    [HttpGet("{id:guid}")]
    public async Task<ActionResult<PlayerResponse>> Get(Guid id, CancellationToken ct)
    {
        var player = await _db.Players.AsNoTracking().FirstOrDefaultAsync(p => p.Id == id, ct);
        if (player is null) return NotFound();

        if (_currentUser.Role == Roles.Club)
        {
            var clubId = _currentUser.ClubId;
            var ownsIt = player.ClubId == clubId || await _db.PlayerRegistrations.AnyAsync(r => r.PlayerId == id, ct);
            if (!ownsIt) return NotFound();
        }

        return Ok(ToResponse(player));
    }

    /// <summary>Overrides a player's status - e.g. lifting a disciplinary suspension set automatically by MatchesController.RecordResult.</summary>
    [HttpPatch("{id:guid}/status")]
    [Authorize(Roles = Roles.Admin)]
    public async Task<ActionResult<PlayerResponse>> SetStatus(Guid id, SetPlayerStatusRequest request, CancellationToken ct)
    {
        var player = await _db.Players.FirstOrDefaultAsync(p => p.Id == id, ct);
        if (player is null) return NotFound();

        player.Status = request.Status;
        await _db.SaveChangesAsync(ct);

        return Ok(ToResponse(player));
    }

    private static PlayerResponse ToResponse(Player p) => new(
        p.Id, p.FirstName, p.LastName, p.DateOfBirth, p.Nationality, p.NationalIdOrPassport,
        p.Position, p.IsForeign, p.Status, p.LicenseNumber, p.ClubId, p.CreatedAt);
}
