"use client";

import React from "react";
import { StaffShell } from "@/components/staff/StaffShell";
import { LeagueNavigation } from "@/components/staff/LeagueNavigation";
import { useLeagueWorkspace } from "@/lib/hooks/useLeagueWorkspace";
import { Crest } from "@/components/Crest";
import { ClubBrand } from "@/lib/brand";

export default function StandingsPage() {
  const { workspace: w, loading, error } = useLeagueWorkspace();
  const standings = w.standings;

  if (loading || error) {
    return (
      <StaffShell requiredRoles={["League"]} pageTitle="Standings" eyebrow="FFMS league manager" roleLabel="League manager" navigation={<LeagueNavigation />}>
        <div className="staff-empty"><strong>{error ?? "Loading standings…"}</strong></div>
      </StaffShell>
    );
  }

  return (
    <StaffShell
      requiredRoles={["League"]}
      pageTitle="Standings"
      eyebrow="FFMS league manager"
      roleLabel="League manager"
      navigation={<LeagueNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>League standings</h2>
          <p>
            Rwanda Premier League {w.seasonName} · After matchday {w.matchdayPlayed} of {w.totalMatchdays}.
          </p>
        </div>
      </div>

      <section className="staff-card">
        <div className="staff-table-wrap">
          <table className="table staff-table standings">
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">Club</th>
                <th scope="col">P</th>
                <th scope="col">W</th>
                <th scope="col">D</th>
                <th scope="col">L</th>
                <th scope="col">GF</th>
                <th scope="col">GA</th>
                <th scope="col">GD</th>
                <th scope="col">Pts</th>
                <th scope="col">Form</th>
              </tr>
            </thead>
            <tbody>
              {standings.map((row) => (
                <tr key={row.code}>
                  <td>{row.position}</td>
                  <th scope="row">
                    <span className="club-cell">
                      <Crest code={row.code} />
                      {ClubBrand.nameFor(row.code)}
                    </span>
                  </th>
                  <td>{row.played}</td>
                  <td>{row.won}</td>
                  <td>{row.drawn}</td>
                  <td>{row.lost}</td>
                  <td>{row.goalsFor}</td>
                  <td>{row.goalsAgainst}</td>
                  <td>{row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}</td>
                  <td>
                    <strong>{row.points}</strong>
                  </td>
                  <td>
                    <div className="d-flex gap-1">
                      {row.form.split("").map((resultChar, idx) => (
                        <span
                          key={idx}
                          className={`badge ${
                            resultChar === "W"
                              ? "bg-success"
                              : resultChar === "D"
                              ? "bg-secondary"
                              : "bg-danger"
                          }`}
                          style={{ width: "20px", textAlign: "center" }}
                        >
                          {resultChar}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </StaffShell>
  );
}
