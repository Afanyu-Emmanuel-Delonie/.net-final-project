namespace backend.Entities;

/// <summary>
/// A configurable league policy threshold (e.g. max foreign players) shown on the admin
/// "League rules" page. Reference data only - nothing in the system reads these to enforce
/// business rules yet (registrations/transfers accept whatever the caller submits); wiring
/// enforcement to these values is separate, larger work.
/// </summary>
public class LeagueRule
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Label { get; set; } = string.Empty;
    public string HelpText { get; set; } = string.Empty;
    public int Value { get; set; }
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
