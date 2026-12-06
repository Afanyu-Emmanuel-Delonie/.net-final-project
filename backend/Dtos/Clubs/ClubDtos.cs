using System.ComponentModel.DataAnnotations;

namespace backend.Dtos.Clubs;

public record CreateClubRequest(
    [Required, MaxLength(10)] string Code,
    [Required, MaxLength(200)] string Name,
    string? City,
    string? Stadium,
    int? Founded,
    string? CrestUrl);

public record UpdateClubRequest(
    [Required, MaxLength(200)] string Name,
    string? City,
    string? Stadium,
    int? Founded,
    string? CrestUrl);

public record ClubResponse(
    Guid Id,
    string Code,
    string Name,
    string? City,
    string? Stadium,
    int? Founded,
    string? CrestUrl,
    DateTime CreatedAt);
