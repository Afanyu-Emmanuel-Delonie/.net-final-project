using backend.Entities;
using Microsoft.AspNetCore.Identity;

namespace backend.Data;

/// <summary>
/// Seeds the five fixed roles, the default league rule thresholds, and - if no users exist
/// yet - one bootstrap Admin account, otherwise nobody could ever create the first user.
/// Credentials come from configuration (Seed:AdminEmail / Seed:AdminPassword); change the
/// password immediately after the first login once a real mailbox exists.
/// </summary>
public static class DataSeeder
{
    public static async Task SeedAsync(IServiceProvider services)
    {
        var roleManager = services.GetRequiredService<RoleManager<AppRole>>();
        foreach (var roleName in Roles.All)
        {
            if (!await roleManager.RoleExistsAsync(roleName))
            {
                await roleManager.CreateAsync(new AppRole(roleName));
            }
        }

        var db = services.GetRequiredService<ApplicationDbContext>();
        if (!db.LeagueRules.Any())
        {
            db.LeagueRules.AddRange(
                new LeagueRule { Label = "Foreign players on the pitch", HelpText = "Maximum number of foreign-registered players a club may field at once.", Value = 8 },
                new LeagueRule { Label = "Minimum under-21 players per match", HelpText = "Every matchday squad must include at least this many under-21 players.", Value = 3 },
                new LeagueRule { Label = "Maximum loans per club", HelpText = "A club may have at most this many players out on loan at once.", Value = 6 },
                new LeagueRule { Label = "Maximum loans from the same club", HelpText = "At most this many of those loans may come from a single club.", Value = 3 },
                new LeagueRule { Label = "Maximum loan duration (months)", HelpText = "A loan may not run longer than this many months.", Value = 12 },
                new LeagueRule { Label = "Foreign-player registration fee (RWF)", HelpText = "Charged once when a foreign player is registered.", Value = 150000 });
            await db.SaveChangesAsync();
        }

        var userManager = services.GetRequiredService<UserManager<AppUser>>();
        if (userManager.Users.Any())
        {
            return;
        }

        var config = services.GetRequiredService<IConfiguration>();
        var adminEmail = config["Seed:AdminEmail"] ?? "admin@ffms.local";
        var adminPassword = config["Seed:AdminPassword"] ?? "ChangeMe123!";

        var admin = new AppUser
        {
            Email = adminEmail,
            UserName = adminEmail,
            DisplayName = "System Administrator",
            EmailConfirmed = true,
            MustChangePassword = true,
        };

        var result = await userManager.CreateAsync(admin, adminPassword);
        if (result.Succeeded)
        {
            await userManager.AddToRoleAsync(admin, Roles.Admin);
        }
    }
}
