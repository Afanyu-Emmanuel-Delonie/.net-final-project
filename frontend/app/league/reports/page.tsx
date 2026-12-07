"use client";

import React from "react";
import { StaffShell } from "@/components/staff/StaffShell";
import { LeagueNavigation } from "@/components/staff/LeagueNavigation";
import { useLeagueWorkspace } from "@/lib/hooks/useLeagueWorkspace";
import { Crest } from "@/components/Crest";
import { ClubBrand } from "@/lib/brand";

export default function ReportsPage() {
  const { workspace: w, loading, error } = useLeagueWorkspace();

  if (loading || error) {
    return (
      <StaffShell requiredRoles={["League"]} pageTitle="Reports" eyebrow="FFMS league manager" roleLabel="League manager" navigation={<LeagueNavigation />}>
        <div className="staff-empty"><strong>{error ?? "Loading reports…"}</strong></div>
      </StaffShell>
    );
  }

  const leader = w.scorers[0];
  const maxGoals = leader?.goals ?? 0;
  const totalLeagueGoals = w.standings.reduce((sum, s) => sum + s.goalsFor, 0);

  // A player is suspended on their 3rd, 6th, 9th... yellow card of the season (same rule the backend enforces).
  const disciplineRows = w.discipline.map((d) => {
    const remaining = d.suspended ? 0 : 3 - (d.yellow % 3 === 0 ? 3 : d.yellow % 3);
    const cycleProgress = ((d.yellow % 3) / 3) * 100;
    return { ...d, remaining, cycleProgress };
  });

  const suspendedCount = disciplineRows.filter((d) => d.suspended).length;
  const atRiskCount = disciplineRows.filter((d) => !d.suspended && d.remaining === 1).length;

  const stats = [
    { label: "Golden Boot leader", value: String(maxGoals), sub: leader ? `${leader.playerName} · ${ClubBrand.nameFor(leader.code)}` : "No goals yet", color: "#0B6E4F" },
    { label: "Goals scored", value: String(totalLeagueGoals), sub: `across ${w.matchdayPlayed} matchdays`, color: "#00A1DE" },
    { label: "Suspended now", value: String(suspendedCount), sub: "cannot be named in a squad", color: "#B3261E" },
    { label: "One yellow from a ban", value: String(atRiskCount), sub: "next booking triggers a suspension", color: "#92600A" },
  ];

  return (
    <StaffShell
      requiredRoles={["League"]}
      pageTitle="Reports"
      eyebrow="FFMS league manager"
      roleLabel="League manager"
      navigation={<LeagueNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>League statistics &amp; reports</h2>
          <p>
            Golden Boot race and discipline watchlist for Rwanda Premier League {w.seasonName},
            through matchday {w.matchdayPlayed}.
          </p>
        </div>
      </div>

      <div className="row g-3 mb-4">
        {stats.map((st) => (
          <div key={st.label} className="col-6 col-md-3">
            <article className="staff-card staff-stat">
              <p className="staff-stat__label">{st.label}</p>
              <p className="staff-stat__value" style={{ color: st.color }}>{st.value}</p>
              <span className="staff-help">{st.sub}</span>
            </article>
          </div>
        ))}
      </div>

      <div className="row g-4">
        <div className="col-lg-7">
          <section className="staff-card">
            <div className="staff-card__header">
              <h3>Golden Boot race</h3>
              <span className="staff-help">Goals this season</span>
            </div>
            <div className="staff-card__body">
              {w.scorers.length === 0 ? (
                <div className="staff-empty"><strong>No goals recorded yet.</strong></div>
              ) : (
                <div>
                  {w.scorers.map((s, idx) => (
                    <div key={s.playerName} className="report-row">
                      <span className={`report-row__rank ${idx === 0 ? "report-row__rank--lead" : ""}`}>{idx + 1}</span>
                      <Crest code={s.code} size="sm" />
                      <div className="report-row__body">
                        <div className="report-row__top">
                          <strong>{s.playerName}</strong>
                          <span className="report-row__value">{s.goals}</span>
                        </div>
                        <p className="report-row__club">{ClubBrand.nameFor(s.code)}</p>
                        <div className="rule-meter__bar">
                          <i style={{ width: `${(s.goals / maxGoals) * 100}%`, background: ClubBrand.colorFor(s.code) }} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="col-lg-5">
          <section className="staff-card">
            <div className="staff-card__header">
              <h3>Discipline watchlist</h3>
              <span className="staff-help">Bookings &amp; suspensions</span>
            </div>
            <div className="staff-card__body">
              {disciplineRows.length === 0 ? (
                <div className="staff-empty"><strong>No bookings recorded yet.</strong></div>
              ) : (
                <div>
                  {disciplineRows.map((d) => (
                    <div key={d.playerName} className="report-row">
                      <Crest code={d.code} size="sm" />
                      <div className="report-row__body">
                        <div className="report-row__top">
                          <strong>{d.playerName}</strong>
                          {d.suspended ? (
                            <span className="staff-status staff-status--rejected">Suspended</span>
                          ) : d.remaining === 1 ? (
                            <span className="staff-status staff-status--warn">1 from a ban</span>
                          ) : (
                            <span className="staff-status staff-status--completed">{d.remaining} from a ban</span>
                          )}
                        </div>
                        <p className="report-row__club">
                          {ClubBrand.nameFor(d.code)} · {d.yellow} yellow{d.red > 0 ? ` · ${d.red} red` : ""}
                        </p>
                        {!d.suspended && (
                          <div className="rule-meter__bar">
                            <i style={{ width: `${d.cycleProgress}%`, background: d.remaining === 1 ? "#FAD201" : "#0B6E4F" }} />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </StaffShell>
  );
}
