namespace backend.Options;

public sealed class TotpOptions
{
    public const string SectionName = "Totp";
    public string EncryptionKey { get; set; } = string.Empty;
}
