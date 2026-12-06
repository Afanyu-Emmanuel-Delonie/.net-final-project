namespace backend.Entities;

/// <summary>What an admin would check first in a disputed decision - before/after of every approve/reject/decision.</summary>
public class AuditLog
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public string EntityType { get; set; } = string.Empty;
    public Guid EntityId { get; set; }

    /// <summary>e.g. "Approved", "Rejected", "LicensedWithFine".</summary>
    public string Action { get; set; } = string.Empty;

    public Guid PerformedBy { get; set; }
    public DateTime PerformedAt { get; set; } = DateTime.UtcNow;

    /// <summary>Before/after of the changed fields, as JSON.</summary>
    public string? Details { get; set; }
}
