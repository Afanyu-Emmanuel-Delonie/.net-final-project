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
  const postponed = w.matches.filter((m) => m.status === "Postponed");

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
      <div className="staff-page-header">
        <div>
          <h2>Good morning, Alice</h2>
          <p>
            {w.seasonName} season, matchday {w.matchdayPlayed} of {w.totalMatchdays}.
          </p>
        </div>
        <Link className="btn-ffms btn-ffms-green" href="/league/matchday">
          Open matchday control
        </Link>
      </div>

      <div className="row g-4">
        <section className="col-xl-7" aria-labelledby="next-md-title">
          <article className="staff-card">
            <div className="staff-card__header">
              <h3 id="next-md-title">Matchday {w.matchdayPlayed} fixtures</h3>
              <Link className="section__link" href="/league/calendar">
                View calendar
              </Link>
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

        <div className="col-xl-5" style={{ display: "grid", gap: "1.5rem" }}>
          <article className="staff-card">
            <div className="staff-card__header">
              <h3>Waiting for referees</h3>
            </div>
            <div className="staff-card__body">
              {resultPending.length === 0 ? (
                <div className="staff-empty">
                  <strong>No results waiting.</strong> Every finished match this matchday has a result in.
                </div>
              ) : (
                <ul className="staff-list">
                  {resultPending.map((m) => (
                    <li key={m.id} className="staff-list__item">
                      <div>
                        <strong>
                          {ClubBrand.nameFor(m.homeCode)} v {ClubBrand.nameFor(m.awayCode)}
                        </strong>
                        <small>
                          {m.displayTime} · {m.referee}
                        </small>
                      </div>
                      <span className="staff-status staff-status--completed">Result pending</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </article>

          <article className="staff-card">
            <div className="staff-card__header">
              <h3>Squads not submitted</h3>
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
                          <small>
                            {ClubBrand.nameFor(m.homeCode)} v {ClubBrand.nameFor(m.awayCode)}, {m.displayTime}
                          </small>
                        </div>
                        <span className="staff-status staff-status--rejected">Squad missing</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </article>

          <article className="staff-card">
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
                        <strong>
                          {ClubBrand.nameFor(m.homeCode)} v {ClubBrand.nameFor(m.awayCode)}
                        </strong>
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
