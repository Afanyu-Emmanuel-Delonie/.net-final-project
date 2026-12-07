"use client";

import React, { useState } from "react";
import { StaffShell } from "@/components/staff/StaffShell";
import { RefereeNavigation } from "@/components/staff/RefereeNavigation";
import { useRefereeWorkspace } from "@/lib/hooks/useRefereeWorkspace";
import { IconSearch, IconX } from "@/components/staff/icons";

type CellState = "available" | "assigned";

function cellLabel(c: CellState) {
  return c === "assigned" ? "Assigned" : "Available";
}

function cellClass(c: CellState) {
  return c === "assigned" ? "avail-cell avail-cell--assigned" : "avail-cell avail-cell--available";
}

function certClass(cert: string) {
  if (cert === "National") return "cert-badge cert-badge--national";
  if (cert === "Regional") return "cert-badge cert-badge--regional";
  return "cert-badge";
}

function statusClass(status: string) {
  if (status === "Active") return "staff-status--approved";
  if (status === "Suspended") return "staff-status--rejected";
  return "staff-status--pending";
}

export default function RefereeAvailabilityPage() {
  const { workspace: w, loading, error } = useRefereeWorkspace();
  const [search, setSearch] = useState("");

  if (loading || error) {
    return (
      <StaffShell requiredRoles={["RefereeManager"]} pageTitle="Availability" eyebrow="FFMS referee manager" roleLabel="Referee manager" navigation={<RefereeNavigation />}>
        <div className="staff-empty"><strong>{error ?? "Loading availability…"}</strong></div>
      </StaffShell>
    );
  }

  const getReferee = (id: string) => w.referees.find((r) => r.id === id);

  const filtered = w.availability.filter((row) => {
    if (!search) return true;
    const name = getReferee(row.refereeId)?.name ?? "";
    return name.toLowerCase().includes(search.toLowerCase());
  });

  const summaries = w.matchdayLabels.map((_, ci) => ({
    available: w.availability.filter((r) => r.cells[ci] === "available").length,
    assigned: w.availability.filter((r) => r.cells[ci] === "assigned").length,
  }));

  return (
    <StaffShell
      requiredRoles={["RefereeManager"]}
      pageTitle="Availability"
      eyebrow="FFMS referee manager"
      roleLabel="Referee manager"
      navigation={<RefereeNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>Availability matrix</h2>
          <p>Who&apos;s assigned across the next few matchdays, derived from real officiating assignments.</p>
        </div>
      </div>

      {w.matchdayLabels.length === 0 ? (
        <div className="staff-empty"><strong>No fixtures scheduled yet.</strong></div>
      ) : (
        <>
          <div className="row g-3 mb-4">
            {w.matchdayLabels.map((lbl, i) => (
              <div key={i} className="col-md-4">
                <div className="staff-card staff-card__body" style={{ padding: "1rem" }}>
                  <p style={{ margin: "0 0 .65rem", fontFamily: "var(--ffms-font-display)", fontWeight: 700, fontSize: ".875rem" }}>
                    {lbl}
                  </p>
                  <div style={{ display: "flex", gap: ".5rem", flexWrap: "wrap" }}>
                    <span className="avail-cell avail-cell--available" style={{ minWidth: 0, gap: ".3rem" }}>
                      {summaries[i].available} available
                    </span>
                    <span className="avail-cell avail-cell--assigned" style={{ minWidth: 0, gap: ".3rem" }}>
                      {summaries[i].assigned} assigned
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="staff-card">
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
              <div style={{ display: "flex", gap: ".5rem", flexWrap: "wrap", alignItems: "center" }}>
                <span style={{ fontSize: ".78rem", color: "var(--ffms-muted)", fontWeight: 600, marginRight: ".25rem" }}>Legend:</span>
                <span className="avail-cell avail-cell--available" style={{ fontSize: ".72rem", padding: ".15rem .5rem" }}>Available</span>
                <span className="avail-cell avail-cell--assigned" style={{ fontSize: ".72rem", padding: ".15rem .5rem" }}>Assigned</span>
              </div>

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
                <button type="button" className="staff-filter-bar__clear" style={{ margin: 0 }} onClick={() => setSearch("")}>
                  <IconX size={13} /> Clear
                </button>
              )}
            </div>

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
                    filtered.map((row) => {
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
                          {row.cells.map((cell, cIdx) => (
                            <td key={cIdx} style={{ textAlign: "center", verticalAlign: "middle" }}>
                              <span className={cellClass(cell)} style={{ fontWeight: 700 }}>
                                {cellLabel(cell)}
                              </span>
                            </td>
                          ))}
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </StaffShell>
  );
}
