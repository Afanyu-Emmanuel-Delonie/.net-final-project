using System.ComponentModel.DataAnnotations;

namespace backend.Dtos.Rules;

public record CreateRuleRequest(
    [Required, MaxLength(200)] string Label,
    [MaxLength(500)] string? HelpText,
    [Required] int Value);

public record UpdateRuleRequest([Required] int Value);

public record RuleResponse(Guid Id, string Label, string HelpText, int Value, DateTime UpdatedAt);
