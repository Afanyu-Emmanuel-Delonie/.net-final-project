"use client";

import React from "react";
import Link from "next/link";
import { StaffShell } from "@/components/staff/StaffShell";
import { LeagueNavigation } from "@/components/staff/LeagueNavigation";
import { MatchRow } from "@/components/MatchRow";
import { Crest } from "@/components/Crest";
import { useLeagueWorkspace } from "@/lib/hooks/useLeagueWorkspace";
import { ClubBrand } from "@/lib/brand";
import {
  GoalsPerMatchdayChart,
  SeasonResultsDonut,
  PointsProgressionChart,
} from "@/components/staff/DashboardCharts";
import { useAuth } from "@/lib/auth/AuthContext";

export default function LeagueDashboardPage() {
  const { user } = useAuth();
  const { workspace: w, loading, error } = useLeagueWorkspace();

  if (loading || error) {
    return (
      <StaffShell requiredRoles={["League"]} pageTitle="Dashboard" eyebrow="FFMS league manager" roleLabel="League manager" navigation={<LeagueNavigation />}>
        <div className="staff-empty"><strong>{error ?? "Loading dashboard…"}</strong></div>
      </StaffShell>
    );
  }

  const resultPending  = w.matches.filter((m) => m.status === "Result pending");
  const squadsMissing  = w.matches.filter((m) => !m.squadHome || !m.squadAway);
  const postponed      = w.matches.filter((m) => m.status === "Postponed");
  const inPlay         = w.matches.filter((m) => m.status === "In play");
  const finished       = w.matches.filter((m) => m.status === "Finished");
  const needsAttentionCount = postponed.length + squadsMissing.length + resultPending.length;

  const totalWon   = w.standings.reduce((s, r) => s + r.won,   0);
  const totalDrawn = w.standings.reduce((s, r) => s + r.drawn, 0);
  const totalLost  = w.standings.reduce((s, r) => s + r.lost,  0);
  const seasonWon   = Math.round(totalWon   / 2);
  const seasonDrawn = Math.round(totalDrawn / 2);
  const seasonLost  = Math.round(totalLost  / 2);

  const standings = w.standings;
  const topZoneSize        = Math.min(3, standings.length);
  const relegationZoneSize = standings.length > topZoneSize ? Math.min(3, standings.length - topZoneSize) : 0;
  const relegationStart    = standings.length - relegationZoneSize;

  const stats = [
    { label: "Current matchday", value: w.matchdayPlayed,     sub: `of ${w.totalMatchdays} matchdays`, href: "/league/matchday", color: "#0B6E4F" },
    { label: "Live now",         value: inPlay.length,        sub: "matches in play",                  href: "/league/matchday", color: "#00A1DE" },
    { label: "Results pending",  value: resultPending.length, sub: "awaiting referee report",          href: "/league/matchday", color: "#92600A" },
    { label: "Squads missing",   value: squadsMissing.length, sub: "clubs yet to submit",              href: "/league/matchday", color: "#B3261E" },
  ];

  return (
    <StaffShell
      requiredRoles={["League"]}
      pageTitle="Dashboard"
      eyebrow="FFMS league manager"
      roleLabel="League manager"
      navigation={<LeagueNavigation />}
    >
      {/* page header */}
      <div className="staff-page-header" style={{ marginBottom: "1rem" }}>
        <div>
          <h2 style={{ fontSize: "1.1rem", marginBottom: ".2rem" }}>Good morning, {user?.displayName ?? "there"}</h2>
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
          <div key={st.label} className="col-6 col-md-3">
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

      {/* charts row */}
      <div className="row g-4 mb-4">
        <div className="col-md-6 col-lg-5">
          <article className="staff-card">
            <div className="staff-card__header">
              <h3>Goals per matchday</h3>
              <span className="staff-help">Season {w.seasonName}</span>
            </div>
            <div className="staff-card__body">
              <GoalsPerMatchdayChart />
            </div>
          </article>
        </div>
        <div className="col-md-6 col-lg-4">
          <article className="staff-card">
            <div className="staff-card__header">
              <h3>Season results</h3>
              <span className="staff-help">All matches</span>
            </div>
            <div className="staff-card__body">
              <SeasonResultsDonut won={seasonWon} drawn={seasonDrawn} lost={seasonLost} />
            </div>
          </article>
        </div>
        <div className="col-md-12 col-lg-3">
          <article className="staff-card">
            <div className="staff-card__header">
              <h3>Season at a glance</h3>
            </div>
            <div className="staff-card__body">
              <ul className="staff-list">
                <li className="staff-list__item">
                  <div><strong>Matches played</strong><small>This season</small></div>
                  <span className="score-chip">{finished.length + inPlay.length}</span>
                </li>
                <li className="staff-list__item">
                  <div><strong>Goals scored</strong><small>All clubs</small></div>
                  <span className="score-chip">{w.standings.reduce((s, r) => s + r.goalsFor, 0)}</span>
                </li>
                <li className="staff-list__item">
                  <div><strong>Postponements</strong><small>This season</small></div>
                  <span className="score-chip" style={{ background: "#FDF1D6", color: "#8A5A00" }}>{postponed.length}</span>
                </li>
                <li className="staff-list__item">
                  <div><strong>Licensed clubs</strong><small>This season</small></div>
                  <span className="score-chip" style={{ background: "rgba(11,110,79,.12)", color: "#0B6E4F" }}>
                    {w.seasonClubs.filter((c) => c.licensed).length}
                  </span>
                </li>
              </ul>
            </div>
          </article>
        </div>
      </div>

      {/* points progression */}
      <div className="row g-4 mb-4">
        <div className="col-12">
          <article className="staff-card">
            <div className="staff-card__header">
              <h3>Points progression — top 3 clubs</h3>
              <Link className="section__link" href="/league/standings">Full standings</Link>
            </div>
            <div className="staff-card__body">
              <PointsProgressionChart />
            </div>
          </article>
        </div>
      </div>

      {/* main grid: 70% left | 30% right */}
      <div className="row g-4">

        {/* left 70% — standings + fixtures */}
        <div className="col-lg-8 d-flex flex-column gap-4">

          <section aria-labelledby="standings-title">
            <article className="staff-card">
              <div className="staff-card__header">
                <h3 id="standings-title">League standings</h3>
                <Link className="section__link" href="/league/standings">Full table</Link>
              </div>
              <div className="staff-card__body" style={{ padding: 0 }}>
                <div className="st2-wrap" style={{ border: "none", borderRadius: 0 }}>
                  <div className="st2-cols">
                    <span className="st2-cols__pos">#</span>
                    <span className="st2-cols__club">Club</span>
                    <span><abbr title="Played">P</abbr></span>
                    <span><abbr title="Won">W</abbr></span>
                    <span><abbr title="Drawn">D</abbr></span>
                    <span><abbr title="Lost">L</abbr></span>
                    <span className="st2-hide-sm"><abbr title="Goals For">GF</abbr></span>
                    <span className="st2-hide-sm"><abbr title="Goals Against">GA</abbr></span>
                    <span><abbr title="Goal Difference">GD</abbr></span>
                    <span className="st2-cols__pts"><abbr title="Points">Pts</abbr></span>
                  </div>
                  {standings.map((row, i) => {
                    const isTop = i < topZoneSize;
                    const isRel = relegationZoneSize > 0 && i >= relegationStart;
                    const zoneClass = isTop ? "st2-row--caf" : isRel ? "st2-row--rel" : "";
                    return (
                      <React.Fragment key={row.code}>
                        {i === topZoneSize && (
                          <div className="st2-divider">Continental qualification zone above</div>
                        )}
                        {relegationZoneSize > 0 && i === relegationStart && i !== topZoneSize && (
                          <div className="st2-divider st2-divider--rel">Relegation zone below</div>
                        )}
                        <div className={`st2-row ${zoneClass} ${row.position === 1 ? "st2-row--leader" : ""}`}>
                          <span className="st2-row__pos">{row.position}</span>
                          <span className="st2-row__club">
                            <Crest code={row.code} />
                            <span className="st2-row__name">{ClubBrand.nameFor(row.code)}</span>
                            <span className="st2-row__code">{row.code}</span>
                          </span>
                          <span>{row.played}</span>
                          <span>{row.won}</span>
                          <span>{row.drawn}</span>
                          <span>{row.lost}</span>
                          <span className="st2-hide-sm">{row.goalsFor}</span>
                          <span className="st2-hide-sm">{row.goalsAgainst}</span>
                          <span className={row.goalDifference > 0 ? "st2-gd--pos" : row.goalDifference < 0 ? "st2-gd--neg" : ""}>
                            {row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}
                          </span>
                          <span className="st2-row__pts">{row.points}</span>
                        </div>
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>
            </article>
          </section>

          <article className="staff-card">
            <div className="staff-card__header">
              <h3>Matchday {w.matchdayPlayed} fixtures</h3>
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

        </div>

        {/* right 30% — needs attention + top scorers + discipline */}
        <div className="col-lg-4 d-flex flex-column gap-4">

          <article className="staff-card">
            <div className="staff-card__header">
              <h3>Needs attention</h3>
              <Link className="section__link" href="/league/matchday">View all</Link>
            </div>
            <div className="staff-card__body">
              {needsAttentionCount === 0 ? (
                <div className="staff-empty">
                  <strong>All clear.</strong> Every squad, result and fixture is in order.
                </div>
              ) : (
                <ul className="staff-list">
                  {postponed.map((m) => (
                    <li key={`post-${m.id}`} className="staff-list__item">
                      <div>
                        <strong>{m.homeCode} v {m.awayCode}</strong>
                        <small>{m.postponeReason}</small>
                      </div>
                      <span className="staff-status staff-status--rejected">Postponed</span>
                    </li>
                  ))}
                  {squadsMissing.map((m) => {
                    const missingCode = !m.squadHome ? m.homeCode : m.awayCode;
                    return (
                      <li key={`squad-${m.id}`} className="staff-list__item">
                        <div>
                          <strong>{missingCode} — no squad</strong>
                          <small>{m.homeCode} v {m.awayCode} · {m.displayTime}</small>
                        </div>
                        <span className="staff-status staff-status--rejected">No squad</span>
                      </li>
                    );
                  })}
                  {resultPending.map((m) => (
                    <li key={`res-${m.id}`} className="staff-list__item">
                      <div>
                        <strong>{m.homeCode} v {m.awayCode}</strong>
                        <small>{m.displayTime}{m.referee ? ` · ${m.referee}` : ""}</small>
                      </div>
                      <span className="staff-status staff-status--completed">No result</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </article>

          <article className="staff-card">
            <div className="staff-card__header">
              <h3>Top scorers</h3>
              <Link className="section__link" href="/league/standings">Full table</Link>
            </div>
            <div className="staff-card__body">
              <ul className="staff-list">
                {w.scorers.map((s, i) => (
                  <li key={s.playerName} className="staff-list__item">
                    <div style={{ display: "flex", alignItems: "center", gap: ".6rem", minWidth: 0 }}>
                      <span style={{
                        display: "grid", placeItems: "center", flexShrink: 0,
                        width: "1.5rem", height: "1.5rem", borderRadius: "50%",
                        background: i === 0 ? "#FAD201" : "var(--ffms-surface)",
                        color: i === 0 ? "var(--ffms-ink)" : "var(--ffms-muted)",
                        fontSize: ".7rem", fontWeight: 700,
                      }}>{i + 1}</span>
                      <div style={{ minWidth: 0 }}>
                        <strong>{s.playerName}</strong>
                        <small>{ClubBrand.nameFor(s.code)}</small>
                      </div>
                    </div>
                    <span className="score-chip">{s.goals}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>

          <article className="staff-card">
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
                      <small>{ClubBrand.nameFor(d.code)} · {d.yellow}Y{d.red > 0 ? ` ${d.red}R` : ""}</small>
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
      </div>
    </StaffShell>
  );
}
