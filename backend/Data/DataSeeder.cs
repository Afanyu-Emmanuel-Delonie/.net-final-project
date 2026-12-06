using backend.Entities;
using Microsoft.AspNetCore.Identity;

namespace backend.Data;

/// <summary>
/// Seeds the five fixed roles and, if no users exist yet, one bootstrap Admin
/// account - otherwise nobody could ever create the first user. Credentials
/// come from configuration (Seed:AdminEmail / Seed:AdminPassword); change the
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
