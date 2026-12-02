"use client";

import React, { useState } from "react";
import Link from "next/link";
import { StaffShell } from "@/components/staff/StaffShell";
import { RefereeNavigation } from "@/components/staff/RefereeNavigation";
import { demoRefereeWorkspace } from "@/lib/services/refereeWorkspaceService";
import { RefereeRecord } from "@/types";

export default function RefereeRosterPage() {
  const [referees] = useState<RefereeRecord[]>(demoRefereeWorkspace.referees);
  const [certFilter, setCertFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");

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

  return (
    <StaffShell
      pageTitle="Referee roster"
      eyebrow="FFMS referee manager"
      roleLabel="Referee manager"
      userName="Patrick Sendegeya"
      userRole="Referee manager"
      userInitials="PS"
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
            <option value="FIFA-listed">FIFA-listed</option>
            <option value="National">National</option>
            <option value="Regional">Regional</option>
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
            <option value="Unavailable">Unavailable</option>
            <option value="Pending">Pending</option>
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

      <section className="staff-card">
        <div className="staff-table-wrap">
          <table className="table staff-table">
            <thead>
              <tr>
                <th scope="col">Referee</th>
                <th scope="col">Certification</th>
                <th scope="col">Status</th>
                <th scope="col">Matches</th>
                <th scope="col">Cards (Y/R)</th>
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
                        r.certification === "FIFA-listed"
                          ? "bg-primary"
                          : r.certification === "National"
                          ? "bg-success"
                          : "bg-secondary"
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
                          : r.status === "Unavailable"
                          ? "staff-status--rejected"
                          : "staff-status--pending"
                      }`}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td>{r.matchesThisSeason}</td>
                  <td>
                    <span className="badge bg-warning text-dark me-1">{r.yellowCards}</span>
                    <span className="badge bg-danger">{r.redCards}</span>
                  </td>
                  <td>
                    <span className="small">{r.nextMatchday}</span>
                  </td>
                  <td>
                    <Link
                      className="btn btn-sm btn-outline-primary"
                      href={`/referee-manager/referee/${r.id}`}
                    >
                      View record
                    </Link>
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
