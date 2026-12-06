namespace backend.Entities;

/// <summary>Admin-managed window during which clubs may submit player registrations.</summary>
public class RegistrationWindow
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = string.Empty;
    public DateTime OpensAt { get; set; }
    public DateTime ClosesAt { get; set; }

    public bool IsOpenAt(DateTime utcNow) => utcNow >= OpensAt && utcNow <= ClosesAt;
}
