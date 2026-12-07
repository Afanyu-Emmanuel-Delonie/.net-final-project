# FFMS Technical Report

## Scope and demonstrated workflow

The Football Federation Management System supports club licensing, player registration and transfers, competition fixtures/results/standings, discipline, and referee assignment. The test workflow in [`backend/backend.Tests/LicensingWorkflowTests.cs`](../backend/backend.Tests/LicensingWorkflowTests.cs) submits a club's season license application, rejects a duplicate application for the same club and season, then records an admin licensing decision and audit row. A second integration test checks that an authenticated League user is denied the admin-only decision.

## Architecture

The API is an ASP.NET Core application. Controllers in `backend/Controllers/` handle HTTP and authorization, domain and integration services in `backend/Services/` implement shared behavior, and `backend/Data/ApplicationDbContext.cs` maps entities, relationships, and club-scoped filters through EF Core. SQL Server is the production data provider. Identity stores users and roles; JWT bearer tokens carry role and scope claims.

Write workflows use EF Core transactions to commit the business change, an audit record, and an outbox message together. The outbox dispatcher sends queued email after commit. The frontend is a Next.js client using typed wrappers in `frontend/lib/api/` and session handling in `frontend/lib/auth/`.

## Data model

The main relationships include clubs to licensing applications, players and registrations; players to transfers and match events; seasons to matches; matches to home/away clubs, events and referee assignments; and users to roles plus optional club/referee scopes. See the maintained [database schema SQL](database-schema.sql) and [schema diagram](database-schema.html) for the complete model. The TOTP enrollment secret is stored on the Identity user as an AES-GCM authenticated ciphertext using the stable `Totp__EncryptionKey` host secret.

## Security risks and controls

| Risk | Control and evidence | Limit or operational note |
| --- | --- | --- |
| Password-only account takeover | Login requires a password and, after enrollment, a six-digit authenticator TOTP. Enrollment is forced before the protected app routes are available. See `AuthController`, `TotpService`, and the account MFA pages. | The temporary MFA challenge is single-use and stored in process memory; production should use shared distributed storage if the API is scaled to multiple instances. |
| Credential guessing | Fixed-window auth endpoint rate limit (10 requests per minute per IP) in `backend/Program.cs`; Identity lockout after repeated failures. | Tune limits for a trusted proxy and production traffic. |
| Cross-club data exposure | EF Core query filters in `ApplicationDbContext` scope club-owned licensing, registration, transfer and document rows. Controllers also require roles. | Keep new club-owned entities covered by a filter and authorization test. |
| Unapproved administrative changes | Role authorization is applied on controller actions; licensing decisions include audit records. The integration suite covers League role denial and successful Admin decision. | Extend role-mismatch tests to each sensitive endpoint group. |
| Refresh-token theft | Refresh values are opaque, stored as hashes, rotated on use, and reuse revokes the descendant chain in `TokenService`. MFA enrollment revokes earlier refresh tokens. | Production should use HTTPS and protect browser storage from script injection. |
| Secret leakage | Local secrets come from ignored `.env` or user secrets; appsettings has empty placeholders. Production settings belong in host secrets. | Verify repository and deployment configuration before release. |
| Email OTP disclosure in development | `LoggingEmailProvider` logs complete email bodies, including email-verification and password-reset codes, only while `Smtp:Enabled=false`. | Accepted for local development only. Enable configured SMTP in production and restrict logs. This email OTP is not used as the login MFA factor. |
| TOTP secret exposure at rest | Secret is protected with AES-GCM before persistence; only enrollment returns the raw secret. The encryption key is held in host configuration, separate from the database. | Keep `Totp__EncryptionKey` stable and backed up. Rotation requires re-encrypting existing seeds before replacing the key. |

## Performance evidence

The repeatable workload and environment requirements are in [`backend/loadtests/README.md`](../backend/loadtests/README.md), with the k6 script at [`backend/loadtests/standings.js`](../backend/loadtests/standings.js). Baseline and after result directories are [`backend/loadtests/results/baseline/`](../backend/loadtests/results/baseline/README.md) and [`backend/loadtests/results/after/`](../backend/loadtests/results/after/README.md). The frontend target and measurement procedure are in [`frontend/perftests/README.md`](../frontend/perftests/README.md), with baseline/after folders under the same path.

The backend standings query now uses a no-tracking projection of the fields it needs. The league workspace groups played matches with append operations instead of repeatedly copying the club's match array. Before/after p95, requests per second, failure rate, and Lighthouse values remain unmeasured because this environment has no stable API/database dataset or k6/Lighthouse runtime. The result placeholders are explicit; no performance numbers are invented.

## CI and deployment

`/.github/workflows/backend-ci.yml` restores, builds, and tests the API. `/.github/workflows/backend-deploy.yml` calls a configured Render deploy hook after successful CI on `main` and polls `/api/health` for the expected commit. Deployment requires `RENDER_DEPLOY_HOOK`, the `FFMS_API_URL` repository variable, a reachable SQL Server migrated with EF Core, and production database/JWT/TOTP encryption/SMTP secrets. The blueprint uses Render's free demo plan; free instances are not intended for production and block outbound SMTP on port 587, so configure a compatible provider on port 2525 or use a paid plan ([Render limits](https://render.com/docs/free)). A public deployment has not yet been verified from this checkout.
