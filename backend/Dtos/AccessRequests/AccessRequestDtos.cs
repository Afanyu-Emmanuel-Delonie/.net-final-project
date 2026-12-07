using System.ComponentModel.DataAnnotations;
using backend.Entities;

namespace backend.Dtos.AccessRequests;

public record CreateAccessRequestRequest(
    [Required, MaxLength(200)] string FullName,
    [Required, EmailAddress] string Email,
    [Required] string RequestedRole,
    Guid? ClubId,
    [MaxLength(1000)] string? Message);

public record DecideAccessRequestRequest(
    [Required] AccessRequestStatus Status,
    string? RejectionReason);

public record AccessRequestResponse(
    Guid Id,
    string FullName,
    string Email,
    string RequestedRole,
    Guid? ClubId,
    string? ClubName,
    string? Message,
    AccessRequestStatus Status,
    string? RejectionReason,
    DateTime SubmittedAt,
    DateTime? DecidedAt);
