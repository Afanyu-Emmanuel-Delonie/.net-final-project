namespace backend.Entities;

/// <summary>A competition season (e.g. "2026/2027"). Matches and standings are always scoped to one.</summary>
public class Season
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = string.Empty;
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public bool IsActive { get; set; }
}
