"use client";

import React, { useState } from "react";
import { StaffShell } from "@/components/staff/StaffShell";
import { ClubNavigation } from "@/components/staff/ClubNavigation";
import { demoClubWorkspace } from "@/lib/services/clubWorkspaceService";
import { ClubTransferRequest } from "@/types";
import { IconSearch, IconX } from "@/components/staff/icons";

type Tab = "all" | "incoming" | "outgoing";

function statusClass(status: string) {
  if (status === "Approved") return "staff-status--approved";
  if (status === "Rejected") return "staff-status--rejected";
  if (status === "Action needed") return "staff-status--warn";
  return "staff-status--pending";
}

function directionBadge(direction: "Incoming" | "Outgoing") {
  return direction === "Incoming"
    ? { label: "Incoming", cls: "staff-status--scheduled" }
    : { label: "Outgoing", cls: "staff-status--completed" };
}

export default function ClubTransfersPage() {
  const [transfers, setTransfers] = useState<ClubTransferRequest[]>(
    demoClubWorkspace.transfers
  );
  const [tab, setTab] = useState<Tab>("all");
  const [search, setSearch] = useState("");
  const [movementFilter, setMovementFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [playerName, setPlayerName] = useState("");
  const [movement, setMovement] = useState("Transfer in");
  const [otherClub, setOtherClub] = useState("");

  const filtered = transfers.filter((t) => {
    if (tab === "incoming" && t.direction !== "Incoming") return false;
    if (tab === "outgoing" && t.direction !== "Outgoing") return false;
    if (movementFilter && t.movement !== movementFilter) return false;
    if (search && !t.playerName.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const counts = {
    all: transfers.length,
    incoming: transfers.filter((t) => t.direction === "Incoming").length,
    outgoing: transfers.filter((t) => t.direction === "Outgoing").length,
  };

  const hasFilters = search || movementFilter;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!playerName.trim() || !otherClub.trim()) return;
    const newReq: ClubTransferRequest = {
      id: `t-${Date.now()}`,
      playerName: playerName.trim(),
      movement,
      otherClub: otherClub.trim(),
      status: "Pending FERWAFA",
      direction: movement.includes("in") ? "Incoming" : "Outgoing",
    };
    setTransfers((prev) => [newReq, ...prev]);
    setModalOpen(false);
    setPlayerName("");
    setOtherClub("");
    setMovement("Transfer in");
  };

  return (
    <StaffShell
      pageTitle="Transfers & loans"
      eyebrow="FFMS club manager"
      roleLabel="Club manager"
      userName="Diane Uwimana"
      userRole="Club manager, Rayon Sports"
      userInitials="DU"
      navigation={<ClubNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>Transfers &amp; loans</h2>
          <p>Track player movements and submit new transfer requests to FERWAFA.</p>
        </div>
        <button
          className="btn-ffms btn-ffms-green"
          type="button"
          onClick={() => setModalOpen(true)}
        >
          + New request
        </button>
      </div>

      {/* Quota cards */}
      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-lg-3">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Loans out</p>
            <p className="staff-stat__value">
              {demoClubWorkspace.loanPlayersOut}
              <span style={{ fontSize: "1rem", fontWeight: 400, color: "var(--ffms-muted)" }}>
                {" "}/ {demoClubWorkspace.loanLimit}
              </span>
            </p>
            <span className="staff-help">Max {demoClubWorkspace.loanLimit} loans out</span>
          </div>
        </div>
        <div className="col-sm-6 col-lg-3">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">From {demoClubWorkspace.sameClubLoanName}</p>
            <p className="staff-stat__value">
              {demoClubWorkspace.sameClubLoanCount}
              <span style={{ fontSize: "1rem", fontWeight: 400, color: "var(--ffms-muted)" }}>
                {" "}/ {demoClubWorkspace.sameClubLoanLimit}
              </span>
            </p>
            <span className="staff-help">Max {demoClubWorkspace.sameClubLoanLimit} from same club</span>
          </div>
        </div>
        <div className="col-sm-6 col-lg-3">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Pending decisions</p>
            <p className="staff-stat__value">
              {transfers.filter((t) => t.status === "Pending FERWAFA" || t.status === "Awaiting their response").length}
            </p>
            <span className="staff-help">Awaiting FERWAFA or club</span>
          </div>
        </div>
        <div className="col-sm-6 col-lg-3">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Action needed</p>
            <p className="staff-stat__value" style={{ color: transfers.filter((t) => t.status === "Action needed").length > 0 ? "#8A5A00" : undefined }}>
              {transfers.filter((t) => t.status === "Action needed").length}
            </p>
            <span className="staff-help">Requires your response</span>
          </div>
        </div>
      </div>

      {/* Tabs + filter bar */}
      <div className="staff-card">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: ".5rem",
            padding: ".75rem 1rem",
            borderBottom: "1px solid var(--ffms-line)",
          }}
        >
          <div className="pill-tabs">
            {(["all", "incoming", "outgoing"] as Tab[]).map((t) => (
              <button
                key={t}
                type="button"
                className={tab === t ? "is-active" : ""}
                onClick={() => setTab(t)}
              >
                {t.charAt(0).toUpperCase() + t.slice(1)}
                <span style={{ marginLeft: ".35rem", opacity: .7 }}>({counts[t]})</span>
              </button>
            ))}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: ".5rem", flexWrap: "wrap" }}>
            <label
              className="staff-filter-bar__search"
              htmlFor="tr-search"
              style={{ margin: 0, flex: "1 1 180px" }}
            >
              <IconSearch size={15} />
              <input
                id="tr-search"
                type="search"
                placeholder="Search player"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
            <select
              className="staff-filter-select"
              aria-label="Filter by movement type"
              value={movementFilter}
              onChange={(e) => setMovementFilter(e.target.value)}
            >
              <option value="">All types</option>
              <option value="Transfer in">Transfer in</option>
              <option value="Transfer out">Transfer out</option>
              <option value="Loan in">Loan in</option>
              <option value="Loan in request">Loan in request</option>
              <option value="Loan out">Loan out</option>
            </select>
            {hasFilters && (
              <button
                type="button"
                className="staff-filter-bar__clear"
                style={{ margin: 0 }}
                onClick={() => { setSearch(""); setMovementFilter(""); }}
              >
                <IconX size={13} /> Clear
              </button>
            )}
          </div>
        </div>

        <div className="staff-table-wrap">
          <table className="table staff-table">
            <thead>
              <tr>
                <th scope="col">Player</th>
                <th scope="col">Type</th>
                <th scope="col">Club</th>
                <th scope="col">Direction</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <div className="staff-empty">
                      <strong>No transfers found</strong>
                      {hasFilters ? "Try adjusting your filters." : "No transfer requests yet."}
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((t) => {
                  const dir = directionBadge(t.direction);
                  return (
                    <tr key={t.id}>
                      <th scope="row">
                        <span className="staff-table__name-primary">{t.playerName}</span>
                      </th>
                      <td>{t.movement}</td>
                      <td>{t.otherClub}</td>
                      <td>
                        <span className={`staff-status ${dir.cls}`}>{dir.label}</span>
                      </td>
                      <td>
                        <span className={`staff-status ${statusClass(t.status)}`}>
                          {t.status}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div
          className="staff-modal-backdrop"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="staff-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="tr-modal-title"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: 460 }}
          >
            <h3 id="tr-modal-title">New transfer request</h3>
            <p style={{ color: "var(--ffms-muted)", fontSize: ".875rem", margin: "0 0 1rem" }}>
              This will be submitted to FERWAFA for approval.
            </p>
            <form onSubmit={handleSubmit}>
              <div className="form-field">
                <label htmlFor="tr-player">Player name</label>
                <input
                  id="tr-player"
                  type="text"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder="e.g. Jean-Paul Mugisha"
                  required
                />
              </div>
              <div className="form-field">
                <label htmlFor="tr-move">Movement type</label>
                <select
                  id="tr-move"
                  value={movement}
                  onChange={(e) => setMovement(e.target.value)}
                >
                  <option value="Transfer in">Transfer in</option>
                  <option value="Transfer out">Transfer out</option>
                  <option value="Loan in">Loan in</option>
                  <option value="Loan out">Loan out</option>
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="tr-club">Other club / Free agent</label>
                <input
                  id="tr-club"
                  type="text"
                  value={otherClub}
                  onChange={(e) => setOtherClub(e.target.value)}
                  placeholder="e.g. Police FC or Free agent"
                  required
                />
              </div>
              <div className="staff-modal__actions">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-ffms btn-ffms-green"
                  style={{ fontSize: ".875rem" }}
                  disabled={!playerName.trim() || !otherClub.trim()}
                >
                  Submit to FERWAFA
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </StaffShell>
  );
}
