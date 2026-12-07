namespace backend.Services.Storage;

public interface IFileStorage
{
    Task<(string StoredKey, long SizeBytes)> SaveAsync(Stream content, string originalFileName, CancellationToken ct);

    /// <summary>Returns null if the key is invalid or the file no longer exists.</summary>
    Task<Stream?> OpenAsync(string storedKey, CancellationToken ct);
}
