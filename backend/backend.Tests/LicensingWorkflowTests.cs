using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.IdentityModel.Tokens.Jwt;
using System.Buffers.Binary;
using System.Security.Cryptography;
using System.Text;
using backend.Data;
using backend.Entities;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Logging;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;
using Xunit;

namespace backend.Tests;

public sealed class LicensingWorkflowTests : IClassFixture<LicensingApiFactory>
{
    private readonly LicensingApiFactory _factory;
    public LicensingWorkflowTests(LicensingApiFactory factory) => _factory = factory;

    [Fact]
    public async Task ClubCanSubmitThenAdminApprovesAndDuplicateIsRejected()
    {
        using var client = _factory.CreateClient();
        var clubId = await _factory.EnsureClubAsync("workflow-club");
        await _factory.CreateTokenAsync(Roles.Club, "workflow-club");
        await _factory.AssignClubAsync("workflow-club", clubId);
        var clubToken = await _factory.CreateTokenAsync(Roles.Club, "workflow-club");
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", clubToken);

        var submit = await client.PostAsJsonAsync("/api/licenses", new { season = "2030/2031", hasGroundCert = true, hasFinancials = true, hasInsurance = true, hasInspection = true });
        Assert.Equal(HttpStatusCode.Created, submit.StatusCode);
        var body = await submit.Content.ReadFromJsonAsync<LicenseBody>();
        Assert.NotNull(body);

        var duplicate = await client.PostAsJsonAsync("/api/licenses", new { season = "2030/2031", hasGroundCert = true, hasFinancials = true, hasInsurance = true, hasInspection = true });
        Assert.Equal(HttpStatusCode.Conflict, duplicate.StatusCode);

        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", await _factory.CreateTokenAsync(Roles.Admin, "workflow-admin"));
        var decision = await client.PatchAsJsonAsync($"/api/licenses/{body!.Id}/decision", new { status = "Licensed", fineRwf = (int?)null, rejectionReason = (string?)null });
        Assert.Equal(HttpStatusCode.OK, decision.StatusCode);
        Assert.Equal(1, await _factory.CountAuditRowsAsync(body.Id));
    }

    [Fact]
    public async Task AuthenticatedLeagueUserCannotMakeAdminLicenseDecision()
    {
        using var client = _factory.CreateClient();
        var clubId = await _factory.EnsureClubAsync("authorization-club");
        var licenseId = await _factory.CreateLicenseAsync(clubId, "2040/2041");
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", await _factory.CreateTokenAsync(Roles.League, "authorization-league"));
        var response = await client.PatchAsJsonAsync($"/api/licenses/{licenseId}/decision", new { status = "Licensed", fineRwf = (int?)null, rejectionReason = (string?)null });
        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task TotpIsRequiredBeforeLoginIssuesUsableTokens()
    {
        const string email = "mfa@test.local";
        const string password = "ChangeMe123!";
        var secret = await _factory.CreateTotpUserAsync(email, password);
        using var client = _factory.CreateClient();

        var start = await client.PostAsJsonAsync("/api/auth/login", new { email, password });
        Assert.Equal(HttpStatusCode.OK, start.StatusCode);
        var challenge = await start.Content.ReadFromJsonAsync<System.Text.Json.JsonElement>();
        Assert.True(challenge.GetProperty("mfaRequired").GetBoolean());
        Assert.False(challenge.TryGetProperty("accessToken", out _));
        var challengeToken = challenge.GetProperty("challengeToken").GetString()!;

        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", challengeToken);
        Assert.Equal(HttpStatusCode.Unauthorized, (await client.GetAsync("/api/auth/me")).StatusCode);
        client.DefaultRequestHeaders.Authorization = null;

        var verify = await client.PostAsJsonAsync("/api/auth/mfa/verify", new { challengeToken, code = CurrentTotp(secret) });
        Assert.True(verify.StatusCode == HttpStatusCode.OK, $"MFA verify failed: {(int)verify.StatusCode} {await verify.Content.ReadAsStringAsync()}");
        var tokens = await verify.Content.ReadFromJsonAsync<System.Text.Json.JsonElement>();
        var accessToken = tokens.GetProperty("accessToken").GetString()!;
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);
        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/api/auth/me")).StatusCode);

        client.DefaultRequestHeaders.Authorization = null;
        var replay = await client.PostAsJsonAsync("/api/auth/mfa/verify", new { challengeToken, code = CurrentTotp(secret) });
        Assert.Equal(HttpStatusCode.Unauthorized, replay.StatusCode);
    }

    private static string CurrentTotp(string base32Secret)
    {
        const string alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
        var bytes = new List<byte>(); var buffer = 0; var bits = 0;
        foreach (var c in base32Secret)
        {
            buffer = (buffer << 5) | alphabet.IndexOf(c); bits += 5;
            if (bits >= 8) { bytes.Add((byte)(buffer >> (bits - 8))); bits -= 8; }
        }
        Span<byte> counter = stackalloc byte[8];
        BinaryPrimitives.WriteInt64BigEndian(counter, DateTimeOffset.UtcNow.ToUnixTimeSeconds() / 30);
        var hash = HMACSHA1.HashData(bytes.ToArray(), counter); var offset = hash[^1] & 0x0f;
        var value = ((hash[offset] & 0x7f) << 24) | (hash[offset + 1] << 16) | (hash[offset + 2] << 8) | hash[offset + 3];
        return (value % 1_000_000).ToString("D6", System.Globalization.CultureInfo.InvariantCulture);
    }

    private sealed record LicenseBody(Guid Id);
}

public sealed class LicensingApiFactory : WebApplicationFactory<Program>
{
    private static readonly string DatabaseName = "FFMS-tests-" + Guid.NewGuid();

    static LicensingApiFactory()
    {
        // Program validates the signing key before the test host applies its in-memory config.
        Environment.SetEnvironmentVariable("Jwt__Issuer", "ffms-api");
        Environment.SetEnvironmentVariable("Jwt__Audience", "ffms-clients");
        Environment.SetEnvironmentVariable("Jwt__SigningKey", "test-signing-key-at-least-32-characters-long");
        Environment.SetEnvironmentVariable("Seed__AdminEmail", "admin@test.local");
        Environment.SetEnvironmentVariable("Seed__AdminPassword", "ChangeMe123!");
        Environment.SetEnvironmentVariable("Totp__EncryptionKey", "MTIzNDU2Nzg5MDEyMzQ1Njc4OTAxMjM0NTY3ODkwMTI=");
    }
    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.ConfigureAppConfiguration((_, config) => config.AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["ConnectionStrings:Default"] = "Server=(localdb)\\MSSQLLocalDB;Database=unused",
            ["Jwt:Issuer"] = "ffms-api", ["Jwt:Audience"] = "ffms-clients",
            ["Jwt:SigningKey"] = "test-signing-key-at-least-32-characters-long",
            ["Totp:EncryptionKey"] = "MTIzNDU2Nzg5MDEyMzQ1Njc4OTAxMjM0NTY3ODkwMTI=",
            ["Seed:AdminEmail"] = "admin@test.local", ["Seed:AdminPassword"] = "ChangeMe123!",
            ["Smtp:Enabled"] = "false",
        }));
        builder.ConfigureTestServices(services =>
        {
            services.RemoveAll<DbContextOptions<ApplicationDbContext>>();
            services.RemoveAll<IDbContextOptionsConfiguration<ApplicationDbContext>>();
            services.RemoveAll<ApplicationDbContext>();
            services.AddDbContext<ApplicationDbContext>(o => o.UseInMemoryDatabase(DatabaseName)
                .ConfigureWarnings(w => w.Ignore(Microsoft.EntityFrameworkCore.Diagnostics.InMemoryEventId.TransactionIgnoredWarning)));
        });
    }

    public async Task<string> CreateTokenAsync(string role, string unique)
    {
        using var scope = Services.CreateScope();
        var users = scope.ServiceProvider.GetRequiredService<UserManager<AppUser>>();
        var tokens = scope.ServiceProvider.GetRequiredService<backend.Services.Auth.ITokenService>();
        var email = $"{unique}@test.local";
        var user = await users.FindByEmailAsync(email);
        if (user is null)
        {
            user = new AppUser { UserName = email, Email = email, EmailConfirmed = true, DisplayName = unique, TotpEnabled = true };
            (await users.CreateAsync(user, "ChangeMe123!")).ThrowIfFailed();
            (await users.AddToRoleAsync(user, role)).ThrowIfFailed();
        }
        return tokens.GenerateAccessToken(user, [role]).Token;
    }

    public async Task<string> CreateTotpUserAsync(string email, string password)
    {
        using var scope = Services.CreateScope();
        var users = scope.ServiceProvider.GetRequiredService<UserManager<AppUser>>();
        var totp = scope.ServiceProvider.GetRequiredService<backend.Services.Auth.ITotpService>();
        var user = await users.FindByEmailAsync(email);
        if (user is null)
        {
            var secret = totp.GenerateSecret();
            user = new AppUser { UserName = email, Email = email, EmailConfirmed = true, DisplayName = "MFA Test", TotpEnabled = true, TotpSecretEncrypted = totp.ProtectSecret(secret) };
            (await users.CreateAsync(user, password)).ThrowIfFailed();
            (await users.AddToRoleAsync(user, Roles.Staff)).ThrowIfFailed();
            return secret;
        }
        return totp.UnprotectSecret(user.TotpSecretEncrypted!);
    }

    public async Task<Guid> EnsureClubAsync(string unique)
    {
        using var scope = Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var club = await db.Clubs.FirstOrDefaultAsync(c => c.Name == unique);
        if (club is null)
        {
            club = new Club { Code = "TST" + Guid.NewGuid().ToString("N")[..3].ToUpperInvariant(), Name = unique, City = "Kigali", Stadium = "Test Ground", Founded = 2000 };
            db.Clubs.Add(club); await db.SaveChangesAsync();
        }
        return club.Id;
    }

    public async Task AssignClubAsync(string userKey, Guid clubId)
    {
        using var scope = Services.CreateScope(); var users = scope.ServiceProvider.GetRequiredService<UserManager<AppUser>>();
        var user = await users.FindByEmailAsync($"{userKey}@test.local"); if (user is not null) { user.ClubId = clubId; await users.UpdateAsync(user); }
    }

    public async Task<Guid> CreateLicenseAsync(Guid clubId, string season)
    {
        using var scope = Services.CreateScope(); var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var row = new ClubLicense { ClubId = clubId, Season = season }; db.ClubLicenses.Add(row); await db.SaveChangesAsync(); return row.Id;
    }

    public async Task<int> CountAuditRowsAsync(Guid licenseId)
    { using var scope = Services.CreateScope(); return await scope.ServiceProvider.GetRequiredService<ApplicationDbContext>().AuditLogs.CountAsync(a => a.EntityId == licenseId); }
}

internal static class IdentityResultTestExtensions
{
    public static void ThrowIfFailed(this IdentityResult result)
    { if (!result.Succeeded) throw new InvalidOperationException(string.Join("; ", result.Errors.Select(e => e.Description))); }
}
