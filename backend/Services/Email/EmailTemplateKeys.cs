namespace backend.Services.Email;

/// <summary>Trigger catalog - see FFMS backend blueprint §06. Only the auth-related subset exists so far.</summary>
public static class EmailTemplateKeys
{
    public const string AccountInvited = "account.invited";
    public const string EmailVerificationOtp = "account.email_verification_otp";
    public const string PasswordResetOtp = "account.password_reset_otp";
    public const string PasswordChanged = "account.password_changed";

    public const string AccessRequestReceived = "access_request.received";
    public const string AccessRequestRejected = "access_request.rejected";

    public const string LicenseApproved = "license.approved";
    public const string LicenseFined = "license.fined";
    public const string LicenseRejected = "license.rejected";

    public const string RegistrationSubmitted = "registration.submitted";
    public const string RegistrationApproved = "registration.approved";
    public const string RegistrationRejected = "registration.rejected";

    public const string TransferSubmitted = "transfer.submitted";
    public const string TransferApproved = "transfer.approved";
    public const string TransferRejected = "transfer.rejected";
}
