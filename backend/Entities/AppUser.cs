using Microsoft.AspNetCore.Identity;

namespace backend.Entities;

public class AppUser : IdentityUser<Guid>
{
    public string DisplayName { get; set; } = string.Empty;

    // A user carries at most one scope: Club users are pinned to one club,
    // referee-manager-owned referee accounts to one referee. Federation-wide
    // roles (Admin, League, RefereeManager, Staff) leave both null.
    public Guid? ClubId { get; set; }
    public Guid? RefereeId { get; set; }

    public bool IsActive { get; set; } = true;
    public bool MustChangePassword { get; set; } = false;

    public string? TotpSecretEncrypted { get; set; }
    public bool TotpEnabled { get; set; } = false;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
