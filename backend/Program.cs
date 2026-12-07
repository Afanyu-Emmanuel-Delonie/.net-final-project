using System.Text;
using System.Reflection;
using System.Threading.RateLimiting;
using backend.Data;
using backend.Entities;
using backend.Options;
using backend.Services.Audit;
using backend.Services.Auth;
using backend.Services.Email;
using backend.Services.Storage;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;

// ---- Load secrets from .env (gitignored; see .env.example) into process env vars ----
// so appsettings.json/appsettings.Development.json never need to hold real credentials.
// Real deployment env vars (if already set) always take priority over the .env file.
var envFilePath = Path.Combine(Directory.GetCurrentDirectory(), ".env");
if (File.Exists(envFilePath))
{
    foreach (var line in File.ReadAllLines(envFilePath))
    {
        var trimmed = line.Trim();
        if (trimmed.Length == 0 || trimmed.StartsWith('#')) continue;
        var separatorIndex = trimmed.IndexOf('=');
        if (separatorIndex <= 0) continue;
        var key = trimmed[..separatorIndex].Trim();
        var value = trimmed[(separatorIndex + 1)..].Trim().Trim('"');
        if (Environment.GetEnvironmentVariable(key) is null)
        {
            Environment.SetEnvironmentVariable(key, value);
        }
    }
}

var builder = WebApplication.CreateBuilder(args);

// ---- Options -----------------------------------------------------------
builder.Services.Configure<JwtOptions>(builder.Configuration.GetSection(JwtOptions.SectionName));
builder.Services.Configure<SmtpOptions>(builder.Configuration.GetSection(SmtpOptions.SectionName));
builder.Services.Configure<OtpOptions>(builder.Configuration.GetSection(OtpOptions.SectionName));
builder.Services.AddOptions<TotpOptions>()
    .Bind(builder.Configuration.GetSection(TotpOptions.SectionName))
    .Validate(options =>
    {
        try { return Convert.FromBase64String(options.EncryptionKey).Length == 32; }
        catch (FormatException) { return false; }
    }, "Totp:EncryptionKey must be a base64-encoded 32-byte key.")
    .ValidateOnStart();

var jwtOptions = builder.Configuration.GetSection(JwtOptions.SectionName).Get<JwtOptions>() ?? new JwtOptions();
var smtpOptions = builder.Configuration.GetSection(SmtpOptions.SectionName).Get<SmtpOptions>() ?? new SmtpOptions();

// ---- Database + Identity ------------------------------------------------
// Note: EnableRetryOnFailure() is intentionally not used - it wraps every SaveChanges in its
// own execution strategy, which is incompatible with the explicit BeginTransactionAsync()
// transactions used by the decision workflows (Licenses, Registrations, Transfers).
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("Default")));

builder.Services
    .AddIdentityCore<AppUser>(options =>
    {
        options.Password.RequiredLength = 8;
        options.Password.RequireNonAlphanumeric = true;
        options.Password.RequireUppercase = true;
        options.Password.RequireDigit = true;
        options.User.RequireUniqueEmail = true;
        options.Lockout.MaxFailedAccessAttempts = 5;
        options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(15);
    })
    .AddRoles<AppRole>()
    .AddEntityFrameworkStores<ApplicationDbContext>()
    .AddSignInManager()
    .AddDefaultTokenProviders();

// ---- JWT bearer auth ------------------------------------------------
if (string.IsNullOrWhiteSpace(jwtOptions.SigningKey))
{
    throw new InvalidOperationException(
        "Jwt:SigningKey is not configured. Set it via appsettings.Development.json or user-secrets - never commit a real key.");
}

builder.Services.AddAuthentication(options =>
    {
        options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
        options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
    })
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = jwtOptions.Issuer,
            ValidateAudience = true,
            ValidAudience = jwtOptions.Audience,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtOptions.SigningKey)),
            ValidateLifetime = true,
            ClockSkew = TimeSpan.FromSeconds(30),
        };
    });

builder.Services.AddAuthorization();

// ---- Rate limiting on auth endpoints, per client IP (see FFMS blueprint §09) --------------
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.AddPolicy("auth", context => RateLimitPartition.GetFixedWindowLimiter(
        partitionKey: context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
        factory: _ => new FixedWindowRateLimiterOptions
        {
            Window = TimeSpan.FromMinutes(1),
            PermitLimit = 10,
            QueueLimit = 0,
        }));
});

// ---- App services ------------------------------------------------
builder.Services.AddHttpContextAccessor();
builder.Services.AddMemoryCache();
builder.Services.AddScoped<ICurrentUserService, CurrentUserService>();
builder.Services.AddScoped<ITokenService, TokenService>();
builder.Services.AddScoped<IOtpService, OtpService>();
builder.Services.AddScoped<ITotpService, TotpService>();
builder.Services.AddScoped<IEmailOutbox, EmailOutbox>();
builder.Services.AddScoped<IAuditLogger, AuditLogger>();
builder.Services.AddSingleton<IFileStorage, LocalFileStorage>();
builder.Services.AddSingleton<IEmailTemplateRenderer, EmailTemplateRenderer>();

if (smtpOptions.Enabled)
{
    builder.Services.AddScoped<IEmailProvider, SmtpEmailProvider>();
}
else
{
    builder.Services.AddScoped<IEmailProvider, LoggingEmailProvider>();
}

builder.Services.AddHostedService<OutboxDispatcherService>();

// ---- MVC + Swagger ------------------------------------------------
builder.Services.AddControllers()
    .AddJsonOptions(options => options.JsonSerializerOptions.Converters.Add(new System.Text.Json.Serialization.JsonStringEnumConverter()));
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "FFMS API",
        Version = "v1",
        Description = "Rwanda Premier League management system - auth/RBAC, clubs & licensing, player registration, transfers, competition (seasons/matches/standings/discipline), and referees. The API uses the database configured for this environment.",
    });

    var jwtScheme = new OpenApiSecurityScheme
    {
        Scheme = "bearer",
        BearerFormat = "JWT",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.Http,
        Description = "Paste just the access token - Swagger adds the 'Bearer ' prefix.",
        Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" },
    };
    options.AddSecurityDefinition("Bearer", jwtScheme);
    options.AddSecurityRequirement(new OpenApiSecurityRequirement { [jwtScheme] = [] });
    var xmlPath = Path.Combine(AppContext.BaseDirectory, $"{Assembly.GetExecutingAssembly().GetName().Name}.xml");
    if (File.Exists(xmlPath)) options.IncludeXmlComments(xmlPath, includeControllerXmlComments: true);
});

// ---- CORS (frontend and API are deployed as separate origins) ------------
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
    {
        if (allowedOrigins.Length > 0)
        {
            policy.WithOrigins(allowedOrigins).AllowAnyHeader().AllowAnyMethod();
        }
    });
});

var app = builder.Build();

app.MapGet("/api/health", () => Results.Ok(new
{
    status = "ok",
    version = Environment.GetEnvironmentVariable("APP_VERSION")
        ?? Environment.GetEnvironmentVariable("GIT_COMMIT")
        ?? Environment.GetEnvironmentVariable("RENDER_GIT_COMMIT")
        ?? "local",
    builtAt = Environment.GetEnvironmentVariable("BUILD_TIMESTAMP")
        ?? File.GetLastWriteTimeUtc(Assembly.GetExecutingAssembly().Location).ToString("O"),
})).AllowAnonymous();

using (var scope = app.Services.CreateScope())
{
    // Apply any pending EF Core migrations so a fresh hosted database (e.g. MonsterASP)
    // gets its schema on first start, and later deploys pick up new migrations automatically.
    var migrationDb = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    await migrationDb.Database.MigrateAsync();

    await DataSeeder.SeedAsync(scope.ServiceProvider);
    await DemoDataSeeder.SeedAsync(scope.ServiceProvider);
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(options =>
    {
        options.SwaggerEndpoint("/swagger/v1/swagger.json", "FFMS API v1");
    });
}

if (!app.Environment.IsDevelopment())
{
    app.UseHttpsRedirection();
}
app.UseCors("Frontend");
app.UseRateLimiter();

app.UseAuthentication();
app.UseAuthorization();

app.Use(async (context, next) =>
{
    if (context.User.HasClaim("mfa_enrollment_required", "true"))
    {
        var path = context.Request.Path.Value ?? string.Empty;
        var permitted = HttpMethods.IsGet(context.Request.Method) && path.Equals("/api/auth/me", StringComparison.OrdinalIgnoreCase)
            || path.Equals("/api/auth/mfa/enroll", StringComparison.OrdinalIgnoreCase)
            || path.Equals("/api/auth/mfa/enroll/verify", StringComparison.OrdinalIgnoreCase)
            || path.Equals("/api/auth/logout", StringComparison.OrdinalIgnoreCase);
        if (!permitted)
        {
            context.Response.StatusCode = StatusCodes.Status403Forbidden;
            await context.Response.WriteAsJsonAsync(new { message = "Complete authenticator MFA enrollment before using the application." });
            return;
        }
    }
    await next();
});

app.MapControllers();

app.Run();

public partial class Program { }
