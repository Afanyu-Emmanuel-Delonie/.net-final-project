using System.Text.Json;
using backend.Data;
using backend.Entities;

namespace backend.Services.Audit;

public class AuditLogger : IAuditLogger
{
    private readonly ApplicationDbContext _db;

    public AuditLogger(ApplicationDbContext db)
    {
        _db = db;
    }

    public void Log(string entityType, Guid entityId, string action, Guid performedBy, object? details = null)
    {
        _db.AuditLogs.Add(new AuditLog
        {
            EntityType = entityType,
            EntityId = entityId,
            Action = action,
            PerformedBy = performedBy,
            Details = details is null ? null : JsonSerializer.Serialize(details),
        });
    }
}
