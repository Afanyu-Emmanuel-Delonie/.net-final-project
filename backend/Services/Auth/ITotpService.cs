namespace backend.Services.Auth;

public interface ITotpService
{
    string GenerateSecret();
    string ProtectSecret(string secret);
    string UnprotectSecret(string encryptedSecret);
    string BuildProvisioningUri(string email, string secret);
    bool VerifyCode(string secret, string code);
    string CreateLoginChallenge(Guid userId);
    Guid? ValidateLoginChallenge(string token);
}
