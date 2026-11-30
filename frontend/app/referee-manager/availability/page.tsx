"use client";

import React, { useState } from "react";
import { StaffShell } from "@/components/staff/StaffShell";
import { RefereeNavigation } from "@/components/staff/RefereeNavigation";
import { demoRefereeWorkspace } from "@/lib/services/refereeWorkspaceService";

export default function RefereeAvailabilityPage() {
  const w = demoRefereeWorkspace;
  const [availability, setAvailability] = useState(w.availability);

  const getRefereeName = (id: string) => {
    return w.referees.find((r) => r.id === id)?.name || id;
  };

  const toggleCell = (rowIndex: number, cellIndex: number) => {
    setAvailability((prev) => {
      const next = [...prev];
      const row = { ...next[rowIndex], cells: [...next[rowIndex].cells] };
      const current = row.cells[cellIndex];
      row.cells[cellIndex] =
        current === "available"
          ? "assigned"
          : current === "assigned"
          ? "unavailable"
          : "available";
      next[rowIndex] = row;
      return next;
    });
  };

  return (
    <StaffShell
      pageTitle="Availability"
      eyebrow="FFMS referee manager"
      roleLabel="Referee manager"
      userName="Patrick Sendegeya"
      userRole="Referee manager"
      userInitials="PS"
      navigation={<RefereeNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>Referee availability matrix</h2>
          <p>Upcoming matchday availability and scheduling status.</p>
        </div>
      </div>

      <div className="d-flex gap-3 mb-3">
        <span className="badge bg-success">Available</span>
        <span className="badge bg-primary">Assigned to match</span>
        <span className="badge bg-danger">Unavailable</span>
      </div>

      <section className="staff-card">
        <div className="staff-table-wrap">
          <table className="table staff-table">
            <thead>
              <tr>
                <th scope="col">Referee</th>
                {w.matchdayLabels.map((lbl, i) => (
                  <th key={i} scope="col">
                    {lbl}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {availability.map((row, rIdx) => (
                <tr key={row.refereeId}>
                  <th scope="row">
                    <strong>{getRefereeName(row.refereeId)}</strong>
                  </th>
                  {row.cells.map((cell, cIdx) => (
                    <td key={cIdx}>
                      <button
                        type="button"
                        className={`btn btn-sm w-100 ${
                          cell === "available"
                            ? "btn-outline-success"
                            : cell === "assigned"
                            ? "btn-primary"
                            : "btn-outline-danger"
                        }`}
                        onClick={() => toggleCell(rIdx, cIdx)}
                        title="Click to toggle status"
                      >
                        {cell === "available"
                          ? "Available"
                          : cell === "assigned"
                          ? "Assigned"
                          : "Unavailable"}
                      </button>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </StaffShell>
  );
}
