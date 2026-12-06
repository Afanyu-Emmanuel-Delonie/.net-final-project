namespace backend.Entities;

public class Club
{
    public Guid Id { get; set; } = Guid.NewGuid();

    /// <summary>Short code used everywhere else - "RWD", "APR", etc. Immutable once set.</summary>
    public string Code { get; set; } = string.Empty;

    public string Name { get; set; } = string.Empty;
    public string? City { get; set; }
    public string? Stadium { get; set; }
    public int? Founded { get; set; }

    /// <summary>Object-storage key, not a local path - set once file upload exists.</summary>
    public string? CrestUrl { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
