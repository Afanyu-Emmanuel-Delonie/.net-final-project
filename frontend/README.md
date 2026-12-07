# FFMS Frontend (Next.js)

Modern, type-safe Next.js frontend for **FFMS** (Rwanda Premier League / FERWAFA Management System), migrated from ASP.NET Core Razor Pages.

## Tech Stack
- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript 5
- **Styling:** Tailwind CSS + FFMS Brand Design System & Tokens
- **Icons & Graphics:** SVG Vector crests & Rwandan Premier League branding assets

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Run the Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to view the application.

### 3. Production Build
```bash
npm run build
npm run start
```

---

## Route Overview

### 1. Public Portal
- `/` — Homepage: Rwanda Premier League live standings, recent scoreboard results, upcoming fixtures, and role overviews.

### 2. Authentication & Onboarding
- `/account/login` — Staff sign-in page with 1-click test links for all roles (Admin, League Manager, Club Manager, Referee Manager, Operations).
- `/account/register` — Request staff access form.
- `/account/forgot-password` — Password recovery portal.

### 3. Federation Admin (`/admin/...`)
- `/admin/dashboard` — Summary metrics, pending player & transfer queues, active windows.
- `/admin/approvals` — Player registration approvals, transfer evaluations, quota limits & compliance checks.
- `/admin/licensing` — Club licensing documentation, stadium certifications, and financial guarantees.
- `/admin/windows` — Management of open/closed registration windows.
- `/admin/rules` — League rules and quotas with interactive edit confirmation.
- `/admin/users` — Staff user and role management.

### 4. League Manager (`/league/...`)
- `/league/dashboard` — Matchday status, referee assignments, pending squads, postponed fixtures.
- `/league/calendar` — Fixture calendar by matchday and by club, fixture creation.
- `/league/matchday` — Matchday control: live status transitions (Scheduled → In play → Finished / Postponed).
- `/league/match/[id]` — Detailed match page with referee assignments and squad submissions.
- `/league/standings` — Complete league table with form guide (W/D/L) and CAF qualification markers.
- `/league/reports` — Top scorers (Golden Boot) and discipline records (cards & suspensions).
- `/league/season-setup` — Club eligibility and season readiness validation.

### 5. Club Manager (`/club/...`)
- `/club/dashboard` — Club profile, upcoming opponent countdown, squad deadline, recent results.
- `/club/profile` — Club metadata and licensing documentation status.
- `/club/squad` — Player roster with Under-21, Foreign, and disciplinary card tracking.
- `/club/register` — Player registration form with identity and document uploads.
- `/club/transfers` — Outgoing and incoming transfer and loan movements.

### 6. Operations Staff (`/staff/...`)
- `/staff/dashboard` — Central operations overview.
- `/staff/clubs` — Directory of registered clubs.
- `/staff/players/register` — Player registration intake.
- `/staff/matches` — Matchday fixture list; pick a match to open its result/events screen.
- `/staff/matches/[id]` — Match result and in-game events entry (goals, cards, substitutions) for one fixture.
- `/staff/transfers` — Transfer workflow tracking.

### 7. Referee Manager (`/referee-manager/...`)
- `/referee-manager/dashboard` — Referee pool availability, pending applications, assignments.
- `/referee-manager/roster` — Full referee roster with certification tiers (FIFA-listed, National, Regional).
- `/referee-manager/availability` — Interactive matchday availability matrix.
- `/referee-manager/register` — New official registration form.
- `/referee-manager/referee/[id]` — Referee career record, cards issued, and fixture assignments.
