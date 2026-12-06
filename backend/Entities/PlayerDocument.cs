namespace backend.Entities;

public enum PlayerDocumentType
{
    Contract = 0,
    MedicalReport = 1,
    Insurance = 2,
}

/// <summary>
/// StoredPath is an object-storage key in the target design (see FFMS blueprint §01/§09 -
/// uploads go straight to S3-compatible storage via a pre-signed URL, never through the API).
/// No object storage is wired up yet, so for now this just records whatever path/URL the
/// caller provides - swap in the real upload flow without changing this shape.
/// </summary>
public class PlayerDocument
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid PlayerRegistrationId { get; set; }
    public PlayerRegistration? PlayerRegistration { get; set; }

    public PlayerDocumentType Type { get; set; }
    public string StoredPath { get; set; } = string.Empty;
    public string? ContentType { get; set; }
    public long? SizeBytes { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
