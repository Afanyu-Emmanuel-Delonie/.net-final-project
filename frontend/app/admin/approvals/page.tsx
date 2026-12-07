"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { StaffShell } from "@/components/staff/StaffShell";
import { AdminNavigation } from "@/components/staff/AdminNavigation";
import { RegistrationsApi } from "@/lib/api/registrations";
import { WindowsApi } from "@/lib/api/windows";
import { TransfersApi, TransferApprovalRow } from "@/lib/api/transfers";
import { DocumentsApi } from "@/lib/api/documents";
import { ApiError } from "@/lib/api/client";
import { PlayerRegistration } from "@/types";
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
  const [registrations, setRegistrations] = useState<PlayerRegistration[]>([]);
  const [transfers, setTransfers] = useState<TransferApprovalRow[]>([]);
  const [windowOptions, setWindowOptions] = useState<string[]>([]);
  const [loadingRegistrations, setLoadingRegistrations] = useState(true);
  const [loadingTransfers, setLoadingTransfers] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [transferLoadError, setTransferLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const loadRegistrations = async () => {
    try {
      setRegistrations(await RegistrationsApi.listForApprovals());
    } catch (err) {
      setLoadError(err instanceof ApiError ? err.message : "Could not load registrations.");
    } finally {
      setLoadingRegistrations(false);
    }
  };

  const loadTransfers = async () => {
    try {
      setTransfers(await TransfersApi.listForApprovals());
    } catch (err) {
      setTransferLoadError(err instanceof ApiError ? err.message : "Could not load transfers.");
    } finally {
      setLoadingTransfers(false);
    }
  };

  useEffect(() => {
    loadRegistrations();
    loadTransfers();
    (async () => {
      try {
        const windows = await WindowsApi.listRaw();
        setWindowOptions(windows.map((w) => w.name));
      } catch {
        setWindowOptions([]);
      }
    })();
  }, []);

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
  const windows = windowOptions;

  const [rejectTarget, setRejectTarget] = useState<{ kind: "player" | "transfer"; id: string; name: string } | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const handleOpenDocument = async (registrationId: string, documentId: string, label: string) => {
    setActionError(null);
    try {
      await DocumentsApi.openRegistrationDocument(registrationId, documentId);
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : `Could not open the ${label.toLowerCase()} document.`);
    }
  };

  const handleApprovePlayer = async (id: string) => {
    setActionError(null);
    try {
      await RegistrationsApi.decide(id, "Approved");
      await loadRegistrations();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Could not approve this registration.");
    }
  };

  const handleMarkFeePaid = async (id: string) => {
    setActionError(null);
    try {
      await RegistrationsApi.markFeePaid(id);
      await loadRegistrations();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Could not mark the fee as paid.");
    }
  };

  const handleApproveTransfer = async (id: string) => {
    setActionError(null);
    try {
      await TransfersApi.decide(id, "Approved");
      await loadTransfers();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Could not approve this transfer.");
    }
  };

  const openRejectModal = (kind: "player" | "transfer", id: string, name: string) => {
    setRejectTarget({ kind, id, name });
    setRejectReason("");
  };

  const closeRejectModal = () => {
    setRejectTarget(null);
    setRejectReason("");
  };

  const confirmReject = async () => {
    if (!rejectTarget || !rejectReason.trim()) return;
    if (rejectTarget.kind === "player") {
      setActionError(null);
      try {
        await RegistrationsApi.decide(rejectTarget.id, "Rejected", rejectReason.trim());
        await loadRegistrations();
        closeRejectModal();
      } catch (err) {
        setActionError(err instanceof ApiError ? err.message : "Could not reject this registration.");
      }
      return;
    }
    setActionError(null);
    try {
      await TransfersApi.decide(rejectTarget.id, "Rejected", rejectReason.trim());
      await loadTransfers();
      closeRejectModal();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Could not reject this transfer.");
    }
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
      requiredRoles={["Admin"]}
      pageTitle="Approval queue"
      eyebrow="FFMS federation admin"
      roleLabel="Federation admin"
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

      {actionError && (
        <div className="staff-card" style={{ padding: ".75rem 1rem", marginBottom: "1rem", color: "var(--bs-danger)", fontSize: ".875rem" }}>
          {actionError}
        </div>
      )}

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
                {loadingRegistrations ? (
                  <tr>
                    <td colSpan={7} className="text-center py-4 text-muted">
                      Loading registrations…
                    </td>
                  </tr>
                ) : loadError ? (
                  <tr>
                    <td colSpan={7} className="text-center py-4 text-danger">
                      {loadError}
                    </td>
                  </tr>
                ) : filteredRegistrations.length === 0 ? (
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
                          {([
                            ["Contract", r.hasContract, r.contractDocumentId],
                            ["Medical", r.hasMedical, r.medicalDocumentId],
                            ["Insurance", r.hasInsurance, r.insuranceDocumentId],
                          ] as const).map(([label, present, docId]) =>
                            present && docId ? (
                              <button
                                key={label}
                                type="button"
                                className="btn btn-link p-0 d-inline-flex align-items-center gap-1 text-success"
                                style={{ fontSize: "inherit", textDecoration: "underline" }}
                                onClick={() => handleOpenDocument(r.id, docId, label)}
                              >
                                <IconCheck size={14} />
                                {label}
                              </button>
                            ) : (
                              <span key={label} className="d-inline-flex align-items-center gap-1 text-danger">
                                <IconX size={14} />
                                No {label.toLowerCase()}
                              </span>
                            ),
                          )}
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
                            {r.isForeign && !r.feePaid ? (
                              <button
                                type="button"
                                className="btn-ffms btn-ffms-outline"
                                style={{ fontSize: ".75rem", minHeight: "1.9rem", padding: "0 .6rem" }}
                                onClick={() => handleMarkFeePaid(r.id)}
                                title="Mark the foreign player fee as paid before approving"
                              >
                                Mark fee paid
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="staff-icon-btn staff-icon-btn--approve"
                                onClick={() => handleApprovePlayer(r.id)}
                                title="Approve"
                                aria-label="Approve"
                              >
                                <IconCheck size={16} />
                              </button>
                            )}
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
                  <th scope="col">Contract</th>
                  <th scope="col">Fee</th>
                  <th scope="col">Submitted</th>
                  <th scope="col">Status</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loadingTransfers ? (
                  <tr>
                    <td colSpan={8} className="text-center py-4 text-muted">
                      Loading transfers…
                    </td>
                  </tr>
                ) : transferLoadError ? (
                  <tr>
                    <td colSpan={8} className="text-center py-4 text-danger">
                      {transferLoadError}
                    </td>
                  </tr>
                ) : filteredTransfers.length === 0 ? (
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
                      <td>{t.contractStart} – {t.contractEnd}</td>
                      <td>{t.transferFeeRwf ? `${t.transferFeeRwf.toLocaleString()} RWF` : "—"}</td>
                      <td>{t.submitted}</td>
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
