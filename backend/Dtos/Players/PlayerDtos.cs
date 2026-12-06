using backend.Entities;

namespace backend.Dtos.Players;

public record SetPlayerStatusRequest(PlayerStatus Status);

public record PlayerResponse(
    Guid Id,
    string FirstName,
    string LastName,
    DateOnly DateOfBirth,
    string Nationality,
    string NationalIdOrPassport,
    PlayerPosition Position,
    bool IsForeign,
    PlayerStatus Status,
    string? LicenseNumber,
    Guid? ClubId,
    DateTime CreatedAt);
