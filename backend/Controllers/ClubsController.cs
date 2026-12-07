using backend.Data;
using backend.Dtos.Clubs;
using backend.Entities;
using backend.Services.Auth;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers;

/// <summary>Clubs are the dependency root for licensing, registrations, transfers and matches.</summary>
[ApiController]
[Route("api/clubs")]
[Authorize]
public class ClubsController : ControllerBase
{
    private readonly ApplicationDbContext _db;
    private readonly ICurrentUserService _currentUser;

    public ClubsController(ApplicationDbContext db, ICurrentUserService currentUser)
    {
        _db = db;
        _currentUser = currentUser;
    }

    /// <summary>Lists all clubs. Open to every authenticated role - this is reference data, not sensitive.</summary>
    [HttpGet]
    public async Task<ActionResult<List<ClubResponse>>> List(CancellationToken ct)
    {
        var clubs = await _db.Clubs.AsNoTracking().OrderBy(c => c.Name).ToListAsync(ct);
        return Ok(clubs.Select(ToResponse));
    }

    /// <summary>Gets a single club by id.</summary>
    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ClubResponse>> Get(Guid id, CancellationToken ct)
    {
        var club = await _db.Clubs.FindAsync([id], ct);
        if (club is null) return NotFound();
        return Ok(ToResponse(club));
    }

    /// <summary>Registers a new club in the league. Admin only.</summary>
    [HttpPost]
    [Authorize(Roles = Roles.Admin)]
    public async Task<ActionResult<ClubResponse>> Create(CreateClubRequest request, CancellationToken ct)
    {
        var codeExists = await _db.Clubs.AnyAsync(c => c.Code == request.Code, ct);
        if (codeExists)
        {
            return Conflict(new { message = $"A club with code '{request.Code}' already exists." });
        }

        var club = new Club
        {
            Code = request.Code,
            Name = request.Name,
            City = request.City,
            Stadium = request.Stadium,
            Founded = request.Founded,
            CrestUrl = request.CrestUrl,
        };

        _db.Clubs.Add(club);
        await _db.SaveChangesAsync(ct);

        return CreatedAtAction(nameof(Get), new { id = club.Id }, ToResponse(club));
    }

    /// <summary>Updates a club's profile. Admin can edit any club; a Club-role user can only edit their own. Code is immutable.</summary>
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ClubResponse>> Update(Guid id, UpdateClubRequest request, CancellationToken ct)
    {
        var isAdmin = _currentUser.Role == Roles.Admin;
        var isOwnClub = _currentUser.Role == Roles.Club && _currentUser.ClubId == id;
        if (!isAdmin && !isOwnClub)
        {
            return Forbid();
        }

        var club = await _db.Clubs.FindAsync([id], ct);
        if (club is null) return NotFound();

        club.Name = request.Name;
        club.City = request.City;
        club.Stadium = request.Stadium;
        club.Founded = request.Founded;
        club.CrestUrl = request.CrestUrl;

        await _db.SaveChangesAsync(ct);
        return Ok(ToResponse(club));
    }

    private static ClubResponse ToResponse(Club c) => new(
        c.Id, c.Code, c.Name, c.City, c.Stadium, c.Founded, c.CrestUrl, c.CreatedAt);
}
