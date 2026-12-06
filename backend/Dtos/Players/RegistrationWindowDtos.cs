using System.ComponentModel.DataAnnotations;

namespace backend.Dtos.Players;

public record CreateWindowRequest(
    [Required, MaxLength(200)] string Name,
    [Required] DateTime OpensAt,
    [Required] DateTime ClosesAt);

public record WindowResponse(Guid Id, string Name, DateTime OpensAt, DateTime ClosesAt, bool IsOpen);
