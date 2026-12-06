namespace backend.Services.Email;

/// <summary>
/// Queues an email by inserting an OutboxMessage row on the ambient (scoped) DbContext.
/// Does NOT call SaveChangesAsync - the caller commits it together with whatever
/// business write triggered the email, in one transaction (see FFMS blueprint §01/§05).
/// </summary>
public interface IEmailOutbox
{
    void Enqueue(string templateKey, string toEmail, Guid? userId, object payload);
}
