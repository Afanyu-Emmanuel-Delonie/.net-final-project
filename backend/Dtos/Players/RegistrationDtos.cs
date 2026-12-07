using System.ComponentModel.DataAnnotations;
using backend.Entities;

namespace backend.Dtos.Players;

public record PlayerDocumentRequest(
    [Required] PlayerDocumentType Type,
    [Required] string StoredPath,
    string? ContentType,
    long? SizeBytes);

/// <summary>
/// Covers both registration types in one shape; which fields are required depends on
/// RegistrationType and is validated in the controller (conditional-required doesn't map
/// cleanly to data annotations). New: supply the player's bio fields. Renewal: supply PlayerId.
/// </summary>
public record SubmitRegistrationRequest(
    [Required] RegistrationType RegistrationType,
    [Required] Guid RegistrationWindowId,
    [Required] DateOnly ContractStartDate,
    [Required] DateOnly ContractEndDate,

    // New only
    string? FirstName,
    string? LastName,
    DateOnly? DateOfBirth,
    string? Nationality,
    string? NationalIdOrPassport,
    PlayerPosition? Position,
    bool IsForeign,
    int? ForeignFeeRwf,

    // Renewal only
    Guid? PlayerId,

    List<PlayerDocumentRequest>? Documents);

public record RegistrationDecisionRequest(
    [Required] PlayerRegistrationStatus Status,
    string? Remarks);

public record PlayerDocumentResponse(Guid Id, PlayerDocumentType Type, string StoredPath, string? ContentType, long? SizeBytes, DateTime CreatedAt);

public record UploadedDocumentResponse(string StoredPath, string ContentType, long SizeBytes);

public record RegistrationResponse(
    Guid Id,
    Guid PlayerId,
    string PlayerName,
    Guid ClubId,
    string ClubName,
    Guid RegistrationWindowId,
    RegistrationType RegistrationType,
    DateOnly ContractStartDate,
    DateOnly ContractEndDate,
    int? ForeignFeeRwf,
    DateTime? FeePaidAt,
    PlayerRegistrationStatus Status,
    DateTime SubmittedAt,
    Guid SubmittedBy,
    DateTime? ReviewedAt,
    Guid? ReviewedBy,
    string? Remarks,
    List<PlayerDocumentResponse> Documents);
