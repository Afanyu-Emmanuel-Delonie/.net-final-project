namespace backend.Services.Email;

/// <summary>
/// The only thing allowed to talk to an actual email transport. Swappable
/// (SMTP now, Postmark/SES later) without touching the outbox or dispatcher.
/// </summary>
public interface IEmailProvider
{
    Task SendAsync(string toEmail, string subject, string htmlBody, CancellationToken ct);
}
