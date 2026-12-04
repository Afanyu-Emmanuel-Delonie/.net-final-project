import React from "react";
import Link from "next/link";
import { StaffShell } from "@/components/staff/StaffShell";
import { LeagueNavigation } from "@/components/staff/LeagueNavigation";
import { MatchRow } from "@/components/MatchRow";
import { demoLeagueWorkspace } from "@/lib/services/leagueWorkspaceService";
import { ClubBrand } from "@/lib/brand";

export default function LeagueDashboardPage() {
  const w = demoLeagueWorkspace;

  const resultPending = w.matches.filter((m) => m.status === "Result pending");
  const squadsMissing = w.matches.filter((m) => !m.squadHome || !m.squadAway);
  const postponed     = w.matches.filter((m) => m.status === "Postponed");
  const inPlay        = w.matches.filter((m) => m.status === "In play");

  const stats = [
    { label: "Current matchday",  value: w.matchdayPlayed,     sub: `of ${w.totalMatchdays} matchdays`,  href: "/league/matchday",  color: "#0B6E4F" },
    { label: "Live now",          value: inPlay.length,        sub: "matches in play",                   href: "/league/matchday",  color: "#00A1DE" },
    { label: "Results pending",   value: resultPending.length, sub: "awaiting referee report",           href: "/league/matchday",  color: "#92600A" },
    { label: "Squads missing",    value: squadsMissing.length, sub: "clubs yet to submit",               href: "/league/matchday",  color: "#B3261E" },
  ];

  return (
    <StaffShell
      pageTitle="Dashboard"
      eyebrow="FFMS league manager"
      roleLabel="League manager"
      userName="Alice Uwase"
      userRole="League manager"
      userInitials="AU"
      navigation={<LeagueNavigation />}
    >
      {/* page header */}
      <div className="staff-page-header" style={{ marginBottom: "1rem" }}>
        <div>
          <h2 style={{ fontSize: "1.1rem", marginBottom: ".2rem" }}>Good morning, Alice</h2>
          <p style={{ fontSize: ".82rem", margin: 0 }}>
            Rwanda Premier League {w.seasonName} · Matchday {w.matchdayPlayed} of {w.totalMatchdays}.
          </p>
        </div>
        <Link className="btn-ffms btn-ffms-green" href="/league/matchday" style={{ minHeight: 38, fontSize: ".82rem", padding: "0 1rem" }}>
          Open matchday control
        </Link>
      </div>

      {/* stat cards */}
      <div className="row g-3 mb-4">
        {stats.map((st) => (
          <div key={st.label} className="col-6 col-xl-3">
            <Link href={st.href} style={{ textDecoration: "none" }}>
              <article className="staff-card staff-stat">
                <p className="staff-stat__label">{st.label}</p>
                <p className="staff-stat__value" style={{ color: st.color }}>{st.value}</p>
                <span className="staff-help">{st.sub}</span>
              </article>
            </Link>
          </div>
        ))}
      </div>

      {/* row 1: fixtures + right alerts */}
      <div className="row g-4 mb-4">
        <section className="col-xl-7" aria-labelledby="fixtures-title">
          <article className="staff-card h-100">
            <div className="staff-card__header">
              <h3 id="fixtures-title">Matchday {w.matchdayPlayed} fixtures</h3>
              <Link className="section__link" href="/league/calendar">View calendar</Link>
            </div>
            <div className="staff-card__body">
              <ul className="match-list">
                {w.matches.map((m) => (
                  <li key={m.id}>
                    <MatchRow match={m} />
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </section>

        <div className="col-xl-5" style={{ display: "grid", gap: "1.5rem", alignContent: "start" }}>
          {/* Results pending */}
          <article className="staff-card">
            <div className="staff-card__header">
              <h3>Results pending</h3>
              <Link className="section__link" href="/league/matchday">View all</Link>
            </div>
            <div className="staff-card__body">
              {resultPending.length === 0 ? (
                <div className="staff-empty">
                  <strong>All results in.</strong> No referee reports outstanding.
                </div>
              ) : (
                <ul className="staff-list">
                  {resultPending.map((m) => (
                    <li key={m.id} className="staff-list__item">
                      <div>
                        <strong>{ClubBrand.nameFor(m.homeCode)} v {ClubBrand.nameFor(m.awayCode)}</strong>
                        <small>{m.displayTime} · {m.referee}</small>
                      </div>
                      <span className="staff-status staff-status--completed">Pending</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </article>

          {/* Squads missing */}
          <article className="staff-card">
            <div className="staff-card__header">
              <h3>Squads not submitted</h3>
              <Link className="section__link" href="/league/matchday">View all</Link>
            </div>
            <div className="staff-card__body">
              {squadsMissing.length === 0 ? (
                <div className="staff-empty">
                  <strong>Every club has submitted.</strong>
                </div>
              ) : (
                <ul className="staff-list">
                  {squadsMissing.map((m) => {
                    const missingClub = !m.squadHome
                      ? ClubBrand.nameFor(m.homeCode)
                      : ClubBrand.nameFor(m.awayCode);
                    return (
                      <li key={m.id} className="staff-list__item">
                        <div>
                          <strong>{missingClub}</strong>
                          <small>{ClubBrand.nameFor(m.homeCode)} v {ClubBrand.nameFor(m.awayCode)}, {m.displayTime}</small>
                        </div>
                        <span className="staff-status staff-status--rejected">Missing</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </article>
        </div>
      </div>

      {/* row 2: top scorers + discipline + postponed */}
      <div className="row g-4">
        <div className="col-xl-4">
          <article className="staff-card h-100">
            <div className="staff-card__header">
              <h3>Top scorers</h3>
              <Link className="section__link" href="/league/standings">Full table</Link>
            </div>
            <div className="staff-card__body">
              <ul className="staff-list">
                {w.scorers.map((s) => (
                  <li key={s.playerName} className="staff-list__item">
                    <div>
                      <strong>{s.playerName}</strong>
                      <small>{ClubBrand.nameFor(s.code)}</small>
                    </div>
                    <span className="score-chip">{s.goals}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </div>

        <div className="col-xl-4">
          <article className="staff-card h-100">
            <div className="staff-card__header">
              <h3>Discipline watch</h3>
              <Link className="section__link" href="/league/reports">View report</Link>
            </div>
            <div className="staff-card__body">
              <ul className="staff-list">
                {w.discipline.map((d) => (
                  <li key={d.playerName} className="staff-list__item">
                    <div>
                      <strong>{d.playerName}</strong>
                      <small>{ClubBrand.nameFor(d.code)} · {d.yellow} yellow{d.red > 0 ? `, ${d.red} red` : ""}</small>
                    </div>
                    <span className={`staff-status ${d.suspended ? "staff-status--rejected" : "staff-status--warn"}`}>
                      {d.suspended ? "Suspended" : "At risk"}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </div>

        <div className="col-xl-4">
          <article className="staff-card h-100">
            <div className="staff-card__header">
              <h3>Postponed matches</h3>
            </div>
            <div className="staff-card__body">
              {postponed.length === 0 ? (
                <div className="staff-empty">
                  <strong>Nothing postponed.</strong>
                </div>
              ) : (
                <ul className="staff-list">
                  {postponed.map((m) => (
                    <li key={m.id} className="staff-list__item">
                      <div>
                        <strong>{ClubBrand.nameFor(m.homeCode)} v {ClubBrand.nameFor(m.awayCode)}</strong>
                        <small>{m.postponeReason}</small>
                      </div>
                      <span className="staff-status staff-status--rejected">Postponed</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </article>
        </div>
      </div>
    </StaffShell>
  );
}
