using Microsoft.AspNetCore.Identity;

namespace backend.Entities;

public class AppRole : IdentityRole<Guid>
{
    public AppRole() { }

    public AppRole(string roleName) : base(roleName) { }
}

/// <summary>
/// The five roles the frontend already has navigation components for.
/// Role names are seeded into AspNetRoles at startup (see DataSeeder).
/// </summary>
public static class Roles
{
    public const string Admin = "Admin";
    public const string League = "League";
    public const string Club = "Club";
    public const string RefereeManager = "RefereeManager";
    public const string Staff = "Staff";

    public static readonly string[] All = [Admin, League, Club, RefereeManager, Staff];
}
