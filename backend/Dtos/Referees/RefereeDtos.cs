using System.ComponentModel.DataAnnotations;
using backend.Entities;

namespace backend.Dtos.Referees;

public record CreateRefereeRequest(
    [Required, MaxLength(100)] string FirstName,
    [Required, MaxLength(100)] string LastName,
    string? Phone,
    [Required] RefereeLicenseLevel LicenseLevel);

public record SetRefereeStatusRequest([Required] RefereeStatus Status);

public record RefereeResponse(Guid Id, string FirstName, string LastName, string? Phone, RefereeLicenseLevel LicenseLevel, RefereeStatus Status, DateTime CreatedAt);
