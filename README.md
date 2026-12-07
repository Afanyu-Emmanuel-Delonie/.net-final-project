# FFMS — Rwanda Premier League Management System

A platform for running a football league end to end: club licensing, player registration,
transfers, fixtures/results/standings, and referee assignment — with role-based access for
the federation, clubs, league office, and referee managers.

The project has two parts:

- **`frontend/`** — the public site and role-based workspaces (Next.js). Built out with demo
  data; not yet wired to the backend API.
- **`backend/`** — the REST API (ASP.NET Core). Fully implemented and live-tested against a
  local database; see [Backend & git](#backend--git) for why it isn't tracked in this repo.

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
2. Set a connection string and a JWT signing key — either edit
   `appsettings.Development.json` or use `dotnet user-secrets`. For local development,
   SQL Server LocalDB works out of the box:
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

## Frontend

**Stack:** Next.js 15, React 19, Tailwind CSS.

**Running it locally:**

1. `cd frontend`
2. `npm install`
3. `npm run dev` — serves at `http://localhost:3000` (falls back to the next free port if
   that one's taken).

The frontend currently renders every workspace (public site, League, Admin, Club, Referee
Manager) from in-repo demo data in `lib/services/*`. It isn't calling the backend API yet —
that wiring is the next step once the two are connected.

## Backend & git

The `backend/` folder is intentionally excluded from this repository's git history (see
`.gitignore`) and is being handed to a teammate to add to version control separately. The
files are untouched on disk — only git's tracking of them was removed — so cloning this repo
alone won't include `backend/`; it's shared alongside this repo as a plain folder instead.
