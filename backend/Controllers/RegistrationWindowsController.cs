using backend.Data;
using backend.Dtos.Players;
using backend.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers;

/// <summary>Registration windows gate when clubs may submit player registrations.</summary>
[ApiController]
[Route("api/windows")]
[Authorize]
public class RegistrationWindowsController : ControllerBase
{
    private readonly ApplicationDbContext _db;

    public RegistrationWindowsController(ApplicationDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<ActionResult<List<WindowResponse>>> List(CancellationToken ct)
    {
        var windows = await _db.RegistrationWindows.AsNoTracking().OrderByDescending(w => w.OpensAt).ToListAsync(ct);
        var now = DateTime.UtcNow;
        return Ok(windows.Select(w => ToResponse(w, now)));
    }

    [HttpPost]
    [Authorize(Roles = Roles.Admin)]
    public async Task<ActionResult<WindowResponse>> Create(CreateWindowRequest request, CancellationToken ct)
    {
        if (request.ClosesAt <= request.OpensAt)
        {
            return BadRequest(new { message = "ClosesAt must be after OpensAt." });
        }

        var window = new RegistrationWindow
        {
            Name = request.Name,
            OpensAt = request.OpensAt,
            ClosesAt = request.ClosesAt,
        };

        _db.RegistrationWindows.Add(window);
        await _db.SaveChangesAsync(ct);

        return Ok(ToResponse(window, DateTime.UtcNow));
    }

    private static WindowResponse ToResponse(RegistrationWindow w, DateTime now) => new(
        w.Id, w.Name, w.OpensAt, w.ClosesAt, w.IsOpenAt(now));
}
