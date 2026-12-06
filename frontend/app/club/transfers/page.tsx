"use client";

import React, { useEffect, useState } from "react";
import { StaffShell } from "@/components/staff/StaffShell";
import { ClubNavigation } from "@/components/staff/ClubNavigation";
import { useAuth } from "@/lib/auth/AuthContext";
import { TransfersApi, BackendTransferResponse } from "@/lib/api/transfers";
import { WindowsApi } from "@/lib/api/windows";
import { ApiError } from "@/lib/api/client";
import { IconSearch, IconX } from "@/components/staff/icons";

type Tab = "all" | "incoming" | "outgoing";

function statusClass(status: string) {
  if (status === "Approved") return "staff-status--approved";
  if (status === "Rejected") return "staff-status--rejected";
  return "staff-status--pending";
}

function directionBadge(direction: "Incoming" | "Outgoing") {
  return direction === "Incoming"
    ? { label: "Incoming", cls: "staff-status--scheduled" }
    : { label: "Outgoing", cls: "staff-status--completed" };
}

interface Row {
  id: string;
  playerName: string;
  otherClub: string;
  direction: "Incoming" | "Outgoing";
  status: string;
}

export default function ClubTransfersPage() {
  const { user } = useAuth();
  const [transfers, setTransfers] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [openWindow, setOpenWindow] = useState<{ id: string; name: string } | null>(null);

  const [tab, setTab] = useState<Tab>("all");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [playerId, setPlayerId] = useState("");
  const [contractStart, setContractStart] = useState("");
  const [contractEnd, setContractEnd] = useState("");
  const [transferFee, setTransferFee] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const load = async () => {
    if (!user?.clubId) return;
    try {
      const data = await TransfersApi.list();
      const rows: Row[] = data.map((t: BackendTransferResponse) => {
        const incoming = t.toClubId === user.clubId;
        return {
          id: t.id,
          playerName: t.playerName,
          otherClub: incoming ? t.fromClubName : t.toClubName,
          direction: incoming ? "Incoming" : "Outgoing",
          status: t.status,
        };
      });
      setTransfers(rows);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not load transfers.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    (async () => {
      try {
        const windows = await WindowsApi.listRaw();
        const open = windows.find((w) => w.isOpen);
        setOpenWindow(open ? { id: open.id, name: open.name } : null);
      } catch {
        setOpenWindow(null);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.clubId]);

  const filtered = transfers.filter((t) => {
    if (tab === "incoming" && t.direction !== "Incoming") return false;
    if (tab === "outgoing" && t.direction !== "Outgoing") return false;
    if (search && !t.playerName.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const counts = {
    all: transfers.length,
    incoming: transfers.filter((t) => t.direction === "Incoming").length,
    outgoing: transfers.filter((t) => t.direction === "Outgoing").length,
  };

  const pendingCount = transfers.filter((t) => t.status === "Pending").length;
  const hasFilters = search;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!playerId.trim() || !contractStart || !contractEnd || !openWindow) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      await TransfersApi.submit({
        playerId: playerId.trim(),
        registrationWindowId: openWindow.id,
        contractStartDate: contractStart,
        contractEndDate: contractEnd,
        transferFeeRwf: transferFee ? Number(transferFee) : undefined,
      });
      await load();
      setModalOpen(false);
      setPlayerId("");
      setContractStart("");
      setContractEnd("");
      setTransferFee("");
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : "Could not submit the transfer request.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <StaffShell
      requiredRoles={["Club"]}
      pageTitle="Transfers & loans"
      eyebrow="FFMS club manager"
      roleLabel="Club manager"
      navigation={<ClubNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>Transfers</h2>
          <p>Track player movements and submit new transfer requests to FERWAFA.</p>
        </div>
        <button
          className="btn-ffms btn-ffms-green"
          type="button"
          onClick={() => setModalOpen(true)}
          disabled={!openWindow}
          title={openWindow ? undefined : "No transfer window is currently open"}
        >
          + New request
        </button>
      </div>

      {/* Stat cards */}
      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-lg-3">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Total transfers</p>
            <p className="staff-stat__value">{counts.all}</p>
            <span className="staff-help">Involving your club</span>
          </div>
        </div>
        <div className="col-sm-6 col-lg-3">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Incoming</p>
            <p className="staff-stat__value">{counts.incoming}</p>
            <span className="staff-help">Signing to your club</span>
          </div>
        </div>
        <div className="col-sm-6 col-lg-3">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Outgoing</p>
            <p className="staff-stat__value">{counts.outgoing}</p>
            <span className="staff-help">Leaving your club</span>
          </div>
        </div>
        <div className="col-sm-6 col-lg-3">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Pending decisions</p>
            <p className="staff-stat__value" style={{ color: pendingCount > 0 ? "#8A5A00" : undefined }}>{pendingCount}</p>
            <span className="staff-help">Awaiting FERWAFA</span>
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
            {hasFilters && (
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
        </div>

        <div className="staff-table-wrap">
          <table className="table staff-table">
            <thead>
              <tr>
                <th scope="col">Player</th>
                <th scope="col">Club</th>
                <th scope="col">Direction</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4}><div className="staff-empty"><strong>Loading transfers…</strong></div></td></tr>
              ) : error ? (
                <tr><td colSpan={4}><div className="staff-empty"><strong>{error}</strong></div></td></tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={4}>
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
              Window: <strong>{openWindow?.name}</strong>. This requests to sign a player currently
              registered at another club — ask FERWAFA or the player&apos;s current club for their
              player ID.
            </p>
            <form onSubmit={handleSubmit}>
              <div className="form-field">
                <label htmlFor="tr-player-id">Player ID</label>
                <input
                  id="tr-player-id"
                  type="text"
                  value={playerId}
                  onChange={(e) => setPlayerId(e.target.value)}
                  placeholder="e.g. 3fa85f64-5717-4562-b3fc-2c963f66afa6"
                  required
                />
              </div>
              <div className="form-field">
                <label htmlFor="tr-start">Contract start date</label>
                <input
                  id="tr-start"
                  type="date"
                  value={contractStart}
                  onChange={(e) => setContractStart(e.target.value)}
                  required
                />
              </div>
              <div className="form-field">
                <label htmlFor="tr-end">Contract end date</label>
                <input
                  id="tr-end"
                  type="date"
                  value={contractEnd}
                  onChange={(e) => setContractEnd(e.target.value)}
                  required
                />
              </div>
              <div className="form-field">
                <label htmlFor="tr-fee">Transfer fee (RWF, optional)</label>
                <input
                  id="tr-fee"
                  type="number"
                  min={0}
                  value={transferFee}
                  onChange={(e) => setTransferFee(e.target.value)}
                />
              </div>
              {submitError && (
                <p style={{ color: "var(--bs-danger)", fontSize: ".82rem", margin: "0 0 .75rem" }}>{submitError}</p>
              )}
              <div className="staff-modal__actions">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => setModalOpen(false)}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-ffms btn-ffms-green"
                  style={{ fontSize: ".875rem" }}
                  disabled={!playerId.trim() || !contractStart || !contractEnd || submitting}
                >
                  {submitting ? "Submitting…" : "Submit to FERWAFA"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </StaffShell>
  );
}
