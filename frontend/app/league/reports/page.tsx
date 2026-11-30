import React from "react";
import { StaffShell } from "@/components/staff/StaffShell";
import { LeagueNavigation } from "@/components/staff/LeagueNavigation";
import { demoLeagueWorkspace } from "@/lib/services/leagueWorkspaceService";
import { Crest } from "@/components/Crest";
import { ClubBrand } from "@/lib/brand";

export default function ReportsPage() {
  const w = demoLeagueWorkspace;

  return (
    <StaffShell
      pageTitle="Reports"
      eyebrow="FFMS league manager"
      roleLabel="League manager"
      userName="Alice Uwase"
      userRole="League manager"
      userInitials="AU"
      navigation={<LeagueNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>League statistics &amp; reports</h2>
          <p>
            Scoring race and discipline records for Rwanda Premier League {w.seasonName}.
          </p>
        </div>
      </div>

      <div className="row g-4">
        {/* TOP SCORERS */}
        <div className="col-lg-6">
          <section className="staff-card">
            <div className="staff-card__header">
              <h3>Top goal scorers (Golden Boot)</h3>
            </div>
            <div className="staff-table-wrap">
              <table className="table staff-table">
                <thead>
                  <tr>
                    <th scope="col">#</th>
                    <th scope="col">Player</th>
                    <th scope="col">Club</th>
                    <th scope="col">Goals</th>
                  </tr>
                </thead>
                <tbody>
                  {w.scorers.map((s, idx) => (
                    <tr key={s.playerName}>
                      <td>{idx + 1}</td>
                      <th scope="row">
                        <strong>{s.playerName}</strong>
                      </th>
                      <td>
                        <span className="club-cell">
                          <Crest code={s.code} size="sm" />
                          {ClubBrand.nameFor(s.code)}
                        </span>
                      </td>
                      <td>
                        <span className="fs-5 fw-bold font-monospace text-success">{s.goals}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* DISCIPLINE */}
        <div className="col-lg-6">
          <section className="staff-card">
            <div className="staff-card__header">
              <h3>Discipline &amp; suspensions</h3>
            </div>
            <div className="staff-table-wrap">
              <table className="table staff-table">
                <thead>
                  <tr>
                    <th scope="col">Player</th>
                    <th scope="col">Club</th>
                    <th scope="col">Yellow</th>
                    <th scope="col">Red</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {w.discipline.map((d) => (
                    <tr key={d.playerName}>
                      <th scope="row">
                        <strong>{d.playerName}</strong>
                      </th>
                      <td>
                        <span className="club-cell">
                          <Crest code={d.code} size="sm" />
                          {ClubBrand.nameFor(d.code)}
                        </span>
                      </td>
                      <td>
                        <span className="badge bg-warning text-dark">{d.yellow}</span>
                      </td>
                      <td>
                        <span className="badge bg-danger">{d.red}</span>
                      </td>
                      <td>
                        <span
                          className={`staff-status ${
                            d.suspended ? "staff-status--rejected" : "staff-status--approved"
                          }`}
                        >
                          {d.suspended ? "Suspended" : "Eligible"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </StaffShell>
  );
}
