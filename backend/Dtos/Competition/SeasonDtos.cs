using System.ComponentModel.DataAnnotations;

namespace backend.Dtos.Competition;

public record CreateSeasonRequest(
    [Required, MaxLength(50)] string Name,
    [Required] DateOnly StartDate,
    [Required] DateOnly EndDate,
    bool IsActive);

public record SeasonResponse(Guid Id, string Name, DateOnly StartDate, DateOnly EndDate, bool IsActive);
