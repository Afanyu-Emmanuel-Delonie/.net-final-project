using backend.Data;
using backend.Dtos.Competition;
using backend.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers;

[ApiController]
[Route("api/seasons")]
[Authorize]
public class SeasonsController : ControllerBase
{
    private readonly ApplicationDbContext _db;

    public SeasonsController(ApplicationDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<ActionResult<List<SeasonResponse>>> List(CancellationToken ct)
    {
        var seasons = await _db.Seasons.AsNoTracking().OrderByDescending(s => s.StartDate).ToListAsync(ct);
        return Ok(seasons.Select(ToResponse));
    }

    /// <summary>Creates a season. Admin or League only; marking it active deactivates any other season.</summary>
    [HttpPost]
    [Authorize(Roles = $"{Roles.Admin},{Roles.League}")]
    public async Task<ActionResult<SeasonResponse>> Create(CreateSeasonRequest request, CancellationToken ct)
    {
        if (request.EndDate <= request.StartDate)
        {
            return BadRequest(new { message = "EndDate must be after StartDate." });
        }

        if (request.IsActive)
        {
            await _db.Seasons.Where(s => s.IsActive).ExecuteUpdateAsync(s => s.SetProperty(x => x.IsActive, false), ct);
        }

        var season = new Season
        {
            Name = request.Name,
            StartDate = request.StartDate,
            EndDate = request.EndDate,
            IsActive = request.IsActive,
        };
        _db.Seasons.Add(season);
        await _db.SaveChangesAsync(ct);

        return Ok(ToResponse(season));
    }

    private static SeasonResponse ToResponse(Season s) => new(s.Id, s.Name, s.StartDate, s.EndDate, s.IsActive);
}
