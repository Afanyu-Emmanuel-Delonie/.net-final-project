"use client";

import React from "react";
import { StaffShell } from "@/components/staff/StaffShell";
import { LeagueNavigation } from "@/components/staff/LeagueNavigation";
import { useLeagueWorkspace } from "@/lib/hooks/useLeagueWorkspace";
import { Crest } from "@/components/Crest";
import { ClubBrand } from "@/lib/brand";

export default function SeasonSetupPage() {
  const { workspace: w, loading, error } = useLeagueWorkspace();
  const licensedCount = w.seasonClubs.filter((c) => c.licensed).length;

  if (loading || error) {
    return (
      <StaffShell requiredRoles={["League"]} pageTitle="Season setup" eyebrow="FFMS league manager" roleLabel="League manager" navigation={<LeagueNavigation />}>
        <div className="staff-empty"><strong>{error ?? "Loading season setup…"}</strong></div>
      </StaffShell>
    );
  }

  return (
    <StaffShell
      requiredRoles={["League"]}
      pageTitle="Season setup"
      eyebrow="FFMS league manager"
      roleLabel="League manager"
      navigation={<LeagueNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>Season setup &amp; validation</h2>
          <p>
            Rwanda Premier League {w.seasonName} · {licensedCount} of {w.seasonClubs.length} clubs eligible.
          </p>
        </div>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-md-4">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Eligible clubs</p>
            <p className="staff-stat__value text-success">{licensedCount}</p>
            <span className="staff-help">Fully licensed by FERWAFA</span>
          </div>
        </div>
        <div className="col-md-4">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Pending / Ineligible</p>
            <p className="staff-stat__value text-danger">{w.seasonClubs.length - licensedCount}</p>
            <span className="staff-help">Action required before kickoff</span>
          </div>
        </div>
        <div className="col-md-4">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Total matchdays</p>
            <p className="staff-stat__value">{w.totalMatchdays}</p>
            <span className="staff-help">Round 1 &amp; Round 2</span>
          </div>
        </div>
      </div>

      <section className="staff-card">
        <div className="staff-card__header">
          <h3>Participating club license status</h3>
        </div>
        <div className="staff-table-wrap">
          <table className="table staff-table">
            <thead>
              <tr>
                <th scope="col">Club</th>
                <th scope="col">Eligibility</th>
                <th scope="col">Notes / Reason</th>
              </tr>
            </thead>
            <tbody>
              {w.seasonClubs.map((club) => (
                <tr key={club.code}>
                  <th scope="row">
                    <span className="club-cell">
                      <Crest code={club.code} />
                      {ClubBrand.nameFor(club.code)}
                    </span>
                  </th>
                  <td>
                    <span
                      className={`staff-status ${
                        club.licensed ? "staff-status--approved" : "staff-status--rejected"
                      }`}
                    >
                      {club.licensed ? "Eligible" : "Ineligible"}
                    </span>
                  </td>
                  <td>
                    {club.reason ? (
                      <span className="text-danger small">{club.reason}</span>
                    ) : (
                      <span className="text-muted small">License valid for {w.seasonName}</span>
                    )}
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
