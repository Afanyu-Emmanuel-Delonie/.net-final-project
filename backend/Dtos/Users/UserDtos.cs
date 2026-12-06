using System.ComponentModel.DataAnnotations;

namespace backend.Dtos.Users;

public record CreateUserRequest(
    [Required, EmailAddress] string Email,
    [Required, MaxLength(200)] string DisplayName,
    [Required] string Role,
    Guid? ClubId,
    Guid? RefereeId);

public record UserResponse(
    Guid Id,
    string Email,
    string DisplayName,
    string Role,
    Guid? ClubId,
    Guid? RefereeId,
    bool IsActive,
    bool EmailConfirmed,
    bool MustChangePassword,
    DateTime CreatedAt);

public record SetUserActiveRequest([Required] bool IsActive);
