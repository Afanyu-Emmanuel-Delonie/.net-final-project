using System.Text.Json;
using backend.Data;
using backend.Entities;

namespace backend.Services.Email;

public class EmailOutbox : IEmailOutbox
{
    private readonly ApplicationDbContext _db;

    public EmailOutbox(ApplicationDbContext db)
    {
        _db = db;
    }

    public void Enqueue(string templateKey, string toEmail, Guid? userId, object payload)
    {
        _db.OutboxMessages.Add(new OutboxMessage
        {
            TemplateKey = templateKey,
            RecipientEmail = toEmail,
            RecipientUserId = userId,
            PayloadJson = JsonSerializer.Serialize(payload),
        });
    }
}
