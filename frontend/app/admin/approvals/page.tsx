"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { StaffShell } from "@/components/staff/StaffShell";
import { AdminNavigation } from "@/components/staff/AdminNavigation";
import { demoAdminWorkspace } from "@/lib/services/adminWorkspaceService";
import { PlayerRegistration, TransferRequest } from "@/types";
import { IconCheck, IconChevronLeft, IconChevronRight, IconSearch, IconX } from "@/components/staff/icons";

function waitingLevel(waiting: string) {
  const days = parseInt(waiting, 10) || 0;
  if (days >= 5) return "staff-waiting--urgent";
  if (days >= 3) return "staff-waiting--warn";
  return "staff-waiting--ok";
}

const PAGE_SIZE = 5;

function PaginationBar({
  page,
  totalItems,
  onPageChange,
}: {
  page: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  if (totalItems === 0) return null;

  const start = (current - 1) * PAGE_SIZE + 1;
  const end = Math.min(current * PAGE_SIZE, totalItems);

  return (
    <div className="staff-pagination">
      <span className="staff-pagination__info">
        Showing {start}–{end} of {totalItems}
      </span>
      <div className="staff-pagination__controls">
        <button
          type="button"
          className="staff-icon-btn staff-icon-btn--nav"
          disabled={current <= 1}
          onClick={() => onPageChange(current - 1)}
          title="Previous page"
          aria-label="Previous page"
        >
          <IconChevronLeft size={16} />
        </button>
        <span className="staff-pagination__page">
          Page {current} of {totalPages}
        </span>
        <button
          type="button"
          className="staff-icon-btn staff-icon-btn--nav"
          disabled={current >= totalPages}
          onClick={() => onPageChange(current + 1)}
          title="Next page"
          aria-label="Next page"
        >
          <IconChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}

function FilterBar({
  showPlayerFilters,
  clubs,
  windows,
  clubFilter,
  setClubFilter,
  windowFilter,
  setWindowFilter,
  statusFilter,
  setStatusFilter,
  searchTerm,
  setSearchTerm,
  onClear,
}: {
  showPlayerFilters: boolean;
  clubs: string[];
  windows: string[];
  clubFilter: string;
  setClubFilter: (value: string) => void;
  windowFilter: string;
  setWindowFilter: (value: string) => void;
  statusFilter: string;
  setStatusFilter: (value: string) => void;
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  onClear: () => void;
}) {
  return (
    <div className="staff-filter-bar">
      <label className="staff-filter-bar__search" htmlFor="f-search">
        <IconSearch size={16} />
        <input
          id="f-search"
          type="search"
          placeholder="Search player name"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </label>

      <div className="staff-filter-bar__selects">
        {showPlayerFilters && (
          <>
            <select
              className="staff-filter-select"
              id="f-club"
              aria-label="Filter by club"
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
            <select
              className="staff-filter-select"
              id="f-window"
              aria-label="Filter by window"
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
          </>
        )}
        <select
          className="staff-filter-select"
          id="f-status"
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All statuses</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      {(clubFilter || windowFilter || statusFilter || searchTerm) && (
        <button className="staff-filter-bar__clear" type="button" onClick={onClear}>
          <IconX size={14} />
          Clear filters
        </button>
      )}
    </div>
  );
}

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

  // Pagination
  const [playerPage, setPlayerPage] = useState(1);
  const [transferPage, setTransferPage] = useState(1);

  useEffect(() => {
    setPlayerPage(1);
    setTransferPage(1);
  }, [clubFilter, windowFilter, statusFilter, searchTerm]);

  const clubs = Array.from(new Set(registrations.map((r) => r.club))).sort();
  const windows = Array.from(new Set(demoAdminWorkspace.windows.map((w) => w.category)));

  const [rejectTarget, setRejectTarget] = useState<{ kind: "player" | "transfer"; id: string; name: string } | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const handleApprovePlayer = (id: string) => {
    setRegistrations((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: "Approved" } : r))
    );
  };

  const handleApproveTransfer = (id: string) => {
    setTransfers((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: "Approved" } : t))
    );
  };

  const openRejectModal = (kind: "player" | "transfer", id: string, name: string) => {
    setRejectTarget({ kind, id, name });
    setRejectReason("");
  };

  const closeRejectModal = () => {
    setRejectTarget(null);
    setRejectReason("");
  };

  const confirmReject = () => {
    if (!rejectTarget || !rejectReason.trim()) return;
    if (rejectTarget.kind === "player") {
      setRegistrations((prev) =>
        prev.map((r) =>
          r.id === rejectTarget.id ? { ...r, status: "Rejected", rejectionReason: rejectReason.trim() } : r
        )
      );
    } else {
      setTransfers((prev) =>
        prev.map((t) =>
          t.id === rejectTarget.id ? { ...t, status: "Rejected", rejectionReason: rejectReason.trim() } : t
        )
      );
    }
    closeRejectModal();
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

  const playerTotalPages = Math.max(1, Math.ceil(filteredRegistrations.length / PAGE_SIZE));
  const currentPlayerPage = Math.min(playerPage, playerTotalPages);
  const pagedRegistrations = filteredRegistrations.slice(
    (currentPlayerPage - 1) * PAGE_SIZE,
    currentPlayerPage * PAGE_SIZE
  );

  const transferTotalPages = Math.max(1, Math.ceil(filteredTransfers.length / PAGE_SIZE));
  const currentTransferPage = Math.min(transferPage, transferTotalPages);
  const pagedTransfers = filteredTransfers.slice(
    (currentTransferPage - 1) * PAGE_SIZE,
    currentTransferPage * PAGE_SIZE
  );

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

      {/* PLAYERS TAB */}
      {activeTab === "players" && (
        <section className="staff-card py-6">
          <FilterBar
            showPlayerFilters
            clubs={clubs}
            windows={windows}
            clubFilter={clubFilter}
            setClubFilter={setClubFilter}
            windowFilter={windowFilter}
            setWindowFilter={setWindowFilter}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            onClear={() => {
              setClubFilter("");
              setWindowFilter("");
              setStatusFilter("");
              setSearchTerm("");
            }}
          />
          <div className="staff-table-wrap">
            <table className="table staff-table">
              <thead>
                <tr>
                  <th scope="col">Player</th>
                  <th scope="col">Club</th>
                  <th scope="col">Window</th>
                  <th scope="col">Submitted</th>
                  <th scope="col">Compliance</th>
                  <th scope="col">Status</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRegistrations.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-4 text-muted">
                      No registrations match your filter.
                    </td>
                  </tr>
                ) : (
                  pagedRegistrations.map((r) => (
                    <tr key={r.id}>
                      <th scope="row">
                        <div className="staff-table__name">
                          <span className="staff-table__name-primary">{r.playerName}</span>
                          <small className="d-block text-muted">
                            {r.position} · {r.dateOfBirth} {r.isForeign ? "· Foreign" : ""}
                          </small>
                        </div>
                      </th>
                      <td>{r.club}</td>
                      <td>{r.window}</td>
                      <td>
                        <div className="staff-meta-grid">
                          <span className="staff-meta-grid__date">{r.submitted}</span>
                          <span className={`staff-waiting ${waitingLevel(r.waiting)}`}>{r.waiting} waiting</span>
                        </div>
                      </td>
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
                          <div className="staff-action-group">
                            <button
                              type="button"
                              className="staff-icon-btn staff-icon-btn--approve"
                              onClick={() => handleApprovePlayer(r.id)}
                              title="Approve"
                              aria-label="Approve"
                            >
                              <IconCheck size={16} />
                            </button>
                            <button
                              type="button"
                              className="staff-icon-btn staff-icon-btn--reject"
                              onClick={() => openRejectModal("player", r.id, r.playerName)}
                              title="Reject"
                              aria-label="Reject"
                            >
                              <IconX size={16} />
                            </button>
                          </div>
                        ) : r.status === "Rejected" && r.rejectionReason ? (
                          <span className="text-muted small" title={r.rejectionReason}>
                            Rejected · {r.rejectionReason}
                          </span>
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
          <PaginationBar page={currentPlayerPage} totalItems={filteredRegistrations.length} onPageChange={setPlayerPage} />
        </section>
      )}

      {/* TRANSFERS TAB */}
      {activeTab === "transfers" && (
        <section className="staff-card py-6">
          <FilterBar
            showPlayerFilters={false}
            clubs={clubs}
            windows={windows}
            clubFilter={clubFilter}
            setClubFilter={setClubFilter}
            windowFilter={windowFilter}
            setWindowFilter={setWindowFilter}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            onClear={() => {
              setClubFilter("");
              setWindowFilter("");
              setStatusFilter("");
              setSearchTerm("");
            }}
          />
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
                  pagedTransfers.map((t) => (
                    <tr key={t.id}>
                      <th scope="row">
                        <span className="staff-table__name-primary">{t.playerName}</span>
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
                          <div className="staff-action-group">
                            <button
                              type="button"
                              className="staff-icon-btn staff-icon-btn--approve"
                              onClick={() => handleApproveTransfer(t.id)}
                              title="Approve"
                              aria-label="Approve"
                            >
                              <IconCheck size={16} />
                            </button>
                            <button
                              type="button"
                              className="staff-icon-btn staff-icon-btn--reject"
                              onClick={() => openRejectModal("transfer", t.id, t.playerName)}
                              title="Reject"
                              aria-label="Reject"
                            >
                              <IconX size={16} />
                            </button>
                          </div>
                        ) : t.status === "Rejected" && t.rejectionReason ? (
                          <span className="text-muted small" title={t.rejectionReason}>
                            Rejected · {t.rejectionReason}
                          </span>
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
          <PaginationBar page={currentTransferPage} totalItems={filteredTransfers.length} onPageChange={setTransferPage} />
        </section>
      )}

      {rejectTarget && (
        <div className="staff-modal-backdrop" onClick={closeRejectModal}>
          <div
            className="staff-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reject-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="reject-modal-title">Reject {rejectTarget.name}</h3>
            <p className="text-muted small">
              Enter a reason for this rejection. It will be shown to the club.
            </p>
            <textarea
              className="form-control"
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. Missing valid medical certificate"
              autoFocus
            />
            <div className="staff-modal__actions">
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={closeRejectModal}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-sm btn-danger"
                disabled={!rejectReason.trim()}
                onClick={confirmReject}
              >
                Reject
              </button>
            </div>
          </div>
        </div>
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
