using System.ComponentModel.DataAnnotations;
using backend.Entities;

namespace backend.Dtos.Clubs;

public record SubmitLicenseRequest(
    [Required, MaxLength(20)] string Season,
    bool HasGroundCert,
    bool HasFinancials,
    bool HasInsurance,
    bool HasInspection);

/// <summary>Status must be Licensed, LicensedWithFine or Rejected - never Pending (that's the initial state, not a decision).</summary>
public record LicenseDecisionRequest(
    [Required] ClubLicenseStatus Status,
    int? FineRwf,
    string? RejectionReason);

public record LicenseResponse(
    Guid Id,
    Guid ClubId,
    string ClubName,
    string Season,
    ClubLicenseStatus Status,
    int? FineRwf,
    string? RejectionReason,
    bool HasGroundCert,
    bool HasFinancials,
    bool HasInsurance,
    bool HasInspection,
    DateTime SubmittedAt,
    DateTime? DecidedAt,
    Guid? DecidedBy);
