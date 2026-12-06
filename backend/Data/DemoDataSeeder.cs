using backend.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace backend.Data;

/// <summary>
/// One-time demo dataset so every table has something to show in Swagger/the frontend
/// while real club/admin workflows aren't wired up yet. Gated on "no clubs yet" so it
/// only ever runs once per database - delete the Clubs table's rows (or the whole DB)
/// to re-seed from scratch.
/// </summary>
public static class DemoDataSeeder
{
    private const string DefaultPassword = "ChangeMe123!";

    public static async Task SeedAsync(IServiceProvider services)
    {
        var db = services.GetRequiredService<ApplicationDbContext>();
        if (await db.Clubs.AnyAsync())
        {
            return;
        }

        var userManager = services.GetRequiredService<UserManager<AppUser>>();
        var config = services.GetRequiredService<IConfiguration>();
        var adminEmail = config["Seed:AdminEmail"] ?? "admin@ffms.local";
        var admin = await userManager.FindByEmailAsync(adminEmail);
        var adminId = admin?.Id ?? Guid.Empty;

        DateTime Utc(int y, int m, int d, int h = 0, int mi = 0) => new(y, m, d, h, mi, 0, DateTimeKind.Utc);

        // ---- Clubs ----------------------------------------------------------
        var clubSeeds = new (string Code, string Name, string City, string Stadium, int Founded)[]
        {
            ("MAR", "Marines FC",      "Rubavu",  "Rubavu Stadium",        1992),
            ("APR", "APR FC",          "Kigali",  "Kigali Pelé Stadium",   1986),
            ("RAY", "Rayon Sports",    "Kigali",  "Kigali Pelé Stadium",   1968),
            ("POL", "Police FC",       "Kigali",  "Kigali Stadium",        1977),
            ("KIY", "Kiyovu SC",       "Kigali",  "Kigali Stadium",        1951),
            ("MUK", "Mukura VS",       "Huye",    "Huye Stadium",          1986),
            ("ETI", "Etincelles FC",   "Musanze", "Umuganda Stadium",      1976),
            ("GIC", "Gicumbi FC",      "Gicumbi", "Gicumbi Stadium",       2014),
            ("BUG", "Bugesera FC",     "Bugesera","Bugesera Stadium",      2010),
            ("ASK", "AS Kigali",       "Kigali",  "Kigali Stadium",        2009),
        };
        var clubs = clubSeeds.Select(c => new Club
        {
            Code = c.Code,
            Name = c.Name,
            City = c.City,
            Stadium = c.Stadium,
            Founded = c.Founded,
        }).ToList();
        await db.Clubs.AddRangeAsync(clubs);
        var club = clubs.ToDictionary(c => c.Code);

        // ---- Season + registration windows -----------------------------------
        var season = new Season
        {
            Name = "2026/2027",
            StartDate = new DateOnly(2026, 8, 1),
            EndDate = new DateOnly(2027, 5, 31),
            IsActive = true,
        };
        await db.Seasons.AddAsync(season);

        var closedWindow = new RegistrationWindow
        {
            Name = "First transfer window 2026/2027",
            OpensAt = Utc(2026, 6, 1),
            ClosesAt = Utc(2026, 8, 15),
        };
        var openWindow = new RegistrationWindow
        {
            Name = "Mid-season window 2026/2027",
            OpensAt = Utc(2026, 12, 1),
            ClosesAt = Utc(2026, 12, 31),
        };
        await db.RegistrationWindows.AddRangeAsync(closedWindow, openWindow);

        // ---- Players ----------------------------------------------------------
        var playerSeeds = new (string First, string Last, string ClubCode, PlayerPosition Pos, int Year, int Month, int Day, string Nat, bool Foreign, string NatId, PlayerStatus Status)[]
        {
            ("Didier",  "Ouedraogo",     "MAR", PlayerPosition.Forward,    1997, 3, 14, "Burkina Faso", true,  "BF-PP-00123", PlayerStatus.Active),
            ("Jonas",   "Nshimiyimana",  "MAR", PlayerPosition.Midfielder, 1999, 7, 2,  "Rwanda",       false, "RW-ID-0001",  PlayerStatus.Active),
            ("Alain",   "Munyemana",     "MAR", PlayerPosition.Defender,   2000, 11, 9, "Rwanda",       false, "RW-ID-0002",  PlayerStatus.Active),

            ("Eric",    "Mugisha",       "APR", PlayerPosition.Forward,    1998, 5, 21, "Rwanda",       false, "RW-ID-0003",  PlayerStatus.Active),
            ("Yves",    "Habyarimana",   "APR", PlayerPosition.Goalkeeper, 1996, 1, 30, "Rwanda",       false, "RW-ID-0004",  PlayerStatus.Active),
            ("Olivier", "Ndayisenga",    "APR", PlayerPosition.Midfielder, 2001, 9, 17, "Rwanda",       false, "RW-ID-0005",  PlayerStatus.Active),

            ("Samuel",  "Niyonzima",     "RAY", PlayerPosition.Forward,    1997, 2, 11, "Rwanda",       false, "RW-ID-0006",  PlayerStatus.Active),
            ("Fiacre",  "Ntwali",        "RAY", PlayerPosition.Defender,   1995, 6, 4,  "Rwanda",       false, "RW-ID-0007",  PlayerStatus.Active),
            ("Emmanuel","Byiringiro",    "RAY", PlayerPosition.Midfielder, 2000, 10, 25,"Rwanda",       false, "RW-ID-0008",  PlayerStatus.Active),

            ("Claude",  "Bizimana",      "POL", PlayerPosition.Forward,    1998, 8, 8,  "Rwanda",       false, "RW-ID-0009",  PlayerStatus.Active),
            ("Eric",    "Twagirayezu",   "POL", PlayerPosition.Midfielder, 1999, 4, 19, "Rwanda",       false, "RW-ID-0010",  PlayerStatus.Active),
            ("Vincent", "Hakizimana",    "POL", PlayerPosition.Defender,   1997, 12, 3, "Rwanda",       false, "RW-ID-0011",  PlayerStatus.Injured),

            ("Gilbert", "Rugamba",       "KIY", PlayerPosition.Midfielder, 1998, 3, 27, "Rwanda",       false, "RW-ID-0012",  PlayerStatus.Active),
            ("Aimé",    "Niyokwizera",   "KIY", PlayerPosition.Defender,   2000, 7, 15, "Rwanda",       false, "RW-ID-0013",  PlayerStatus.Active),

            ("Patrick", "Habimana",      "MUK", PlayerPosition.Defender,   1996, 9, 5,  "Rwanda",       false, "RW-ID-0014",  PlayerStatus.Suspended),
            ("Bertin",  "Uwimana",       "MUK", PlayerPosition.Forward,    1999, 1, 22, "Rwanda",       false, "RW-ID-0015",  PlayerStatus.Active),

            ("Diogène", "Nzeyimana",     "ETI", PlayerPosition.Midfielder, 1997, 11, 12,"Rwanda",       false, "RW-ID-0016",  PlayerStatus.Active),
            ("Thierry", "Mbonigaba",     "ETI", PlayerPosition.Goalkeeper, 1995, 5, 30, "Rwanda",       false, "RW-ID-0017",  PlayerStatus.Active),

            ("Fabrice", "Iradukunda",    "GIC", PlayerPosition.Defender,   2000, 2, 18, "Rwanda",       false, "RW-ID-0018",  PlayerStatus.Active),
            ("Moise",   "Kabongo",       "GIC", PlayerPosition.Forward,    1998, 6, 6,  "DR Congo",     true,  "CD-PP-00456", PlayerStatus.Active),

            ("Eric",    "Nshuti",        "BUG", PlayerPosition.Midfielder, 1999, 10, 9, "Rwanda",       false, "RW-ID-0019",  PlayerStatus.Active),
            ("Jean Paul","Ntakirutimana","BUG", PlayerPosition.Defender,   1997, 4, 2,  "Rwanda",       false, "RW-ID-0020",  PlayerStatus.Active),

            ("Yvan",    "Mutabazi",      "ASK", PlayerPosition.Forward,    2001, 8, 14, "Rwanda",       false, "RW-ID-0021",  PlayerStatus.Active),
            ("Robert",  "Sibomana",      "ASK", PlayerPosition.Goalkeeper, 1998, 12, 28,"Rwanda",       false, "RW-ID-0022",  PlayerStatus.Active),
        };

        var pendingPlayerNames = new HashSet<string> { "Yvan Mutabazi", "Robert Sibomana" };
        var rejectedPlayerNames = new HashSet<string> { "Fabrice Iradukunda" };

        var players = new List<Player>();
        var playerByName = new Dictionary<string, Player>();
        var licenseCounter = 4000;
        foreach (var p in playerSeeds)
        {
            var fullName = $"{p.First} {p.Last}";
            var isPending = pendingPlayerNames.Contains(fullName);
            var isRejected = rejectedPlayerNames.Contains(fullName);
            var entity = new Player
            {
                FirstName = p.First,
                LastName = p.Last,
                DateOfBirth = new DateOnly(p.Year, p.Month, p.Day),
                Nationality = p.Nat,
                NationalIdOrPassport = p.NatId,
                Position = p.Pos,
                IsForeign = p.Foreign,
                Status = p.Status,
                ClubId = club[p.ClubCode].Id,
                LicenseNumber = isPending || isRejected ? null : $"FFMS-2026-{licenseCounter++}",
            };
            players.Add(entity);
            playerByName[fullName] = entity;
        }
        await db.Players.AddRangeAsync(players);

        // ---- Player registrations (+ a couple of documents) --------------------
        var registrations = new List<PlayerRegistration>();
        var registrationByName = new Dictionary<string, PlayerRegistration>();
        foreach (var p in playerSeeds)
        {
            var fullName = $"{p.First} {p.Last}";
            var player = playerByName[fullName];
            var isPending = pendingPlayerNames.Contains(fullName);
            var isRejected = rejectedPlayerNames.Contains(fullName);

            var reg = new PlayerRegistration
            {
                PlayerId = player.Id,
                ClubId = player.ClubId!.Value,
                RegistrationWindowId = isPending ? openWindow.Id : closedWindow.Id,
                RegistrationType = RegistrationType.New,
                ContractStartDate = new DateOnly(2026, 7, 1),
                ContractEndDate = new DateOnly(2028, 6, 30),
                ForeignFeeRwf = p.Foreign ? 500_000 : null,
                FeePaidAt = p.Foreign && !isPending && !isRejected ? Utc(2026, 7, 10) : null,
                Status = isPending ? PlayerRegistrationStatus.Pending
                    : isRejected ? PlayerRegistrationStatus.Rejected
                    : PlayerRegistrationStatus.Approved,
                SubmittedAt = Utc(2026, 7, 5),
                SubmittedBy = adminId,
                ReviewedAt = isPending ? null : Utc(2026, 7, 12),
                ReviewedBy = isPending ? null : adminId,
                Remarks = isRejected ? "Medical report missing" : null,
            };
            registrations.Add(reg);
            registrationByName[fullName] = reg;
        }
        await db.PlayerRegistrations.AddRangeAsync(registrations);

        var documents = new List<PlayerDocument>
        {
            new()
            {
                PlayerRegistrationId = registrationByName["Didier Ouedraogo"].Id,
                Type = PlayerDocumentType.Contract,
                StoredPath = "seed/contracts/didier-ouedraogo-contract.pdf",
                ContentType = "application/pdf",
                SizeBytes = 245_000,
            },
            new()
            {
                PlayerRegistrationId = registrationByName["Didier Ouedraogo"].Id,
                Type = PlayerDocumentType.MedicalReport,
                StoredPath = "seed/medical/didier-ouedraogo-medical.pdf",
                ContentType = "application/pdf",
                SizeBytes = 180_000,
            },
            new()
            {
                PlayerRegistrationId = registrationByName["Eric Mugisha"].Id,
                Type = PlayerDocumentType.Contract,
                StoredPath = "seed/contracts/eric-mugisha-contract.pdf",
                ContentType = "application/pdf",
                SizeBytes = 210_000,
            },
        };
        await db.PlayerDocuments.AddRangeAsync(documents);

        // ---- Transfers ----------------------------------------------------------
        var transferPending = new Transfer
        {
            PlayerId = playerByName["Patrick Habimana"].Id,
            FromClubId = club["MUK"].Id,
            ToClubId = club["RAY"].Id,
            RegistrationWindowId = openWindow.Id,
            ContractStartDate = new DateOnly(2027, 1, 1),
            ContractEndDate = new DateOnly(2028, 12, 31),
            TransferFeeRwf = 2_000_000,
            Status = TransferStatus.Pending,
            SubmittedAt = Utc(2026, 12, 3),
            SubmittedBy = adminId,
        };
        var transferApproved = new Transfer
        {
            PlayerId = playerByName["Claude Bizimana"].Id,
            FromClubId = club["POL"].Id,
            ToClubId = club["APR"].Id,
            RegistrationWindowId = closedWindow.Id,
            ContractStartDate = new DateOnly(2026, 8, 1),
            ContractEndDate = new DateOnly(2028, 7, 31),
            TransferFeeRwf = 3_500_000,
            Status = TransferStatus.Approved,
            SubmittedAt = Utc(2026, 7, 20),
            SubmittedBy = adminId,
            ReviewedAt = Utc(2026, 7, 25),
            ReviewedBy = adminId,
        };
        var transferRejected = new Transfer
        {
            PlayerId = playerByName["Gilbert Rugamba"].Id,
            FromClubId = club["KIY"].Id,
            ToClubId = club["ASK"].Id,
            RegistrationWindowId = closedWindow.Id,
            ContractStartDate = new DateOnly(2026, 8, 1),
            ContractEndDate = new DateOnly(2028, 7, 31),
            TransferFeeRwf = 1_200_000,
            Status = TransferStatus.Rejected,
            SubmittedAt = Utc(2026, 7, 22),
            SubmittedBy = adminId,
            ReviewedAt = Utc(2026, 7, 28),
            ReviewedBy = adminId,
            Remarks = "Outstanding registration fee from previous club",
        };
        await db.Transfers.AddRangeAsync(transferPending, transferApproved, transferRejected);

        // ---- Club licenses --------------------------------------------------
        var licenseSeeds = new (string Code, ClubLicenseStatus Status, int? Fine, string? Reason, bool Ground, bool Fin, bool Ins, bool Insp)[]
        {
            ("MAR", ClubLicenseStatus.Licensed,         null,    null,                                        true,  true,  true,  true),
            ("APR", ClubLicenseStatus.Licensed,         null,    null,                                        true,  true,  true,  true),
            ("RAY", ClubLicenseStatus.Licensed,         null,    null,                                        true,  true,  true,  true),
            ("POL", ClubLicenseStatus.LicensedWithFine, 150_000, null,                                        true,  true,  true,  true),
            ("KIY", ClubLicenseStatus.Licensed,         null,    null,                                        true,  true,  true,  true),
            ("MUK", ClubLicenseStatus.Licensed,         null,    null,                                        true,  true,  true,  true),
            ("ETI", ClubLicenseStatus.Pending,          null,    null,                                        true,  true,  false, false),
            ("GIC", ClubLicenseStatus.Rejected,         null,    "Stadium inspection report missing",         true,  true,  true,  false),
            ("BUG", ClubLicenseStatus.Licensed,         null,    null,                                        true,  true,  true,  true),
            ("ASK", ClubLicenseStatus.Pending,          null,    null,                                        true,  false, false, false),
        };
        var licenses = licenseSeeds.Select(l => new ClubLicense
        {
            ClubId = club[l.Code].Id,
            Season = season.Name,
            Status = l.Status,
            FineRwf = l.Fine,
            RejectionReason = l.Reason,
            HasGroundCert = l.Ground,
            HasFinancials = l.Fin,
            HasInsurance = l.Ins,
            HasInspection = l.Insp,
            SubmittedAt = Utc(2026, 6, 15),
            DecidedAt = l.Status == ClubLicenseStatus.Pending ? null : Utc(2026, 6, 25),
            DecidedBy = l.Status == ClubLicenseStatus.Pending ? null : adminId,
        }).ToList();
        await db.ClubLicenses.AddRangeAsync(licenses);
        var licenseByCode = licenseSeeds.Zip(licenses, (seed, entity) => (seed.Code, entity))
            .ToDictionary(x => x.Code, x => x.entity);

        // ---- Referees ---------------------------------------------------------
        var refereeSeeds = new (string First, string Last, string Phone, RefereeLicenseLevel Level, RefereeStatus Status)[]
        {
            ("Eric",      "Nkusi",          "+250788100001", RefereeLicenseLevel.National, RefereeStatus.Active),
            ("Marie",     "Uwase",          "+250788100002", RefereeLicenseLevel.Regional, RefereeStatus.Active),
            ("Jean",      "Bosco",          "+250788100003", RefereeLicenseLevel.National, RefereeStatus.Active),
            ("Divine",    "Ishimwe",        "+250788100004", RefereeLicenseLevel.Local,    RefereeStatus.Active),
            ("Alphonse",  "Habyarimana",    "+250788100005", RefereeLicenseLevel.Regional, RefereeStatus.Active),
            ("Claudine",  "Mukamana",       "+250788100006", RefereeLicenseLevel.Local,    RefereeStatus.Suspended),
        };
        var referees = refereeSeeds.Select(r => new Referee
        {
            FirstName = r.First,
            LastName = r.Last,
            Phone = r.Phone,
            LicenseLevel = r.Level,
            Status = r.Status,
        }).ToList();
        await db.Referees.AddRangeAsync(referees);
        var refByName = referees.ToDictionary(r => $"{r.FirstName} {r.LastName}");

        // ---- Matches, events and referee assignments ---------------------------
        var matchSeeds = new (string Home, string Away, DateTime Kickoff, MatchStatus Status, int? HomeScore, int? AwayScore, string MainRef)[]
        {
            ("RAY", "POL", Utc(2026, 11, 21, 15, 0), MatchStatus.Played,    2, 1, "Eric Nkusi"),
            ("MUK", "APR", Utc(2026, 11, 21, 15, 0), MatchStatus.Played,    2, 2, "Marie Uwase"),
            ("ETI", "MAR", Utc(2026, 11, 22, 15, 0), MatchStatus.Played,    1, 3, "Jean Bosco"),
            ("POL", "MUK", Utc(2026, 11, 28, 15, 0), MatchStatus.Played,    0, 0, "Marie Uwase"),
            ("ASK", "KIY", Utc(2026, 12, 13, 15, 0), MatchStatus.Scheduled, null, null, "Divine Ishimwe"),
            ("GIC", "BUG", Utc(2026, 12, 6, 15, 0),  MatchStatus.Postponed, null, null, "Alphonse Habyarimana"),
            ("APR", "RAY", Utc(2026, 12, 20, 15, 0), MatchStatus.Scheduled, null, null, "Eric Nkusi"),
        };

        var matches = new List<Match>();
        foreach (var m in matchSeeds)
        {
            var home = club[m.Home];
            matches.Add(new Match
            {
                SeasonId = season.Id,
                HomeClubId = home.Id,
                AwayClubId = club[m.Away].Id,
                KickoffAt = m.Kickoff,
                Venue = home.Stadium,
                Status = m.Status,
                HomeScore = m.HomeScore,
                AwayScore = m.AwayScore,
            });
        }
        await db.Matches.AddRangeAsync(matches);

        var assignments = matchSeeds.Zip(matches, (seed, entity) => new RefereeAssignment
        {
            MatchId = entity.Id,
            RefereeId = refByName[seed.MainRef].Id,
            Role = MatchOfficialRole.Main,
            AssignedBy = adminId,
        }).ToList();
        await db.RefereeAssignments.AddRangeAsync(assignments);

        var rayPolMatch = matches[0];
        var mukAprMatch = matches[1];
        var etiMarMatch = matches[2];
        var polMukMatch = matches[3];

        var events = new List<MatchEvent>
        {
            new() { MatchId = rayPolMatch.Id, PlayerId = playerByName["Samuel Niyonzima"].Id, ClubId = club["RAY"].Id, Type = MatchEventType.Goal, Minute = 23 },
            new() { MatchId = rayPolMatch.Id, PlayerId = playerByName["Samuel Niyonzima"].Id, ClubId = club["RAY"].Id, Type = MatchEventType.Goal, Minute = 67 },
            new() { MatchId = rayPolMatch.Id, PlayerId = playerByName["Claude Bizimana"].Id, ClubId = club["POL"].Id, Type = MatchEventType.Goal, Minute = 54 },
            new() { MatchId = rayPolMatch.Id, PlayerId = playerByName["Eric Twagirayezu"].Id, ClubId = club["POL"].Id, Type = MatchEventType.YellowCard, Minute = 71 },

            new() { MatchId = mukAprMatch.Id, PlayerId = playerByName["Bertin Uwimana"].Id, ClubId = club["MUK"].Id, Type = MatchEventType.Goal, Minute = 12 },
            new() { MatchId = mukAprMatch.Id, PlayerId = playerByName["Bertin Uwimana"].Id, ClubId = club["MUK"].Id, Type = MatchEventType.Goal, Minute = 58 },
            new() { MatchId = mukAprMatch.Id, PlayerId = playerByName["Eric Mugisha"].Id, ClubId = club["APR"].Id, Type = MatchEventType.Goal, Minute = 34 },
            new() { MatchId = mukAprMatch.Id, PlayerId = playerByName["Eric Mugisha"].Id, ClubId = club["APR"].Id, Type = MatchEventType.Goal, Minute = 77 },
            new() { MatchId = mukAprMatch.Id, PlayerId = playerByName["Patrick Habimana"].Id, ClubId = club["MUK"].Id, Type = MatchEventType.YellowCard, Minute = 45 },
            new() { MatchId = mukAprMatch.Id, PlayerId = playerByName["Patrick Habimana"].Id, ClubId = club["MUK"].Id, Type = MatchEventType.RedCard, Minute = 80 },

            new() { MatchId = etiMarMatch.Id, PlayerId = playerByName["Didier Ouedraogo"].Id, ClubId = club["MAR"].Id, Type = MatchEventType.Goal, Minute = 9 },
            new() { MatchId = etiMarMatch.Id, PlayerId = playerByName["Didier Ouedraogo"].Id, ClubId = club["MAR"].Id, Type = MatchEventType.Goal, Minute = 61 },
            new() { MatchId = etiMarMatch.Id, PlayerId = playerByName["Jonas Nshimiyimana"].Id, ClubId = club["MAR"].Id, Type = MatchEventType.Goal, Minute = 88 },
            new() { MatchId = etiMarMatch.Id, PlayerId = playerByName["Diogène Nzeyimana"].Id, ClubId = club["ETI"].Id, Type = MatchEventType.Goal, Minute = 40 },
            new() { MatchId = etiMarMatch.Id, PlayerId = playerByName["Jonas Nshimiyimana"].Id, ClubId = club["MAR"].Id, Type = MatchEventType.YellowCard, Minute = 52 },

            new() { MatchId = polMukMatch.Id, PlayerId = playerByName["Eric Twagirayezu"].Id, ClubId = club["POL"].Id, Type = MatchEventType.YellowCard, Minute = 60 },
        };
        await db.MatchEvents.AddRangeAsync(events);

        // ---- Audit log --------------------------------------------------------
        var auditLogs = new List<AuditLog>
        {
            new()
            {
                EntityType = "ClubLicense",
                EntityId = licenseByCode["GIC"].Id,
                Action = "Rejected",
                PerformedBy = adminId,
                Details = """{"status":"Rejected","reason":"Stadium inspection report missing"}""",
            },
            new()
            {
                EntityType = "ClubLicense",
                EntityId = licenseByCode["POL"].Id,
                Action = "LicensedWithFine",
                PerformedBy = adminId,
                Details = """{"fineRwf":150000}""",
            },
            new()
            {
                EntityType = "PlayerRegistration",
                EntityId = registrationByName["Fabrice Iradukunda"].Id,
                Action = "Rejected",
                PerformedBy = adminId,
                Details = """{"reason":"Medical report missing"}""",
            },
            new()
            {
                EntityType = "Transfer",
                EntityId = transferApproved.Id,
                Action = "Approved",
                PerformedBy = adminId,
                Details = """{"transferFeeRwf":3500000}""",
            },
        };
        await db.AuditLogs.AddRangeAsync(auditLogs);

        await db.SaveChangesAsync();

        // ---- A handful more logins, one per non-Admin role --------------------
        var extraUsers = new (string Email, string DisplayName, string Role, Guid? ClubId)[]
        {
            ("alice.uwase@ffms.local",   "Alice Uwase",         Roles.League,         null),
            ("rayon.admin@ffms.local",   "Rayon Sports Admin",  Roles.Club,            club["RAY"].Id),
            ("solange.mukamurenzi@ffms.local", "Solange Mukamurenzi", Roles.RefereeManager, null),
            ("staff.ops@ffms.local",     "Staff Operations",    Roles.Staff,           null),
        };
        foreach (var u in extraUsers)
        {
            if (await userManager.FindByEmailAsync(u.Email) is not null)
            {
                continue;
            }
            var user = new AppUser
            {
                Email = u.Email,
                UserName = u.Email,
                DisplayName = u.DisplayName,
                EmailConfirmed = true,
                MustChangePassword = true,
                ClubId = u.ClubId,
            };
            var result = await userManager.CreateAsync(user, DefaultPassword);
            if (result.Succeeded)
            {
                await userManager.AddToRoleAsync(user, u.Role);
            }
        }
    }
}
