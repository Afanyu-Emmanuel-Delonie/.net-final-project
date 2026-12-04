"use client";

import React, { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { StaffShell } from "@/components/staff/StaffShell";
import { AdminNavigation } from "@/components/staff/AdminNavigation";
import { demoAdminWorkspace } from "@/lib/services/adminWorkspaceService";
import { PlayerRegistration, TransferRequest } from "@/types";
import { IconCheck, IconX } from "@/components/staff/icons";

function ApprovalsContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") === "transfers" ? "transfers" : "players";

  const [activeTab, setActiveTab] = useState<"players" | "transfers">(initialTab);
  const [registrations, setRegistrations] = useState<PlayerRegistration[]>(demoAdminWorkspace.registrations);
  const [transfers, setTransfers] = useState<TransferRequest[]>(demoAdminWorkspace.transfers);

  // Filters
  const [clubFilter, setClubFilter] = useState("");
  const [windowFilter, setWindowFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const clubs = Array.from(new Set(registrations.map((r) => r.club))).sort();
  const windows = Array.from(new Set(demoAdminWorkspace.windows.map((w) => w.category)));

  const handleApprovePlayer = (id: string) => {
    setRegistrations((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: "Approved" } : r))
    );
  };

  const handleRejectPlayer = (id: string) => {
    setRegistrations((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: "Rejected" } : r))
    );
  };

  const handleApproveTransfer = (id: string) => {
    setTransfers((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: "Approved" } : t))
    );
  };

  const handleRejectTransfer = (id: string) => {
    setTransfers((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: "Rejected" } : t))
    );
  };

  // Filtered lists
  const filteredRegistrations = registrations.filter((r) => {
    if (clubFilter && r.club !== clubFilter) return false;
    if (windowFilter && r.window !== windowFilter) return false;
    if (statusFilter && r.status !== statusFilter) return false;
    if (searchTerm && !r.playerName.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  const filteredTransfers = transfers.filter((t) => {
    if (statusFilter && t.status !== statusFilter) return false;
    if (searchTerm && !t.playerName.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  return (
    <StaffShell
      pageTitle="Approval queue"
      eyebrow="FFMS federation admin"
      roleLabel="Federation admin"
      userName="Jean Claude Niyonzima"
      userRole="Federation admin"
      userInitials="JN"
      navigation={<AdminNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>Approval queue</h2>
          <p>Review player registrations and transfer applications for Rwandan clubs.</p>
        </div>
      </div>

      <ul className="nav nav-tabs mb-3" role="tablist">
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === "players" ? "active" : ""}`}
            type="button"
            onClick={() => setActiveTab("players")}
          >
            Player registrations{" "}
            <span className="staff-help">
              ({registrations.filter((r) => r.status === "Pending").length})
            </span>
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === "transfers" ? "active" : ""}`}
            type="button"
            onClick={() => setActiveTab("transfers")}
          >
            Transfers{" "}
            <span className="staff-help">
              ({transfers.filter((t) => t.status === "Pending").length})
            </span>
          </button>
        </li>
      </ul>

      {/* FILTER BAR */}
      <div className="row g-2 align-items-end mb-3">
        {activeTab === "players" && (
          <>
            <div className="col-auto">
              <label className="form-label" htmlFor="f-club">
                Club
              </label>
              <select
                className="form-select form-select-sm"
                id="f-club"
                value={clubFilter}
                onChange={(e) => setClubFilter(e.target.value)}
              >
                <option value="">All clubs</option>
                {clubs.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-auto">
              <label className="form-label" htmlFor="f-window">
                Window
              </label>
              <select
                className="form-select form-select-sm"
                id="f-window"
                value={windowFilter}
                onChange={(e) => setWindowFilter(e.target.value)}
              >
                <option value="">All windows</option>
                {windows.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}
        <div className="col-auto">
          <label className="form-label" htmlFor="f-status">
            Status
          </label>
          <select
            className="form-select form-select-sm"
            id="f-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
        <div className="col-auto">
          <label className="form-label" htmlFor="f-search">
            Search
          </label>
          <input
            className="form-control form-control-sm"
            id="f-search"
            type="search"
            placeholder="Player name"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        {(clubFilter || windowFilter || statusFilter || searchTerm) && (
          <div className="col-auto">
            <button
              className="btn btn-sm btn-outline-secondary"
              type="button"
              onClick={() => {
                setClubFilter("");
                setWindowFilter("");
                setStatusFilter("");
                setSearchTerm("");
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* PLAYERS TAB */}
      {activeTab === "players" && (
        <section className="staff-card">
          <div className="staff-table-wrap">
            <table className="table staff-table">
              <thead>
                <tr>
                  <th scope="col">Player</th>
                  <th scope="col">Club</th>
                  <th scope="col">Window</th>
                  <th scope="col">Submitted</th>
                  <th scope="col">Waiting</th>
                  <th scope="col">Compliance</th>
                  <th scope="col">Status</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRegistrations.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-4 text-muted">
                      No registrations match your filter.
                    </td>
                  </tr>
                ) : (
                  filteredRegistrations.map((r) => (
                    <tr key={r.id}>
                      <th scope="row">
                        <div>
                          <strong>{r.playerName}</strong>
                          <small className="d-block text-muted">
                            {r.position} · {r.dateOfBirth} {r.isForeign ? "· Foreign" : ""}
                          </small>
                        </div>
                      </th>
                      <td>{r.club}</td>
                      <td>{r.window}</td>
                      <td>{r.submitted}</td>
                      <td>{r.waiting}</td>
                      <td>
                        <div className="d-flex flex-column gap-1 small">
                          <span className={`d-inline-flex align-items-center gap-1 ${r.hasContract ? "text-success" : "text-danger"}`}>
                            {r.hasContract ? <IconCheck size={14} /> : <IconX size={14} />}
                            {r.hasContract ? "Contract" : "No contract"}
                          </span>
                          <span className={`d-inline-flex align-items-center gap-1 ${r.hasMedical ? "text-success" : "text-danger"}`}>
                            {r.hasMedical ? <IconCheck size={14} /> : <IconX size={14} />}
                            {r.hasMedical ? "Medical" : "No medical"}
                          </span>
                          <span className={`d-inline-flex align-items-center gap-1 ${r.hasInsurance ? "text-success" : "text-danger"}`}>
                            {r.hasInsurance ? <IconCheck size={14} /> : <IconX size={14} />}
                            {r.hasInsurance ? "Insurance" : "No insurance"}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span
                          className={`staff-status ${
                            r.status === "Approved"
                              ? "staff-status--approved"
                              : r.status === "Rejected"
                              ? "staff-status--rejected"
                              : "staff-status--pending"
                          }`}
                        >
                          {r.status}
                        </span>
                      </td>
                      <td>
                        {r.status === "Pending" ? (
                          <div className="d-flex gap-2">
                            <button
                              type="button"
                              className="btn btn-sm btn-primary"
                              onClick={() => handleApprovePlayer(r.id)}
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => handleRejectPlayer(r.id)}
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-muted small">Completed</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TRANSFERS TAB */}
      {activeTab === "transfers" && (
        <section className="staff-card">
          <div className="staff-table-wrap">
            <table className="table staff-table">
              <thead>
                <tr>
                  <th scope="col">Player</th>
                  <th scope="col">From</th>
                  <th scope="col">To</th>
                  <th scope="col">Type</th>
                  <th scope="col">Submitted</th>
                  <th scope="col">Quota checks</th>
                  <th scope="col">Status</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransfers.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-4 text-muted">
                      No transfer requests match your filter.
                    </td>
                  </tr>
                ) : (
                  filteredTransfers.map((t) => (
                    <tr key={t.id}>
                      <th scope="row">
                        <strong>{t.playerName}</strong>
                      </th>
                      <td>{t.fromClub}</td>
                      <td>{t.toClub}</td>
                      <td>{t.kind}</td>
                      <td>{t.submitted}</td>
                      <td>
                        <div className="small">
                          <div>
                            Loans from club: {t.sameClubLoanCount} / 3{" "}
                            {t.sameClubLoanCount > 3 && <strong className="text-danger">(Limit exceeded)</strong>}
                          </div>
                          <div>Total club loans: {t.clubLoanCount} / 6</div>
                          {t.loanMonths && (
                            <div>
                              Duration: {t.loanMonths} mo{" "}
                              {t.loanMonths > 12 && <strong className="text-danger">(&gt;12mo limit)</strong>}
                            </div>
                          )}
                        </div>
                      </td>
                      <td>
                        <span
                          className={`staff-status ${
                            t.status === "Approved"
                              ? "staff-status--approved"
                              : t.status === "Rejected"
                              ? "staff-status--rejected"
                              : "staff-status--pending"
                          }`}
                        >
                          {t.status}
                        </span>
                      </td>
                      <td>
                        {t.status === "Pending" ? (
                          <div className="d-flex gap-2">
                            <button
                              type="button"
                              className="btn btn-sm btn-primary"
                              onClick={() => handleApproveTransfer(t.id)}
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => handleRejectTransfer(t.id)}
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-muted small">Completed</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </StaffShell>
  );
}

export default function ApprovalsPage() {
  return (
    <Suspense fallback={<div className="p-4 text-center">Loading approvals...</div>}>
      <ApprovalsContent />
    </Suspense>
  );
}
