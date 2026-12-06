using System.Text.Json;
using backend.Data;
using backend.Entities;
using Microsoft.EntityFrameworkCore;

namespace backend.Services.Email;

/// <summary>
/// Polls OutboxMessage every ~10s and is the only thing that calls IEmailProvider.
/// WITH (UPDLOCK, READPAST) lets multiple instances of this service run side by
/// side later without double-sending the same row (see FFMS blueprint §06).
/// Failed sends are left Pending and retried on the next poll, up to 5 attempts,
/// then flipped to Failed for a human to look at.
/// </summary>
public class OutboxDispatcherService : BackgroundService
{
    private static readonly TimeSpan PollInterval = TimeSpan.FromSeconds(10);
    private const int BatchSize = 50;
    private const int MaxAttempts = 5;

    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<OutboxDispatcherService> _logger;

    public OutboxDispatcherService(IServiceScopeFactory scopeFactory, ILogger<OutboxDispatcherService> logger)
    {
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(PollInterval);
        while (await timer.WaitForNextTickAsync(stoppingToken))
        {
            try
            {
                await DispatchPendingAsync(stoppingToken);
            }
            catch (Exception ex) when (!stoppingToken.IsCancellationRequested)
            {
                _logger.LogError(ex, "Outbox dispatch cycle failed");
            }
        }
    }

    private async Task DispatchPendingAsync(CancellationToken ct)
    {
        using var scope = _scopeFactory.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var provider = scope.ServiceProvider.GetRequiredService<IEmailProvider>();
        var renderer = scope.ServiceProvider.GetRequiredService<IEmailTemplateRenderer>();

        var pendingStatus = (int)OutboxStatus.Pending;
        var batch = await db.OutboxMessages
            .FromSqlInterpolated(
                $"""
                SELECT TOP ({BatchSize}) * FROM OutboxMessages WITH (UPDLOCK, READPAST)
                WHERE Status = {pendingStatus} ORDER BY CreatedAt
                """)
            .ToListAsync(ct);

        if (batch.Count == 0) return;

        foreach (var msg in batch)
        {
            try
            {
                var payload = JsonDocument.Parse(msg.PayloadJson).RootElement;
                var (subject, body) = renderer.Render(msg.TemplateKey, payload);
                await provider.SendAsync(msg.RecipientEmail, subject, body, ct);

                msg.Status = OutboxStatus.Sent;
                msg.SentAt = DateTime.UtcNow;
                msg.Error = null;
            }
            catch (Exception ex)
            {
                msg.Attempts++;
                msg.Error = ex.Message;
                if (msg.Attempts >= MaxAttempts)
                {
                    msg.Status = OutboxStatus.Failed;
                    _logger.LogWarning("Outbox message {Id} ({Template}) failed permanently after {Attempts} attempts: {Error}",
                        msg.Id, msg.TemplateKey, msg.Attempts, ex.Message);
                }
            }
        }

        await db.SaveChangesAsync(ct);
    }
}
