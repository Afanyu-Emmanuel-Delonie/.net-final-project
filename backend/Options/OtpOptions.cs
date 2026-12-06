namespace backend.Options;

public class OtpOptions
{
    public const string SectionName = "Otp";

    public int Length { get; set; } = 6;
    public int ExpiryMinutes { get; set; } = 10;
}
