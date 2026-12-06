"use client";

import React, { useState } from "react";
import { StaffShell } from "@/components/staff/StaffShell";
import { RefereeNavigation } from "@/components/staff/RefereeNavigation";
import { demoRefereeWorkspace } from "@/lib/services/refereeWorkspaceService";
import { AvailabilityRow } from "@/types";
import { IconSearch, IconX } from "@/components/staff/icons";

type CellState = "available" | "assigned" | "unavailable";

const CYCLE: Record<CellState, CellState> = {
  available:   "unavailable",
  unavailable: "available",
  assigned:    "assigned", // assigned is set by the system — clicking does nothing
};

function cellLabel(c: CellState) {
  if (c === "available")   return "Available";
  if (c === "assigned")    return "Assigned";
  return "Unavailable";
}

function cellClass(c: CellState) {
  if (c === "available")   return "avail-cell avail-cell--available";
  if (c === "assigned")    return "avail-cell avail-cell--assigned";
  return "avail-cell avail-cell--unavailable";
}

function certClass(cert: string) {
  if (cert === "FIFA-listed") return "cert-badge cert-badge--fifa";
  if (cert === "National")    return "cert-badge cert-badge--national";
  return "cert-badge cert-badge--regional";
}

function statusClass(status: string) {
  if (status === "Active")      return "staff-status--approved";
  if (status === "Unavailable") return "staff-status--rejected";
  return "staff-status--pending";
}

export default function RefereeAvailabilityPage() {
  const w = demoRefereeWorkspace;
  const [availability, setAvailability] = useState<AvailabilityRow[]>(w.availability);
  const [search, setSearch] = useState("");

  const getReferee = (id: string) => w.referees.find((r) => r.id === id);

  const toggleCell = (rowIndex: number, cellIndex: number) => {
    setAvailability((prev) => {
      const next = [...prev];
      const row  = { ...next[rowIndex], cells: [...next[rowIndex].cells] };
      const cur  = row.cells[cellIndex] as CellState;
      if (cur === "assigned") return prev; // can't toggle assigned
      row.cells[cellIndex] = CYCLE[cur];
      next[rowIndex] = row;
      return next;
    });
  };

  const filtered = availability.filter((row) => {
    if (!search) return true;
    const name = getReferee(row.refereeId)?.name ?? "";
    return name.toLowerCase().includes(search.toLowerCase());
  });

  // per-matchday summary counts
  const summaries = w.matchdayLabels.map((_, ci) => ({
    available:   availability.filter((r) => r.cells[ci] === "available").length,
    assigned:    availability.filter((r) => r.cells[ci] === "assigned").length,
    unavailable: availability.filter((r) => r.cells[ci] === "unavailable").length,
  }));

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
          <h2>Availability matrix</h2>
          <p>Upcoming matchday availability across the referee panel. Click a cell to toggle.</p>
        </div>
      </div>

      {/* Per-matchday summary cards */}
      <div className="row g-3 mb-4">
        {w.matchdayLabels.map((lbl, i) => (
          <div key={i} className="col-md-4">
            <div className="staff-card staff-card__body" style={{ padding: "1rem" }}>
              <p
                style={{
                  margin: "0 0 .65rem",
                  fontFamily: "var(--ffms-font-display)",
                  fontWeight: 700,
                  fontSize: ".875rem",
                }}
              >
                {lbl}
              </p>
              <div style={{ display: "flex", gap: ".5rem", flexWrap: "wrap" }}>
                <span className="avail-cell avail-cell--available" style={{ minWidth: 0, gap: ".3rem" }}>
                  {summaries[i].available} available
                </span>
                <span className="avail-cell avail-cell--assigned" style={{ minWidth: 0, gap: ".3rem" }}>
                  {summaries[i].assigned} assigned
                </span>
                <span className="avail-cell avail-cell--unavailable" style={{ minWidth: 0, gap: ".3rem" }}>
                  {summaries[i].unavailable} unavailable
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="staff-card">
        {/* Toolbar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: ".75rem",
            padding: ".75rem 1rem",
            borderBottom: "1px solid var(--ffms-line)",
          }}
        >
          {/* Legend */}
          <div style={{ display: "flex", gap: ".5rem", flexWrap: "wrap", alignItems: "center" }}>
            <span style={{ fontSize: ".78rem", color: "var(--ffms-muted)", fontWeight: 600, marginRight: ".25rem" }}>Legend:</span>
            <span className="avail-cell avail-cell--available"  style={{ fontSize: ".72rem", padding: ".15rem .5rem" }}>Available</span>
            <span className="avail-cell avail-cell--assigned"   style={{ fontSize: ".72rem", padding: ".15rem .5rem" }}>Assigned</span>
            <span className="avail-cell avail-cell--unavailable" style={{ fontSize: ".72rem", padding: ".15rem .5rem" }}>Unavailable</span>
          </div>

          {/* Search */}
          <label className="staff-filter-bar__search" htmlFor="av-search" style={{ margin: 0, maxWidth: 220 }}>
            <IconSearch size={15} />
            <input
              id="av-search"
              type="search"
              placeholder="Search referee"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          {search && (
            <button
              type="button"
              className="staff-filter-bar__clear"
              style={{ margin: 0 }}
              onClick={() => setSearch("")}
            >
              <IconX size={13} /> Clear
            </button>
          )}
        </div>

        {/* Matrix table */}
        <div className="staff-table-wrap">
          <table className="table staff-table">
            <thead>
              <tr>
                <th scope="col" style={{ minWidth: 200 }}>Referee</th>
                {w.matchdayLabels.map((lbl, i) => (
                  <th key={i} scope="col" style={{ minWidth: 130, textAlign: "center" }}>
                    {lbl}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={w.matchdayLabels.length + 1}>
                    <div className="staff-empty">
                      <strong>No referees found</strong>
                      Try adjusting your search.
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((row, rIdx) => {
                  const ref = getReferee(row.refereeId);
                  return (
                    <tr key={row.refereeId}>
                      <th scope="row">
                        <div className="staff-table__name">
                          <span className="staff-table__name-primary">{ref?.name ?? row.refereeId}</span>
                          <span style={{ display: "flex", gap: ".3rem", marginTop: ".25rem", flexWrap: "wrap" }}>
                            {ref && (
                              <span className={certClass(ref.certification)} style={{ fontSize: ".68rem", padding: ".1rem .45rem" }}>
                                {ref.certification}
                              </span>
                            )}
                            {ref && (
                              <span className={`staff-status ${statusClass(ref.status)}`} style={{ fontSize: ".68rem", padding: ".1rem .45rem" }}>
                                {ref.status}
                              </span>
                            )}
                          </span>
                        </div>
                      </th>
                      {row.cells.map((cell, cIdx) => {
                        const c = cell as CellState;
                        const isAssigned = c === "assigned";
                        return (
                          <td key={cIdx} style={{ textAlign: "center", verticalAlign: "middle" }}>
                            <button
                              type="button"
                              className={cellClass(c)}
                              style={{
                                border: "none",
                                cursor: isAssigned ? "default" : "pointer",
                                fontWeight: 700,
                                transition: "opacity .12s ease",
                              }}
                              onClick={() => toggleCell(
                                availability.findIndex((r) => r.refereeId === row.refereeId),
                                cIdx
                              )}
                              title={isAssigned ? "Assigned by system" : "Click to toggle"}
                              aria-label={`${ref?.name} — ${w.matchdayLabels[cIdx]}: ${cellLabel(c)}`}
                            >
                              {cellLabel(c)}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </StaffShell>
  );
}
