namespace backend.Entities;

public enum OutboxStatus
{
    Pending = 0,
    Sent = 1,
    Failed = 2,
}

public enum OutboxDeliveryStatus
{
    Delivered = 0,
    Bounced = 1,
    Complained = 2,
}

/// <summary>
/// A business write (create user, request password reset, ...) inserts one of
/// these in the SAME transaction instead of calling the email provider inline.
/// A background dispatcher (OutboxDispatcherService) is the only thing that
/// ever talks to the provider - the request thread never waits on email.
/// </summary>
public class OutboxMessage
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public string TemplateKey { get; set; } = string.Empty;
    public Guid? RecipientUserId { get; set; }
    public string RecipientEmail { get; set; } = string.Empty;

    /// <summary>Template variables, frozen at write time.</summary>
    public string PayloadJson { get; set; } = "{}";

    public OutboxStatus Status { get; set; } = OutboxStatus.Pending;
    public int Attempts { get; set; }
    public string? Error { get; set; }

    public OutboxDeliveryStatus? DeliveryStatus { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? SentAt { get; set; }
}
