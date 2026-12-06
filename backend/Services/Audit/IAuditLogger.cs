namespace backend.Services.Audit;

/// <summary>
/// Records an audit row on the ambient (scoped) DbContext, same pattern as IEmailOutbox -
/// does NOT call SaveChangesAsync, so it lands in the same transaction as the decision itself.
/// </summary>
public interface IAuditLogger
{
    void Log(string entityType, Guid entityId, string action, Guid performedBy, object? details = null);
}
