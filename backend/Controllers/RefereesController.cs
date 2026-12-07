using backend.Data;
using backend.Dtos.Referees;
using backend.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers;

/// <summary>Referee directory. Reading is open to every role; writing is Admin/RefereeManager only.</summary>
[ApiController]
[Route("api/referees")]
[Authorize]
public class RefereesController : ControllerBase
{
    private readonly ApplicationDbContext _db;

    public RefereesController(ApplicationDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<ActionResult<List<RefereeResponse>>> List(CancellationToken ct)
    {
        var referees = await _db.Referees.AsNoTracking().OrderBy(r => r.LastName).ToListAsync(ct);
        return Ok(referees.Select(ToResponse));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<RefereeResponse>> Get(Guid id, CancellationToken ct)
    {
        var referee = await _db.Referees.AsNoTracking().FirstOrDefaultAsync(r => r.Id == id, ct);
        if (referee is null) return NotFound();
        return Ok(ToResponse(referee));
    }

    [HttpPost]
    [Authorize(Roles = $"{Roles.Admin},{Roles.RefereeManager}")]
    public async Task<ActionResult<RefereeResponse>> Create(CreateRefereeRequest request, CancellationToken ct)
    {
        var referee = new Referee
        {
            FirstName = request.FirstName,
            LastName = request.LastName,
            Phone = request.Phone,
            LicenseLevel = request.LicenseLevel,
        };
        _db.Referees.Add(referee);
        await _db.SaveChangesAsync(ct);

        return CreatedAtAction(nameof(Get), new { id = referee.Id }, ToResponse(referee));
    }

    /// <summary>Sets a referee's status - e.g. suspending one after a disciplinary review.</summary>
    [HttpPatch("{id:guid}/status")]
    [Authorize(Roles = $"{Roles.Admin},{Roles.RefereeManager}")]
    public async Task<ActionResult<RefereeResponse>> SetStatus(Guid id, SetRefereeStatusRequest request, CancellationToken ct)
    {
        var referee = await _db.Referees.FirstOrDefaultAsync(r => r.Id == id, ct);
        if (referee is null) return NotFound();

        referee.Status = request.Status;
        await _db.SaveChangesAsync(ct);

        return Ok(ToResponse(referee));
    }

    private static RefereeResponse ToResponse(Referee r) => new(r.Id, r.FirstName, r.LastName, r.Phone, r.LicenseLevel, r.Status, r.CreatedAt);
}
