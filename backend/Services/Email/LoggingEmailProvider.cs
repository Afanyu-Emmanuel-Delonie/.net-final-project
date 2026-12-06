using Microsoft.Extensions.Logging;

namespace backend.Services.Email;

/// <summary>
/// Fallback provider used while Smtp:Enabled is false (no real credentials yet).
/// Writes the full email - including OTP codes - to the log so auth flows are
/// testable end-to-end through Swagger before a real mailbox is wired up.
/// </summary>
public class LoggingEmailProvider : IEmailProvider
{
    private readonly ILogger<LoggingEmailProvider> _logger;

    public LoggingEmailProvider(ILogger<LoggingEmailProvider> logger)
    {
        _logger = logger;
    }

    public Task SendAsync(string toEmail, string subject, string htmlBody, CancellationToken ct)
    {
        _logger.LogInformation(
            "[DEV EMAIL] To: {ToEmail} | Subject: {Subject}\n{Body}",
            toEmail, subject, htmlBody);
        return Task.CompletedTask;
    }
}
