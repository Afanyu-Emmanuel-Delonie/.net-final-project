"use client";

import React, { useState } from "react";
import Link from "next/link";
import { StaffShell } from "@/components/staff/StaffShell";
import { RefereeNavigation } from "@/components/staff/RefereeNavigation";
import { useRefereeWorkspace } from "@/lib/hooks/useRefereeWorkspace";
import { RefereesApi } from "@/lib/api/referees";
import { ApiError } from "@/lib/api/client";
import { RefereeRecord } from "@/types";

export default function RefereeRosterPage() {
  const { workspace: w, loading, error, reload } = useRefereeWorkspace();
  const referees = w.referees;
  const [certFilter, setCertFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [suspendTarget, setSuspendTarget] = useState<RefereeRecord | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const setStatus = async (id: string, status: "Active" | "Inactive" | "Suspended") => {
    setBusyId(id);
    setActionError(null);
    try {
      await RefereesApi.setStatus(id, status);
      setSuspendTarget(null);
      await reload();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Could not update this referee's status.");
    } finally {
      setBusyId(null);
    }
  };

  const filtered = referees.filter((r) => {
    if (certFilter && r.certification !== certFilter) return false;
    if (statusFilter && r.status !== statusFilter) return false;
    if (search && !r.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const getInitials = (name: string) => {
    const parts = name.split(" ");
    return parts.length >= 2 ? `${parts[0][0]}${parts[1][0]}` : name.slice(0, 2);
  };

  if (loading || error) {
    return (
      <StaffShell requiredRoles={["RefereeManager"]} pageTitle="Referee roster" eyebrow="FFMS referee manager" roleLabel="Referee manager" navigation={<RefereeNavigation />}>
        <div className="staff-empty"><strong>{error ?? "Loading roster…"}</strong></div>
      </StaffShell>
    );
  }

  return (
    <StaffShell
      requiredRoles={["RefereeManager"]}
      pageTitle="Referee roster"
      eyebrow="FFMS referee manager"
      roleLabel="Referee manager"
      navigation={<RefereeNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>Referee roster</h2>
          <p>Qualified match officials registered with FERWAFA for the 2026/27 season.</p>
        </div>
        <Link className="btn-ffms btn-ffms-green" href="/referee-manager/register">
          Register a referee
        </Link>
      </div>

      <div className="row g-2 align-items-end mb-3">
        <div className="col-auto">
          <label className="form-label" htmlFor="cert-filter">
            Certification
          </label>
          <select
            className="form-select form-select-sm"
            id="cert-filter"
            value={certFilter}
            onChange={(e) => setCertFilter(e.target.value)}
          >
            <option value="">All certifications</option>
            <option value="National">National</option>
            <option value="Regional">Regional</option>
            <option value="Local">Local</option>
          </select>
        </div>
        <div className="col-auto">
          <label className="form-label" htmlFor="status-filter">
            Status
          </label>
          <select
            className="form-select form-select-sm"
            id="status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Suspended">Suspended</option>
          </select>
        </div>
        <div className="col-auto">
          <label className="form-label" htmlFor="ref-search">
            Search
          </label>
          <input
            className="form-control form-control-sm"
            id="ref-search"
            type="search"
            placeholder="Referee name"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {(certFilter || statusFilter || search) && (
          <div className="col-auto">
            <button
              className="btn btn-sm btn-outline-secondary"
              type="button"
              onClick={() => {
                setCertFilter("");
                setStatusFilter("");
                setSearch("");
              }}
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {actionError && <div className="alert alert-danger">{actionError}</div>}

      <section className="staff-card">
        <div className="staff-table-wrap">
          <table className="table staff-table">
            <thead>
              <tr>
                <th scope="col">Referee</th>
                <th scope="col">Certification</th>
                <th scope="col">Status</th>
                <th scope="col">Matches</th>
                <th scope="col">Next assignment</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id}>
                  <th scope="row">
                    <span className="club-cell">
                      <span className="person-avatar">{getInitials(r.name)}</span>
                      <div>
                        <strong>{r.name}</strong>
                        <small className="d-block text-muted">{r.phone}</small>
                      </div>
                    </span>
                  </th>
                  <td>
                    <span
                      className={`badge ${
                        r.certification === "National"
                          ? "bg-success"
                          : r.certification === "Regional"
                          ? "bg-secondary"
                          : "bg-light text-dark"
                      }`}
                    >
                      {r.certification}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`staff-status ${
                        r.status === "Active"
                          ? "staff-status--approved"
                          : r.status === "Suspended"
                          ? "staff-status--rejected"
                          : "staff-status--pending"
                      }`}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td>{r.matchesThisSeason}</td>
                  <td>
                    <span className="small">{r.nextMatchday}</span>
                  </td>
                  <td>
                    <div className="d-flex flex-wrap gap-2">
                      <Link
                        className="btn btn-sm btn-outline-primary"
                        href={`/referee-manager/referee/${r.id}`}
                      >
                        View record
                      </Link>
                      {r.status === "Active" && (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => setSuspendTarget(r)}
                          disabled={busyId === r.id}
                        >
                          Suspend
                        </button>
                      )}
                      {r.status !== "Active" && (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-success"
                          onClick={() => setStatus(r.id, "Active")}
                          disabled={busyId === r.id}
                        >
                          {busyId === r.id ? "Saving…" : "Reactivate"}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {suspendTarget && (
        <div
          style={{ position: "fixed", inset: 0, zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(15,23,42,.55)", padding: "1rem" }}
          onClick={() => setSuspendTarget(null)}
        >
          <div
            style={{ width: "100%", maxWidth: 400, borderRadius: "var(--ffms-radius)", background: "var(--ffms-white)", boxShadow: "0 24px 48px rgba(15,23,42,.2)", padding: "1.5rem" }}
            role="dialog" aria-modal="true" aria-labelledby="suspend-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="suspend-modal-title" style={{ margin: "0 0 .4rem", fontSize: "1rem", fontWeight: 700 }}>
              Suspend {suspendTarget.name}?
            </h3>
            <p className="text-muted small" style={{ margin: "0 0 1.25rem" }}>
              They will no longer be assignable to any match until reactivated.
            </p>
            <div style={{ display: "flex", gap: ".75rem", justifyContent: "flex-end" }}>
              <button type="button" className="btn-ffms btn-ffms-outline" onClick={() => setSuspendTarget(null)}>Cancel</button>
              <button
                type="button"
                className="btn-ffms btn-ffms-danger"
                onClick={() => setStatus(suspendTarget.id, "Suspended")}
                disabled={busyId === suspendTarget.id}
              >
                {busyId === suspendTarget.id ? "Suspending…" : "Suspend referee"}
              </button>
            </div>
          </div>
        </div>
      )}
    </StaffShell>
  );
}
