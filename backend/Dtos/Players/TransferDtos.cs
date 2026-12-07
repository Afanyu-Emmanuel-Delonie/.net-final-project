using System.ComponentModel.DataAnnotations;
using backend.Entities;

namespace backend.Dtos.Players;

/// <summary>ToClubId is required when a Staff user submits on a club's behalf - a Club user's own club is used regardless of what's supplied here.</summary>
public record SubmitTransferRequest(
    [Required] Guid PlayerId,
    [Required] Guid RegistrationWindowId,
    [Required] DateOnly ContractStartDate,
    [Required] DateOnly ContractEndDate,
    int? TransferFeeRwf,
    Guid? ToClubId);

public record TransferDecisionRequest(
    [Required] TransferStatus Status,
    string? Remarks);

public record TransferResponse(
    Guid Id,
    Guid PlayerId,
    string PlayerName,
    Guid FromClubId,
    string FromClubName,
    Guid ToClubId,
    string ToClubName,
    Guid RegistrationWindowId,
    DateOnly ContractStartDate,
    DateOnly ContractEndDate,
    int? TransferFeeRwf,
    TransferStatus Status,
    DateTime SubmittedAt,
    Guid SubmittedBy,
    DateTime? ReviewedAt,
    Guid? ReviewedBy,
    string? Remarks);
