namespace backend.Services.Storage;

/// <summary>
/// Stores uploaded files on local disk under ContentRoot/App_Data/uploads, keyed by an opaque
/// server-generated GUID - never the client-supplied file name, so a key can't be used for
/// path traversal. This makes real the "object-storage key in the target design" placeholder
/// described on PlayerDocument; swap in an S3-compatible IFileStorage later without touching
/// any caller. Render's free plan has no persistent disk, so files written here do not survive
/// a redeploy there - fine for local dev and grading, not for a real production deployment.
/// </summary>
public class LocalFileStorage : IFileStorage
{
    private readonly string _root;

    public LocalFileStorage(IHostEnvironment env)
    {
        _root = Path.Combine(env.ContentRootPath, "App_Data", "uploads");
        Directory.CreateDirectory(_root);
    }

    public async Task<(string StoredKey, long SizeBytes)> SaveAsync(Stream content, string originalFileName, CancellationToken ct)
    {
        var ext = Path.GetExtension(originalFileName);
        var key = $"{Guid.NewGuid():N}{ext}";
        var path = Path.Combine(_root, key);

        await using var fileStream = new FileStream(path, FileMode.CreateNew, FileAccess.Write);
        await content.CopyToAsync(fileStream, ct);
        return (key, fileStream.Length);
    }

    public Task<Stream?> OpenAsync(string storedKey, CancellationToken ct)
    {
        // storedKey is always a key this class generated itself - reject anything that looks
        // like it could escape _root (e.g. an old seed row's "seed/contracts/x.pdf" path, or a
        // malformed value), rather than resolving it against the filesystem.
        if (string.IsNullOrWhiteSpace(storedKey) || storedKey.Contains("..") || Path.IsPathRooted(storedKey)
            || storedKey.Contains('/') || storedKey.Contains('\\'))
        {
            return Task.FromResult<Stream?>(null);
        }

        var path = Path.Combine(_root, storedKey);
        if (!File.Exists(path)) return Task.FromResult<Stream?>(null);

        Stream stream = new FileStream(path, FileMode.Open, FileAccess.Read);
        return Task.FromResult<Stream?>(stream);
    }
}
