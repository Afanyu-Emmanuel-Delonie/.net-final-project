import React from "react";
import Link from "next/link";
import { StaffShell } from "@/components/staff/StaffShell";
import { ClubNavigation } from "@/components/staff/ClubNavigation";
import { demoClubWorkspace } from "@/lib/services/clubWorkspaceService";

export default function SquadPage() {
  const w = demoClubWorkspace;
  const players = w.players;

  const u21Count = players.filter((p) => p.u21).length;
  const foreignCount = players.filter((p) => p.foreign).length;

  return (
    <StaffShell
      pageTitle="Squad"
      eyebrow="FFMS club manager"
      roleLabel="Club manager"
      userName="Diane Uwimana"
      userRole="Club manager, Rayon Sports"
      userInitials="DU"
      navigation={<ClubNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>Senior squad</h2>
          <p>
            {players.length} registered players ({u21Count} Under-21, {foreignCount} foreign).
          </p>
        </div>
        <Link className="btn-ffms btn-ffms-green" href="/club/register">
          Register a player
        </Link>
      </div>

      <section className="staff-card">
        <div className="staff-table-wrap">
          <table className="table staff-table">
            <thead>
              <tr>
                <th scope="col">Player</th>
                <th scope="col">Position</th>
                <th scope="col">Nationality</th>
                <th scope="col">Status</th>
                <th scope="col">Contract until</th>
                <th scope="col">Apps</th>
                <th scope="col">Goals</th>
                <th scope="col">Cards (Y/R)</th>
                <th scope="col">License ID</th>
              </tr>
            </thead>
            <tbody>
              {players.map((p) => (
                <tr key={p.id}>
                  <th scope="row">
                    <strong>{p.name}</strong>
                    {p.u21 && <span className="badge bg-info text-dark ms-2">U21</span>}
                  </th>
                  <td>{p.position}</td>
                  <td>
                    <span>{p.nationality}</span>
                    {p.foreign && <span className="badge bg-secondary ms-1">Foreign</span>}
                  </td>
                  <td>
                    <span
                      className={`staff-status ${
                        p.status === "Active"
                          ? "staff-status--approved"
                          : p.status === "Injured"
                          ? "staff-status--warn"
                          : "staff-status--rejected"
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td>{p.contractEnd}</td>
                  <td>{p.appearances}</td>
                  <td>{p.goals}</td>
                  <td>
                    <span className="badge bg-warning text-dark me-1">{p.yellowCards}</span>
                    <span className="badge bg-danger">{p.redCards}</span>
                  </td>
                  <td>
                    <span className="font-monospace small">{p.licenseNumber}</span>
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
