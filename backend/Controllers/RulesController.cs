using backend.Data;
using backend.Dtos.Rules;
using backend.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers;

/// <summary>
/// Configurable league policy thresholds (admin "League rules" page). Reference data only -
/// see the note on LeagueRule for why nothing yet enforces these values.
/// </summary>
[ApiController]
[Route("api/rules")]
[Authorize]
public class RulesController : ControllerBase
{
    private readonly ApplicationDbContext _db;

    public RulesController(ApplicationDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<ActionResult<List<RuleResponse>>> List(CancellationToken ct)
    {
        var rules = await _db.LeagueRules.AsNoTracking().OrderBy(r => r.Label).ToListAsync(ct);
        return Ok(rules.Select(ToResponse));
    }

    [HttpPost]
    [Authorize(Roles = Roles.Admin)]
    public async Task<ActionResult<RuleResponse>> Create(CreateRuleRequest request, CancellationToken ct)
    {
        var exists = await _db.LeagueRules.AnyAsync(r => r.Label == request.Label, ct);
        if (exists)
        {
            return Conflict(new { message = $"A rule labeled '{request.Label}' already exists." });
        }

        var rule = new LeagueRule
        {
            Label = request.Label,
            HelpText = request.HelpText ?? string.Empty,
            Value = request.Value,
        };

        _db.LeagueRules.Add(rule);
        await _db.SaveChangesAsync(ct);

        return Ok(ToResponse(rule));
    }

    [HttpPatch("{id:guid}")]
    [Authorize(Roles = Roles.Admin)]
    public async Task<ActionResult<RuleResponse>> Update(Guid id, UpdateRuleRequest request, CancellationToken ct)
    {
        var rule = await _db.LeagueRules.FirstOrDefaultAsync(r => r.Id == id, ct);
        if (rule is null) return NotFound();

        rule.Value = request.Value;
        rule.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);

        return Ok(ToResponse(rule));
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = Roles.Admin)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var rule = await _db.LeagueRules.FirstOrDefaultAsync(r => r.Id == id, ct);
        if (rule is null) return NotFound();

        _db.LeagueRules.Remove(rule);
        await _db.SaveChangesAsync(ct);
        return NoContent();
    }

    private static RuleResponse ToResponse(LeagueRule r) => new(r.Id, r.Label, r.HelpText, r.Value, r.UpdatedAt);
}
