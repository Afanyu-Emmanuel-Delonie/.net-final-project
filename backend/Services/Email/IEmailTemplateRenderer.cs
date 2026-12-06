using System.Text.Json;

namespace backend.Services.Email;

public interface IEmailTemplateRenderer
{
    (string Subject, string HtmlBody) Render(string templateKey, JsonElement payload);
}
