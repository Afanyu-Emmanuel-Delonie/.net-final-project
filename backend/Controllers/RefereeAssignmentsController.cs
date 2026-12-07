using backend.Data;
using backend.Dtos.Referees;
using backend.Entities;
using backend.Services.Auth;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers;

/// <summary>Assigns referees to officiating roles on a match. Reading is open to every role; writing is Admin/RefereeManager only.</summary>
[ApiController]
[Route("api/matches/{matchId:guid}/officials")]
[Authorize]
public class RefereeAssignmentsController : ControllerBase
{
    private readonly ApplicationDbContext _db;
    private readonly ICurrentUserService _currentUser;

    public RefereeAssignmentsController(ApplicationDbContext db, ICurrentUserService currentUser)
    {
        _db = db;
        _currentUser = currentUser;
    }

    [HttpGet]
    public async Task<ActionResult<List<AssignmentResponse>>> List(Guid matchId, CancellationToken ct)
    {
        var assignments = await _db.RefereeAssignments
            .AsNoTracking()
            .Include(a => a.Referee)
            .Where(a => a.MatchId == matchId)
            .OrderBy(a => a.Role)
            .ToListAsync(ct);

        return Ok(assignments.Select(ToResponse));
    }

    /// <summary>Assigns a referee to a role on this match. Rejects an inactive/suspended referee, a role already filled, or a clash with another match at the same kickoff time.</summary>
    [HttpPost]
    [Authorize(Roles = $"{Roles.Admin},{Roles.RefereeManager}")]
    public async Task<ActionResult<AssignmentResponse>> Create(Guid matchId, CreateAssignmentRequest request, CancellationToken ct)
    {
        var performedBy = _currentUser.UserId;
        if (performedBy is null) return Unauthorized();

        var match = await _db.Matches.FirstOrDefaultAsync(m => m.Id == matchId, ct);
        if (match is null) return NotFound(new { message = "Match not found." });

        var referee = await _db.Referees.FirstOrDefaultAsync(r => r.Id == request.RefereeId, ct);
        if (referee is null) return BadRequest(new { message = "Unknown referee." });
        if (referee.Status != RefereeStatus.Active)
        {
            return BadRequest(new { message = $"Referee is {referee.Status} and cannot be assigned." });
        }

        var roleTaken = await _db.RefereeAssignments.AnyAsync(a => a.MatchId == matchId && a.Role == request.Role, ct);
        if (roleTaken)
        {
            return Conflict(new { message = $"{request.Role} is already assigned for this match." });
        }

        var clashing = await _db.RefereeAssignments
            .AnyAsync(a => a.RefereeId == request.RefereeId && a.Match!.KickoffAt == match.KickoffAt && a.MatchId != matchId, ct);
        if (clashing)
        {
            return Conflict(new { message = "This referee is already assigned to another match at the same kickoff time." });
        }

        var assignment = new RefereeAssignment
        {
            MatchId = matchId,
            RefereeId = request.RefereeId,
            Role = request.Role,
            AssignedBy = performedBy.Value,
        };
        _db.RefereeAssignments.Add(assignment);
        await _db.SaveChangesAsync(ct);

        assignment.Referee = referee;
        return CreatedAtAction(nameof(List), new { matchId }, ToResponse(assignment));
    }

    [HttpDelete("{assignmentId:guid}")]
    [Authorize(Roles = $"{Roles.Admin},{Roles.RefereeManager}")]
    public async Task<IActionResult> Delete(Guid matchId, Guid assignmentId, CancellationToken ct)
    {
        var assignment = await _db.RefereeAssignments.FirstOrDefaultAsync(a => a.Id == assignmentId && a.MatchId == matchId, ct);
        if (assignment is null) return NotFound();

        _db.RefereeAssignments.Remove(assignment);
        await _db.SaveChangesAsync(ct);
        return NoContent();
    }

    private static AssignmentResponse ToResponse(RefereeAssignment a) => new(
        a.Id, a.MatchId, a.RefereeId, $"{a.Referee!.FirstName} {a.Referee!.LastName}", a.Role, a.AssignedAt, a.AssignedBy);
}
