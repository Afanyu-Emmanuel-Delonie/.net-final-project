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

/// <summary>A player at another club, as surfaced to a Club user searching a transfer target by name.</summary>
public record PlayerTransferSearchResponse(
    Guid Id,
    string FirstName,
    string LastName,
    PlayerPosition Position,
    Guid ClubId,
    string ClubName);
