IF OBJECT_ID(N'[__EFMigrationsHistory]') IS NULL
BEGIN
    CREATE TABLE [__EFMigrationsHistory] (
        [MigrationId] nvarchar(150) NOT NULL,
        [ProductVersion] nvarchar(32) NOT NULL,
        CONSTRAINT [PK___EFMigrationsHistory] PRIMARY KEY ([MigrationId])
    );
END;
GO

BEGIN TRANSACTION;
IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205101117_InitialCreate'
)
BEGIN
    CREATE TABLE [AspNetRoles] (
        [Id] uniqueidentifier NOT NULL,
        [Name] nvarchar(256) NULL,
        [NormalizedName] nvarchar(256) NULL,
        [ConcurrencyStamp] nvarchar(max) NULL,
        CONSTRAINT [PK_AspNetRoles] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205101117_InitialCreate'
)
BEGIN
    CREATE TABLE [AspNetUsers] (
        [Id] uniqueidentifier NOT NULL,
        [DisplayName] nvarchar(200) NOT NULL,
        [ClubId] uniqueidentifier NULL,
        [RefereeId] uniqueidentifier NULL,
        [IsActive] bit NOT NULL,
        [MustChangePassword] bit NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UserName] nvarchar(256) NULL,
        [NormalizedUserName] nvarchar(256) NULL,
        [Email] nvarchar(256) NULL,
        [NormalizedEmail] nvarchar(256) NULL,
        [EmailConfirmed] bit NOT NULL,
        [PasswordHash] nvarchar(max) NULL,
        [SecurityStamp] nvarchar(max) NULL,
        [ConcurrencyStamp] nvarchar(max) NULL,
        [PhoneNumber] nvarchar(max) NULL,
        [PhoneNumberConfirmed] bit NOT NULL,
        [TwoFactorEnabled] bit NOT NULL,
        [LockoutEnd] datetimeoffset NULL,
        [LockoutEnabled] bit NOT NULL,
        [AccessFailedCount] int NOT NULL,
        CONSTRAINT [PK_AspNetUsers] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205101117_InitialCreate'
)
BEGIN
    CREATE TABLE [OutboxMessages] (
        [Id] uniqueidentifier NOT NULL,
        [TemplateKey] nvarchar(100) NOT NULL,
        [RecipientUserId] uniqueidentifier NULL,
        [RecipientEmail] nvarchar(max) NOT NULL,
        [PayloadJson] nvarchar(max) NOT NULL,
        [Status] int NOT NULL,
        [Attempts] int NOT NULL,
        [Error] nvarchar(max) NULL,
        [DeliveryStatus] int NULL,
        [CreatedAt] datetime2 NOT NULL,
        [SentAt] datetime2 NULL,
        CONSTRAINT [PK_OutboxMessages] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205101117_InitialCreate'
)
BEGIN
    CREATE TABLE [AspNetRoleClaims] (
        [Id] int NOT NULL IDENTITY,
        [RoleId] uniqueidentifier NOT NULL,
        [ClaimType] nvarchar(max) NULL,
        [ClaimValue] nvarchar(max) NULL,
        CONSTRAINT [PK_AspNetRoleClaims] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_AspNetRoleClaims_AspNetRoles_RoleId] FOREIGN KEY ([RoleId]) REFERENCES [AspNetRoles] ([Id]) ON DELETE CASCADE
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205101117_InitialCreate'
)
BEGIN
    CREATE TABLE [AspNetUserClaims] (
        [Id] int NOT NULL IDENTITY,
        [UserId] uniqueidentifier NOT NULL,
        [ClaimType] nvarchar(max) NULL,
        [ClaimValue] nvarchar(max) NULL,
        CONSTRAINT [PK_AspNetUserClaims] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_AspNetUserClaims_AspNetUsers_UserId] FOREIGN KEY ([UserId]) REFERENCES [AspNetUsers] ([Id]) ON DELETE CASCADE
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205101117_InitialCreate'
)
BEGIN
    CREATE TABLE [AspNetUserLogins] (
        [LoginProvider] nvarchar(450) NOT NULL,
        [ProviderKey] nvarchar(450) NOT NULL,
        [ProviderDisplayName] nvarchar(max) NULL,
        [UserId] uniqueidentifier NOT NULL,
        CONSTRAINT [PK_AspNetUserLogins] PRIMARY KEY ([LoginProvider], [ProviderKey]),
        CONSTRAINT [FK_AspNetUserLogins_AspNetUsers_UserId] FOREIGN KEY ([UserId]) REFERENCES [AspNetUsers] ([Id]) ON DELETE CASCADE
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205101117_InitialCreate'
)
BEGIN
    CREATE TABLE [AspNetUserRoles] (
        [UserId] uniqueidentifier NOT NULL,
        [RoleId] uniqueidentifier NOT NULL,
        CONSTRAINT [PK_AspNetUserRoles] PRIMARY KEY ([UserId], [RoleId]),
        CONSTRAINT [FK_AspNetUserRoles_AspNetRoles_RoleId] FOREIGN KEY ([RoleId]) REFERENCES [AspNetRoles] ([Id]) ON DELETE CASCADE,
        CONSTRAINT [FK_AspNetUserRoles_AspNetUsers_UserId] FOREIGN KEY ([UserId]) REFERENCES [AspNetUsers] ([Id]) ON DELETE CASCADE
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205101117_InitialCreate'
)
BEGIN
    CREATE TABLE [AspNetUserTokens] (
        [UserId] uniqueidentifier NOT NULL,
        [LoginProvider] nvarchar(450) NOT NULL,
        [Name] nvarchar(450) NOT NULL,
        [Value] nvarchar(max) NULL,
        CONSTRAINT [PK_AspNetUserTokens] PRIMARY KEY ([UserId], [LoginProvider], [Name]),
        CONSTRAINT [FK_AspNetUserTokens_AspNetUsers_UserId] FOREIGN KEY ([UserId]) REFERENCES [AspNetUsers] ([Id]) ON DELETE CASCADE
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205101117_InitialCreate'
)
BEGIN
    CREATE TABLE [OtpCodes] (
        [Id] uniqueidentifier NOT NULL,
        [UserId] uniqueidentifier NOT NULL,
        [Purpose] int NOT NULL,
        [CodeHash] nvarchar(max) NOT NULL,
        [Attempts] int NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [ExpiresAt] datetime2 NOT NULL,
        [ConsumedAt] datetime2 NULL,
        CONSTRAINT [PK_OtpCodes] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_OtpCodes_AspNetUsers_UserId] FOREIGN KEY ([UserId]) REFERENCES [AspNetUsers] ([Id]) ON DELETE CASCADE
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205101117_InitialCreate'
)
BEGIN
    CREATE TABLE [RefreshTokens] (
        [Id] uniqueidentifier NOT NULL,
        [UserId] uniqueidentifier NOT NULL,
        [TokenHash] nvarchar(450) NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [ExpiresAt] datetime2 NOT NULL,
        [RevokedAt] datetime2 NULL,
        [ReplacedByTokenId] uniqueidentifier NULL,
        [CreatedByIp] nvarchar(max) NULL,
        CONSTRAINT [PK_RefreshTokens] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_RefreshTokens_AspNetUsers_UserId] FOREIGN KEY ([UserId]) REFERENCES [AspNetUsers] ([Id]) ON DELETE CASCADE
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205101117_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_AspNetRoleClaims_RoleId] ON [AspNetRoleClaims] ([RoleId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205101117_InitialCreate'
)
BEGIN
    EXEC(N'CREATE UNIQUE INDEX [RoleNameIndex] ON [AspNetRoles] ([NormalizedName]) WHERE [NormalizedName] IS NOT NULL');
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205101117_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_AspNetUserClaims_UserId] ON [AspNetUserClaims] ([UserId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205101117_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_AspNetUserLogins_UserId] ON [AspNetUserLogins] ([UserId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205101117_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_AspNetUserRoles_RoleId] ON [AspNetUserRoles] ([RoleId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205101117_InitialCreate'
)
BEGIN
    CREATE INDEX [EmailIndex] ON [AspNetUsers] ([NormalizedEmail]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205101117_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_AspNetUsers_ClubId] ON [AspNetUsers] ([ClubId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205101117_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_AspNetUsers_RefereeId] ON [AspNetUsers] ([RefereeId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205101117_InitialCreate'
)
BEGIN
    EXEC(N'CREATE UNIQUE INDEX [UserNameIndex] ON [AspNetUsers] ([NormalizedUserName]) WHERE [NormalizedUserName] IS NOT NULL');
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205101117_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_OtpCodes_UserId_Purpose] ON [OtpCodes] ([UserId], [Purpose]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205101117_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_OutboxMessages_Status_CreatedAt] ON [OutboxMessages] ([Status], [CreatedAt]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205101117_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [IX_RefreshTokens_TokenHash] ON [RefreshTokens] ([TokenHash]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205101117_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_RefreshTokens_UserId] ON [RefreshTokens] ([UserId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205101117_InitialCreate'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261205101117_InitialCreate', N'10.0.0');
END;

COMMIT;
GO

BEGIN TRANSACTION;
IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205102807_AddClubsAndLicensing'
)
BEGIN
    CREATE TABLE [AuditLogs] (
        [Id] uniqueidentifier NOT NULL,
        [EntityType] nvarchar(100) NOT NULL,
        [EntityId] uniqueidentifier NOT NULL,
        [Action] nvarchar(100) NOT NULL,
        [PerformedBy] uniqueidentifier NOT NULL,
        [PerformedAt] datetime2 NOT NULL,
        [Details] nvarchar(max) NULL,
        CONSTRAINT [PK_AuditLogs] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205102807_AddClubsAndLicensing'
)
BEGIN
    CREATE TABLE [Clubs] (
        [Id] uniqueidentifier NOT NULL,
        [Code] nvarchar(10) NOT NULL,
        [Name] nvarchar(200) NOT NULL,
        [City] nvarchar(max) NULL,
        [Stadium] nvarchar(max) NULL,
        [Founded] int NULL,
        [CrestUrl] nvarchar(max) NULL,
        [CreatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_Clubs] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205102807_AddClubsAndLicensing'
)
BEGIN
    CREATE TABLE [ClubLicenses] (
        [Id] uniqueidentifier NOT NULL,
        [ClubId] uniqueidentifier NOT NULL,
        [Season] nvarchar(450) NOT NULL,
        [Status] int NOT NULL,
        [FineRwf] int NULL,
        [RejectionReason] nvarchar(max) NULL,
        [HasGroundCert] bit NOT NULL,
        [HasFinancials] bit NOT NULL,
        [HasInsurance] bit NOT NULL,
        [HasInspection] bit NOT NULL,
        [SubmittedAt] datetime2 NOT NULL,
        [DecidedAt] datetime2 NULL,
        [DecidedBy] uniqueidentifier NULL,
        CONSTRAINT [PK_ClubLicenses] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_ClubLicenses_Clubs_ClubId] FOREIGN KEY ([ClubId]) REFERENCES [Clubs] ([Id]) ON DELETE CASCADE
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205102807_AddClubsAndLicensing'
)
BEGIN
    CREATE INDEX [IX_AuditLogs_EntityType_EntityId] ON [AuditLogs] ([EntityType], [EntityId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205102807_AddClubsAndLicensing'
)
BEGIN
    CREATE UNIQUE INDEX [IX_ClubLicenses_ClubId_Season] ON [ClubLicenses] ([ClubId], [Season]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205102807_AddClubsAndLicensing'
)
BEGIN
    CREATE UNIQUE INDEX [IX_Clubs_Code] ON [Clubs] ([Code]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205102807_AddClubsAndLicensing'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261205102807_AddClubsAndLicensing', N'10.0.0');
END;

COMMIT;
GO

BEGIN TRANSACTION;
IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205104310_AddPlayersAndRegistrations'
)
BEGIN
    CREATE TABLE [Players] (
        [Id] uniqueidentifier NOT NULL,
        [FirstName] nvarchar(100) NOT NULL,
        [LastName] nvarchar(100) NOT NULL,
        [DateOfBirth] date NOT NULL,
        [Nationality] nvarchar(max) NOT NULL,
        [NationalIdOrPassport] nvarchar(50) NOT NULL,
        [Position] int NOT NULL,
        [IsForeign] bit NOT NULL,
        [Status] int NOT NULL,
        [LicenseNumber] nvarchar(50) NULL,
        [ClubId] uniqueidentifier NULL,
        [CreatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_Players] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_Players_Clubs_ClubId] FOREIGN KEY ([ClubId]) REFERENCES [Clubs] ([Id]) ON DELETE NO ACTION
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205104310_AddPlayersAndRegistrations'
)
BEGIN
    CREATE TABLE [RegistrationWindows] (
        [Id] uniqueidentifier NOT NULL,
        [Name] nvarchar(200) NOT NULL,
        [OpensAt] datetime2 NOT NULL,
        [ClosesAt] datetime2 NOT NULL,
        CONSTRAINT [PK_RegistrationWindows] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205104310_AddPlayersAndRegistrations'
)
BEGIN
    CREATE TABLE [PlayerRegistrations] (
        [Id] uniqueidentifier NOT NULL,
        [PlayerId] uniqueidentifier NOT NULL,
        [ClubId] uniqueidentifier NOT NULL,
        [RegistrationWindowId] uniqueidentifier NOT NULL,
        [RegistrationType] int NOT NULL,
        [ContractStartDate] date NOT NULL,
        [ContractEndDate] date NOT NULL,
        [ForeignFeeRwf] int NULL,
        [FeePaidAt] datetime2 NULL,
        [Status] int NOT NULL,
        [SubmittedAt] datetime2 NOT NULL,
        [SubmittedBy] uniqueidentifier NOT NULL,
        [ReviewedAt] datetime2 NULL,
        [ReviewedBy] uniqueidentifier NULL,
        [Remarks] nvarchar(max) NULL,
        CONSTRAINT [PK_PlayerRegistrations] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_PlayerRegistrations_Clubs_ClubId] FOREIGN KEY ([ClubId]) REFERENCES [Clubs] ([Id]) ON DELETE NO ACTION,
        CONSTRAINT [FK_PlayerRegistrations_Players_PlayerId] FOREIGN KEY ([PlayerId]) REFERENCES [Players] ([Id]) ON DELETE CASCADE,
        CONSTRAINT [FK_PlayerRegistrations_RegistrationWindows_RegistrationWindowId] FOREIGN KEY ([RegistrationWindowId]) REFERENCES [RegistrationWindows] ([Id]) ON DELETE NO ACTION
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205104310_AddPlayersAndRegistrations'
)
BEGIN
    CREATE TABLE [PlayerDocuments] (
        [Id] uniqueidentifier NOT NULL,
        [PlayerRegistrationId] uniqueidentifier NOT NULL,
        [Type] int NOT NULL,
        [StoredPath] nvarchar(max) NOT NULL,
        [ContentType] nvarchar(max) NULL,
        [SizeBytes] bigint NULL,
        [CreatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_PlayerDocuments] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_PlayerDocuments_PlayerRegistrations_PlayerRegistrationId] FOREIGN KEY ([PlayerRegistrationId]) REFERENCES [PlayerRegistrations] ([Id]) ON DELETE CASCADE
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205104310_AddPlayersAndRegistrations'
)
BEGIN
    CREATE INDEX [IX_PlayerDocuments_PlayerRegistrationId] ON [PlayerDocuments] ([PlayerRegistrationId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205104310_AddPlayersAndRegistrations'
)
BEGIN
    CREATE INDEX [IX_PlayerRegistrations_ClubId] ON [PlayerRegistrations] ([ClubId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205104310_AddPlayersAndRegistrations'
)
BEGIN
    CREATE INDEX [IX_PlayerRegistrations_PlayerId] ON [PlayerRegistrations] ([PlayerId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205104310_AddPlayersAndRegistrations'
)
BEGIN
    CREATE INDEX [IX_PlayerRegistrations_RegistrationWindowId] ON [PlayerRegistrations] ([RegistrationWindowId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205104310_AddPlayersAndRegistrations'
)
BEGIN
    CREATE INDEX [IX_Players_ClubId] ON [Players] ([ClubId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205104310_AddPlayersAndRegistrations'
)
BEGIN
    CREATE INDEX [IX_Players_NationalIdOrPassport] ON [Players] ([NationalIdOrPassport]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205104310_AddPlayersAndRegistrations'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261205104310_AddPlayersAndRegistrations', N'10.0.0');
END;

COMMIT;
GO

BEGIN TRANSACTION;
IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261206093004_AddTransfers'
)
BEGIN
    CREATE TABLE [Transfers] (
        [Id] uniqueidentifier NOT NULL,
        [PlayerId] uniqueidentifier NOT NULL,
        [FromClubId] uniqueidentifier NOT NULL,
        [ToClubId] uniqueidentifier NOT NULL,
        [RegistrationWindowId] uniqueidentifier NOT NULL,
        [ContractStartDate] date NOT NULL,
        [ContractEndDate] date NOT NULL,
        [TransferFeeRwf] int NULL,
        [Status] int NOT NULL,
        [SubmittedAt] datetime2 NOT NULL,
        [SubmittedBy] uniqueidentifier NOT NULL,
        [ReviewedAt] datetime2 NULL,
        [ReviewedBy] uniqueidentifier NULL,
        [Remarks] nvarchar(max) NULL,
        CONSTRAINT [PK_Transfers] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_Transfers_Clubs_FromClubId] FOREIGN KEY ([FromClubId]) REFERENCES [Clubs] ([Id]) ON DELETE NO ACTION,
        CONSTRAINT [FK_Transfers_Clubs_ToClubId] FOREIGN KEY ([ToClubId]) REFERENCES [Clubs] ([Id]) ON DELETE NO ACTION,
        CONSTRAINT [FK_Transfers_Players_PlayerId] FOREIGN KEY ([PlayerId]) REFERENCES [Players] ([Id]) ON DELETE NO ACTION,
        CONSTRAINT [FK_Transfers_RegistrationWindows_RegistrationWindowId] FOREIGN KEY ([RegistrationWindowId]) REFERENCES [RegistrationWindows] ([Id]) ON DELETE NO ACTION
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261206093004_AddTransfers'
)
BEGIN
    CREATE INDEX [IX_Transfers_FromClubId] ON [Transfers] ([FromClubId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261206093004_AddTransfers'
)
BEGIN
    CREATE INDEX [IX_Transfers_PlayerId] ON [Transfers] ([PlayerId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261206093004_AddTransfers'
)
BEGIN
    CREATE INDEX [IX_Transfers_RegistrationWindowId] ON [Transfers] ([RegistrationWindowId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261206093004_AddTransfers'
)
BEGIN
    CREATE INDEX [IX_Transfers_ToClubId] ON [Transfers] ([ToClubId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261206093004_AddTransfers'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261206093004_AddTransfers', N'10.0.0');
END;

COMMIT;
GO

BEGIN TRANSACTION;
IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261206093737_AddCompetition'
)
BEGIN
    CREATE TABLE [Seasons] (
        [Id] uniqueidentifier NOT NULL,
        [Name] nvarchar(50) NOT NULL,
        [StartDate] date NOT NULL,
        [EndDate] date NOT NULL,
        [IsActive] bit NOT NULL,
        CONSTRAINT [PK_Seasons] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261206093737_AddCompetition'
)
BEGIN
    CREATE TABLE [Matches] (
        [Id] uniqueidentifier NOT NULL,
        [SeasonId] uniqueidentifier NOT NULL,
        [HomeClubId] uniqueidentifier NOT NULL,
        [AwayClubId] uniqueidentifier NOT NULL,
        [KickoffAt] datetime2 NOT NULL,
        [Venue] nvarchar(200) NULL,
        [Status] int NOT NULL,
        [HomeScore] int NULL,
        [AwayScore] int NULL,
        CONSTRAINT [PK_Matches] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_Matches_Clubs_AwayClubId] FOREIGN KEY ([AwayClubId]) REFERENCES [Clubs] ([Id]) ON DELETE NO ACTION,
        CONSTRAINT [FK_Matches_Clubs_HomeClubId] FOREIGN KEY ([HomeClubId]) REFERENCES [Clubs] ([Id]) ON DELETE NO ACTION,
        CONSTRAINT [FK_Matches_Seasons_SeasonId] FOREIGN KEY ([SeasonId]) REFERENCES [Seasons] ([Id]) ON DELETE NO ACTION
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261206093737_AddCompetition'
)
BEGIN
    CREATE TABLE [MatchEvents] (
        [Id] uniqueidentifier NOT NULL,
        [MatchId] uniqueidentifier NOT NULL,
        [PlayerId] uniqueidentifier NOT NULL,
        [ClubId] uniqueidentifier NOT NULL,
        [Type] int NOT NULL,
        [Minute] int NOT NULL,
        CONSTRAINT [PK_MatchEvents] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_MatchEvents_Clubs_ClubId] FOREIGN KEY ([ClubId]) REFERENCES [Clubs] ([Id]) ON DELETE NO ACTION,
        CONSTRAINT [FK_MatchEvents_Matches_MatchId] FOREIGN KEY ([MatchId]) REFERENCES [Matches] ([Id]) ON DELETE CASCADE,
        CONSTRAINT [FK_MatchEvents_Players_PlayerId] FOREIGN KEY ([PlayerId]) REFERENCES [Players] ([Id]) ON DELETE NO ACTION
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261206093737_AddCompetition'
)
BEGIN
    CREATE INDEX [IX_Matches_AwayClubId] ON [Matches] ([AwayClubId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261206093737_AddCompetition'
)
BEGIN
    CREATE INDEX [IX_Matches_HomeClubId] ON [Matches] ([HomeClubId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261206093737_AddCompetition'
)
BEGIN
    CREATE INDEX [IX_Matches_SeasonId] ON [Matches] ([SeasonId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261206093737_AddCompetition'
)
BEGIN
    CREATE INDEX [IX_MatchEvents_ClubId] ON [MatchEvents] ([ClubId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261206093737_AddCompetition'
)
BEGIN
    CREATE INDEX [IX_MatchEvents_MatchId] ON [MatchEvents] ([MatchId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261206093737_AddCompetition'
)
BEGIN
    CREATE INDEX [IX_MatchEvents_PlayerId] ON [MatchEvents] ([PlayerId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261206093737_AddCompetition'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261206093737_AddCompetition', N'10.0.0');
END;

COMMIT;
GO

BEGIN TRANSACTION;
IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261206094501_AddReferees'
)
BEGIN
    CREATE TABLE [Referees] (
        [Id] uniqueidentifier NOT NULL,
        [FirstName] nvarchar(100) NOT NULL,
        [LastName] nvarchar(100) NOT NULL,
        [Phone] nvarchar(30) NULL,
        [LicenseLevel] int NOT NULL,
        [Status] int NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_Referees] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261206094501_AddReferees'
)
BEGIN
    CREATE TABLE [RefereeAssignments] (
        [Id] uniqueidentifier NOT NULL,
        [MatchId] uniqueidentifier NOT NULL,
        [RefereeId] uniqueidentifier NOT NULL,
        [Role] int NOT NULL,
        [AssignedAt] datetime2 NOT NULL,
        [AssignedBy] uniqueidentifier NOT NULL,
        CONSTRAINT [PK_RefereeAssignments] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_RefereeAssignments_Matches_MatchId] FOREIGN KEY ([MatchId]) REFERENCES [Matches] ([Id]) ON DELETE CASCADE,
        CONSTRAINT [FK_RefereeAssignments_Referees_RefereeId] FOREIGN KEY ([RefereeId]) REFERENCES [Referees] ([Id]) ON DELETE NO ACTION
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261206094501_AddReferees'
)
BEGIN
    CREATE UNIQUE INDEX [IX_RefereeAssignments_MatchId_Role] ON [RefereeAssignments] ([MatchId], [Role]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261206094501_AddReferees'
)
BEGIN
    CREATE INDEX [IX_RefereeAssignments_RefereeId] ON [RefereeAssignments] ([RefereeId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261206094501_AddReferees'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261206094501_AddReferees', N'10.0.0');
END;

COMMIT;
GO

BEGIN TRANSACTION;
IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261206215104_AddLeagueRules'
)
BEGIN
    CREATE TABLE [LeagueRules] (
        [Id] uniqueidentifier NOT NULL,
        [Label] nvarchar(max) NOT NULL,
        [HelpText] nvarchar(max) NOT NULL,
        [Value] int NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_LeagueRules] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261206215104_AddLeagueRules'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261206215104_AddLeagueRules', N'10.0.0');
END;

COMMIT;
GO

BEGIN TRANSACTION;
IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261206222734_AddMatchPostponeReason'
)
BEGIN
    ALTER TABLE [Matches] ADD [PostponeReason] nvarchar(max) NULL;
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261206222734_AddMatchPostponeReason'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261206222734_AddMatchPostponeReason', N'10.0.0');
END;

COMMIT;
GO

