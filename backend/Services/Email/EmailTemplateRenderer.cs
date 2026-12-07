using System.Text.Json;

namespace backend.Services.Email;

public class EmailTemplateRenderer : IEmailTemplateRenderer
{
    public (string Subject, string HtmlBody) Render(string templateKey, JsonElement p)
    {
        // Payload values can be strings or numbers (e.g. expiryMinutes) - render either as text.
        string S(string name) => p.TryGetProperty(name, out var v)
            ? v.ValueKind == JsonValueKind.String ? v.GetString() ?? string.Empty : v.ToString()
            : string.Empty;

        return templateKey switch
        {
            EmailTemplateKeys.AccountInvited => (
                "Your FFMS account is ready",
                $"""
                <p>Hi {S("displayName")},</p>
                <p>An FFMS account was created for you with the role <strong>{S("role")}</strong>.</p>
                <p>Temporary password: <strong>{S("tempPassword")}</strong></p>
                <p>Sign in and change this password on your first login. You'll also need to verify your email with the one-time code sent separately.</p>
                """),

            EmailTemplateKeys.EmailVerificationOtp => (
                "Verify your email address",
                $"""
                <p>Hi {S("displayName")},</p>
                <p>Your email verification code is:</p>
                <h2 style="letter-spacing:4px;">{S("code")}</h2>
                <p>This code expires in {S("expiryMinutes")} minutes. If you didn't request this, ignore this email.</p>
                """),

            EmailTemplateKeys.PasswordResetOtp => (
                "Your password reset code",
                $"""
                <p>Hi {S("displayName")},</p>
                <p>Your password reset code is:</p>
                <h2 style="letter-spacing:4px;">{S("code")}</h2>
                <p>This code expires in {S("expiryMinutes")} minutes. If you didn't request this, you can safely ignore this email - your password will not change.</p>
                """),

            EmailTemplateKeys.LicenseApproved => (
                $"""Your {S("season")} club license was approved""",
                $"""
                <p>Hi {S("displayName")},</p>
                <p><strong>{S("clubName")}</strong>'s license for the {S("season")} season has been <strong>approved</strong>.</p>
                """),

            EmailTemplateKeys.LicenseFined => (
                $"""Your {S("season")} club license was approved with a fine""",
                $"""
                <p>Hi {S("displayName")},</p>
                <p><strong>{S("clubName")}</strong>'s license for the {S("season")} season has been approved <strong>with a fine of {S("fineRwf")} RWF</strong>.</p>
                """),

            EmailTemplateKeys.LicenseRejected => (
                $"""Your {S("season")} club license was rejected""",
                $"""
                <p>Hi {S("displayName")},</p>
                <p><strong>{S("clubName")}</strong>'s license for the {S("season")} season was <strong>rejected</strong>.</p>
                <p>Reason: {S("rejectionReason")}</p>
                """),

            EmailTemplateKeys.RegistrationSubmitted => (
                "Registration received",
                $"""
                <p>Hi {S("displayName")},</p>
                <p>Your player registration for <strong>{S("playerName")}</strong> has been received (reference <strong>{S("referenceId")}</strong>) and is pending review.</p>
                """),

            EmailTemplateKeys.RegistrationApproved => (
                "Player registration approved",
                $"""
                <p>Hi {S("displayName")},</p>
                <p>The registration for <strong>{S("playerName")}</strong> has been <strong>approved</strong>. License number: <strong>{S("licenseNumber")}</strong>.</p>
                """),

            EmailTemplateKeys.RegistrationRejected => (
                "Player registration rejected",
                $"""
                <p>Hi {S("displayName")},</p>
                <p>The registration for <strong>{S("playerName")}</strong> was <strong>rejected</strong>.</p>
                <p>Reason: {S("remarks")}</p>
                """),

            EmailTemplateKeys.TransferSubmitted => (
                "Transfer request received",
                $"""
                <p>Hi {S("displayName")},</p>
                <p>Your transfer request for <strong>{S("playerName")}</strong> (from {S("fromClubName")}) has been received and is pending review.</p>
                """),

            EmailTemplateKeys.TransferApproved => (
                "Transfer approved",
                $"""
                <p>Hi {S("displayName")},</p>
                <p>The transfer of <strong>{S("playerName")}</strong> from <strong>{S("fromClubName")}</strong> to <strong>{S("toClubName")}</strong> has been <strong>approved</strong>.</p>
                """),

            EmailTemplateKeys.TransferRejected => (
                "Transfer rejected",
                $"""
                <p>Hi {S("displayName")},</p>
                <p>The transfer of <strong>{S("playerName")}</strong> from <strong>{S("fromClubName")}</strong> to <strong>{S("toClubName")}</strong> was <strong>rejected</strong>.</p>
                <p>Reason: {S("remarks")}</p>
                """),

            EmailTemplateKeys.PasswordChanged => (
                "Your password was changed",
                $"""
                <p>Hi {S("displayName")},</p>
                <p>This is a confirmation that your FFMS account password was just changed. If this wasn't you, contact an administrator immediately.</p>
                """),

            EmailTemplateKeys.AccessRequestReceived => (
                "Your FFMS access request was received",
                $"""
                <p>Hi {S("displayName")},</p>
                <p>Your request for FFMS access has been received and is pending review. You'll receive an email once a decision is made.</p>
                """),

            EmailTemplateKeys.AccessRequestRejected => (
                "Your FFMS access request was declined",
                $"""
                <p>Hi {S("displayName")},</p>
                <p>Your request for FFMS access was <strong>declined</strong>.</p>
                <p>Reason: {S("rejectionReason")}</p>
                """),

            _ => throw new ArgumentOutOfRangeException(nameof(templateKey), templateKey, "Unknown email template key"),
        };
    }
}
