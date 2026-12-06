using System.ComponentModel.DataAnnotations;
using backend.Entities;

namespace backend.Dtos.Referees;

public record CreateAssignmentRequest(
    [Required] Guid RefereeId,
    [Required] MatchOfficialRole Role);

public record AssignmentResponse(
    Guid Id,
    Guid MatchId,
    Guid RefereeId,
    string RefereeName,
    MatchOfficialRole Role,
    DateTime AssignedAt,
    Guid AssignedBy);
