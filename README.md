# FFMS — Rwanda Premier League Management System

A platform for running a football league end to end: club licensing, player registration,
transfers, fixtures/results/standings, and referee assignment — with role-based access for
the federation, clubs, league office, and referee managers.

The project has two parts:

- **`frontend/`** — the public site and role-based workspaces (Next.js), integrated with the
  backend through typed HTTP wrappers in `frontend/lib/api/*`. Authentication in
  `frontend/lib/auth/AuthContext.tsx` and `tokenStore.ts` handles JWT access/refresh tokens;
  `frontend/lib/api/client.ts` refreshes expired access tokens automatically.
- **`backend/`** — the ASP.NET Core REST API. Both the frontend and backend are tracked in
  this single repository.

## Screenshots

### Frontend

| Public homepage | League manager dashboard |
| --- | --- |
| ![Homepage](docs/screenshots/frontend-home.jpg) | ![League dashboard](docs/screenshots/frontend-league-dashboard.jpg) |

| Federation admin dashboard | Club manager dashboard | Referee manager dashboard |
| --- | --- | --- |
| ![Admin dashboard](docs/screenshots/frontend-admin-dashboard.jpg) | ![Club dashboard](docs/screenshots/frontend-club-dashboard.jpg) | ![Referee manager dashboard](docs/screenshots/frontend-referee-manager-dashboard.jpg) |

### Backend (Swagger)

| API overview | Endpoint groups |
| --- | --- |
| ![Swagger overview](docs/screenshots/backend-swagger-overview.jpg) | ![Swagger endpoints](docs/screenshots/backend-swagger-endpoints.jpg) |

## Backend

**Stack:** ASP.NET Core 10 Web API, EF Core 10 + SQL Server, ASP.NET Identity, JWT bearer
auth, MailKit (SMTP) with a console-logging provider for local dev, Swashbuckle (Swagger UI).

**Modules implemented:**

- **Auth & RBAC** — login/refresh/logout, email verification and password reset via OTP,
  refresh-token rotation with reuse detection, five roles (Admin, League, Club,
  RefereeManager, Staff) carried as JWT claims, admin-driven user invites.
- **Clubs & Licensing** — club records, per-season license applications and admin decisions
  (approve / approve-with-fine / reject), each decision logged to an audit trail and
  notified by email.
- **Players & Registration** — player records, registration windows, new-signing and
  renewal registrations, the foreign-player registration fee gate, admin approve/reject.
- **Transfers** — a receiving club requests to sign a player already registered elsewhere;
  admin decides; approval moves the player between clubs.
- **Competition** — seasons, fixtures, results, live-computed standings and top scorers, and
  a disciplinary engine that auto-suspends a player on a red card or a third yellow card in
  a season.
- **Referees** — referee directory and status, and match-official assignments with
  conflict checks (role already filled, inactive/suspended referee, double-booked kickoff
  time).

Every write-heavy module follows the same pattern: a database transaction wraps the state
change, an audit-log row, and an outbox-queued notification email — so a decision, its
record, and its email either all land or none do. Club-role accounts are scoped to their own
club's data via EF Core global query filters, enforced once in `ApplicationDbContext` rather
than re-checked in every controller.

**Running it locally:**

1. `cd backend`
2. Set a connection string, JWT signing key, and a base64-encoded 32-byte TOTP encryption key —
   either edit `appsettings.Development.json` or use `dotnet user-secrets`. Keep the TOTP key
   stable; changing it makes already-enrolled authenticator seeds unreadable. For local development,
   SQL Server LocalDB works out of the box:

   To create a local TOTP key, run this from PowerShell in `backend/`:
   ```powershell
   dotnet user-secrets init
   $totpKey = [Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
   dotnet user-secrets set "Totp:EncryptionKey" $totpKey
   ```

   ```
   Server=(localdb)\MSSQLLocalDB;Database=FFMS_Dev;Trusted_Connection=True;MultipleActiveResultSets=true;TrustServerCertificate=True
   ```
3. `dotnet ef database update` — applies all migrations.
4. `dotnet run --urls http://localhost:8080` — API + Swagger UI at
   `http://localhost:8080/swagger`.

On first run, a bootstrap Admin account is seeded from `Seed:AdminEmail` /
`Seed:AdminPassword` in config (local dev only — not something to rely on past that).

Email is disabled by default (`Smtp:Enabled: false`): outgoing mail is logged to the console
instead of sent, so OTPs and invite links are readable there without needing real SMTP
credentials. Set `Smtp:Enabled: true` and fill in the SMTP section to send real email.

Authenticator MFA is enabled at first sign-in: the API issues a restricted enrollment session,
then requires an authenticator app code to complete setup. Future sign-ins require both the
password and a fresh six-digit TOTP code. The email OTP endpoints remain for email verification
and password reset only.

## Frontend

**Stack:** Next.js 15, React 19, Tailwind CSS.

**Running it locally:**

1. `cd frontend`
2. `npm install`
3. `npm run dev` — serves at `http://localhost:3000` (falls back to the next free port if
   that one's taken).

Role-based workspaces use the API integrations in `lib/api/*` for live data; selected public
site content and presentation components continue to use local demo data.

## Running tests

Run `dotnet test backend/backend.slnx` from the repository root. Integration tests use EF Core's
in-memory provider; they do not need the development SQL Server database.

## Demo accounts

The seeded demo accounts shown on the login page use the synthetic local password
`ChangeMe123!` and the `@ffms.local` addresses displayed there. First sign-in requires MFA
enrollment. Change these credentials and do not use them in a deployed environment.

## CI/CD

Backend CI is defined in [backend-ci.yml](.github/workflows/backend-ci.yml) and runs restore,
build, and tests on pushes and pull requests affecting `backend/`. [backend-deploy.yml](.github/workflows/backend-deploy.yml)
triggers a Render deploy after successful CI on `main` and checks `/api/health` for the deployed
commit. Configure the `RENDER_DEPLOY_HOOK` Actions secret, `FFMS_API_URL` Actions variable,
and production database/JWT settings in Render before enabling deployment.
Frontend lint and production build run through [frontend-ci.yml](.github/workflows/frontend-ci.yml).
The external SQL Server must be reachable from Render and migrated with
`dotnet ef database update` before the first service start. Also set the TOTP key, SMTP
credentials, and any allowed frontend origin in the host configuration.
Open the project's [GitHub Actions tab](https://github.com/Afanyu-Emmanuel-Delonie/.net-final-project/actions)
to view runs.

The Render blueprint uses its free web-service plan for a demo deployment. Render documents
that free instances are not intended for production and block outbound SMTP on ports 25, 465,
and 587; the blueprint uses port 2525, so configure an SMTP provider that supports it or move
the service to a paid plan ([Render free-plan limits](https://render.com/docs/free)).

## Performance evidence

See [backend load-test instructions](backend/loadtests/README.md) and
[frontend performance instructions](frontend/perftests/README.md). Result folders identify the
required baseline and after reports; measured reports are pending a stable hosted API, seeded
dataset, and k6/Lighthouse runtime.

## Team contribution notes

See [docs/contribution-summary.md](docs/contribution-summary.md) for a Git-history-based
contribution record. It flags identity and review details that still need team confirmation.
