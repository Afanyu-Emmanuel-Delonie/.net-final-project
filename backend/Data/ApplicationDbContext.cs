using backend.Entities;
using backend.Services.Auth;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace backend.Data;

public class ApplicationDbContext : IdentityDbContext<AppUser, AppRole, Guid>
{
    private readonly ICurrentUserService _currentUser;

    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options, ICurrentUserService currentUser) : base(options)
    {
        _currentUser = currentUser;
    }

    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
    public DbSet<OtpCode> OtpCodes => Set<OtpCode>();
    public DbSet<OutboxMessage> OutboxMessages => Set<OutboxMessage>();
    public DbSet<Club> Clubs => Set<Club>();
    public DbSet<ClubLicense> ClubLicenses => Set<ClubLicense>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();
    public DbSet<RegistrationWindow> RegistrationWindows => Set<RegistrationWindow>();
    public DbSet<Player> Players => Set<Player>();
    public DbSet<PlayerRegistration> PlayerRegistrations => Set<PlayerRegistration>();
    public DbSet<PlayerDocument> PlayerDocuments => Set<PlayerDocument>();
    public DbSet<Transfer> Transfers => Set<Transfer>();
    public DbSet<Season> Seasons => Set<Season>();
    public DbSet<Match> Matches => Set<Match>();
    public DbSet<MatchEvent> MatchEvents => Set<MatchEvent>();
    public DbSet<Referee> Referees => Set<Referee>();
    public DbSet<RefereeAssignment> RefereeAssignments => Set<RefereeAssignment>();
    public DbSet<LeagueRule> LeagueRules => Set<LeagueRule>();
    public DbSet<AccessRequest> AccessRequests => Set<AccessRequest>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        builder.Entity<AppUser>(b =>
        {
            b.Property(u => u.DisplayName).HasMaxLength(200).IsRequired();
            b.HasIndex(u => u.ClubId);
            b.HasIndex(u => u.RefereeId);
        });

        builder.Entity<RefreshToken>(b =>
        {
            b.HasIndex(r => r.TokenHash).IsUnique();
            b.HasOne(r => r.User)
                .WithMany()
                .HasForeignKey(r => r.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<OtpCode>(b =>
        {
            b.HasOne(o => o.User)
                .WithMany()
                .HasForeignKey(o => o.UserId)
                .OnDelete(DeleteBehavior.Cascade);
            b.HasIndex(o => new { o.UserId, o.Purpose });
        });

        builder.Entity<OutboxMessage>(b =>
        {
            b.HasIndex(o => new { o.Status, o.CreatedAt });
            b.Property(o => o.TemplateKey).HasMaxLength(100);
        });

        builder.Entity<Club>(b =>
        {
            b.HasIndex(c => c.Code).IsUnique();
            b.Property(c => c.Code).HasMaxLength(10);
            b.Property(c => c.Name).HasMaxLength(200).IsRequired();
        });

        builder.Entity<ClubLicense>(b =>
        {
            b.HasOne(l => l.Club)
                .WithMany()
                .HasForeignKey(l => l.ClubId)
                .OnDelete(DeleteBehavior.Cascade);
            b.HasIndex(l => new { l.ClubId, l.Season }).IsUnique();

            // Resource scoping (see FFMS blueprint §03): a Club-role token can only ever
            // reach its own club's license rows. Enforced once, here - not re-checked by
            // hand in every controller action.
            b.HasQueryFilter(l => _currentUser.Role != Entities.Roles.Club || l.ClubId == _currentUser.ClubId);
        });

        builder.Entity<AccessRequest>(b =>
        {
            b.Property(r => r.FullName).HasMaxLength(200).IsRequired();
            b.Property(r => r.Email).HasMaxLength(256).IsRequired();
            b.Property(r => r.RequestedRole).HasMaxLength(50).IsRequired();
            b.HasOne(r => r.Club)
                .WithMany()
                .HasForeignKey(r => r.ClubId)
                .OnDelete(DeleteBehavior.Restrict);
            b.HasIndex(r => r.Email);
        });

        builder.Entity<AuditLog>(b =>
        {
            b.HasIndex(a => new { a.EntityType, a.EntityId });
            b.Property(a => a.EntityType).HasMaxLength(100);
            b.Property(a => a.Action).HasMaxLength(100);
        });

        builder.Entity<RegistrationWindow>(b =>
        {
            b.Property(w => w.Name).HasMaxLength(200).IsRequired();
        });

        builder.Entity<Player>(b =>
        {
            b.Property(p => p.FirstName).HasMaxLength(100).IsRequired();
            b.Property(p => p.LastName).HasMaxLength(100).IsRequired();
            b.Property(p => p.NationalIdOrPassport).HasMaxLength(50).IsRequired();
            b.Property(p => p.LicenseNumber).HasMaxLength(50);
            // Restrict, not Cascade: Club already cascades into ClubLicense, and SQL Server
            // rejects multiple cascade paths into the same table from one root.
            b.HasOne(p => p.Club)
                .WithMany()
                .HasForeignKey(p => p.ClubId)
                .OnDelete(DeleteBehavior.Restrict);
            b.HasIndex(p => p.ClubId);
            b.HasIndex(p => p.NationalIdOrPassport);
        });

        builder.Entity<PlayerRegistration>(b =>
        {
            b.HasOne(r => r.Player)
                .WithMany()
                .HasForeignKey(r => r.PlayerId)
                .OnDelete(DeleteBehavior.Cascade);
            b.HasOne(r => r.Club)
                .WithMany()
                .HasForeignKey(r => r.ClubId)
                .OnDelete(DeleteBehavior.Restrict);
            b.HasOne(r => r.RegistrationWindow)
                .WithMany()
                .HasForeignKey(r => r.RegistrationWindowId)
                .OnDelete(DeleteBehavior.Restrict);
            b.HasIndex(r => r.ClubId);
            b.HasIndex(r => r.PlayerId);

            // Same resource-scoping pattern as ClubLicense (see FFMS blueprint §03).
            b.HasQueryFilter(r => _currentUser.Role != Entities.Roles.Club || r.ClubId == _currentUser.ClubId);
        });

        builder.Entity<PlayerDocument>(b =>
        {
            b.HasOne(d => d.PlayerRegistration)
                .WithMany()
                .HasForeignKey(d => d.PlayerRegistrationId)
                .OnDelete(DeleteBehavior.Cascade);

            // Mirrors PlayerRegistration's filter so a direct query against this DbSet stays
            // scoped too, not just access through an already-filtered PlayerRegistration join.
            b.HasQueryFilter(d => _currentUser.Role != Entities.Roles.Club ||
                Set<PlayerRegistration>().Any(r => r.Id == d.PlayerRegistrationId && r.ClubId == _currentUser.ClubId));
        });

        builder.Entity<Transfer>(b =>
        {
            // Restrict on all three Club-rooted FKs: Player and Club already cascade elsewhere,
            // and SQL Server rejects multiple cascade paths into the same root table.
            b.HasOne(t => t.Player)
                .WithMany()
                .HasForeignKey(t => t.PlayerId)
                .OnDelete(DeleteBehavior.Restrict);
            b.HasOne(t => t.FromClub)
                .WithMany()
                .HasForeignKey(t => t.FromClubId)
                .OnDelete(DeleteBehavior.Restrict);
            b.HasOne(t => t.ToClub)
                .WithMany()
                .HasForeignKey(t => t.ToClubId)
                .OnDelete(DeleteBehavior.Restrict);
            b.HasOne(t => t.RegistrationWindow)
                .WithMany()
                .HasForeignKey(t => t.RegistrationWindowId)
                .OnDelete(DeleteBehavior.Restrict);
            b.HasIndex(t => t.FromClubId);
            b.HasIndex(t => t.ToClubId);
            b.HasIndex(t => t.PlayerId);

            // A transfer touches two clubs, unlike License/Registration's single-club filter:
            // a Club-role token can see it if it's on either side.
            b.HasQueryFilter(t => _currentUser.Role != Entities.Roles.Club ||
                t.FromClubId == _currentUser.ClubId || t.ToClubId == _currentUser.ClubId);
        });

        // Competition data (seasons, fixtures, results, scorers, discipline) is league-wide -
        // every role reads the same table, so none of these need a query filter.
        builder.Entity<Season>(b =>
        {
            b.Property(s => s.Name).HasMaxLength(50).IsRequired();
        });

        builder.Entity<Match>(b =>
        {
            b.HasOne(m => m.Season).WithMany().HasForeignKey(m => m.SeasonId).OnDelete(DeleteBehavior.Restrict);
            b.HasOne(m => m.HomeClub).WithMany().HasForeignKey(m => m.HomeClubId).OnDelete(DeleteBehavior.Restrict);
            b.HasOne(m => m.AwayClub).WithMany().HasForeignKey(m => m.AwayClubId).OnDelete(DeleteBehavior.Restrict);
            b.HasIndex(m => m.SeasonId);
            b.Property(m => m.Venue).HasMaxLength(200);
        });

        builder.Entity<MatchEvent>(b =>
        {
            b.HasOne(e => e.Match).WithMany().HasForeignKey(e => e.MatchId).OnDelete(DeleteBehavior.Cascade);
            b.HasOne(e => e.Player).WithMany().HasForeignKey(e => e.PlayerId).OnDelete(DeleteBehavior.Restrict);
            b.HasOne(e => e.Club).WithMany().HasForeignKey(e => e.ClubId).OnDelete(DeleteBehavior.Restrict);
            b.HasIndex(e => e.MatchId);
            b.HasIndex(e => e.PlayerId);
        });

        builder.Entity<Referee>(b =>
        {
            b.Property(r => r.FirstName).HasMaxLength(100).IsRequired();
            b.Property(r => r.LastName).HasMaxLength(100).IsRequired();
            b.Property(r => r.Phone).HasMaxLength(30);
        });

        builder.Entity<RefereeAssignment>(b =>
        {
            b.HasOne(a => a.Match).WithMany().HasForeignKey(a => a.MatchId).OnDelete(DeleteBehavior.Cascade);
            b.HasOne(a => a.Referee).WithMany().HasForeignKey(a => a.RefereeId).OnDelete(DeleteBehavior.Restrict);
            // One referee per role per match - e.g. only one "Main" assignment.
            b.HasIndex(a => new { a.MatchId, a.Role }).IsUnique();
            b.HasIndex(a => a.RefereeId);
        });
    }
}
