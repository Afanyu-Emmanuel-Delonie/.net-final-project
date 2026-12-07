"use client";

import React, { useEffect, useState } from "react";
import { StaffShell } from "@/components/staff/StaffShell";
import { StaffNavigation } from "@/components/staff/StaffNavigation";
import { TransfersApi, BackendTransferResponse } from "@/lib/api/transfers";
import { PlayersApi, TransferSearchResult } from "@/lib/api/players";
import { ClubsApi, ClubProfile } from "@/lib/api/clubs";
import { WindowsApi } from "@/lib/api/windows";
import { ApiError } from "@/lib/api/client";
import { IconSearch } from "@/components/staff/icons";

type StatusTab = "All" | "Pending" | "Approved" | "Rejected";
const STATUS_TABS: StatusTab[] = ["All", "Pending", "Approved", "Rejected"];

function statusClass(status: string) {
  if (status === "Approved") return "staff-status--approved";
  if (status === "Rejected") return "staff-status--rejected";
  return "staff-status--pending";
}

export default function StaffTransfersPage() {
  const [transfers, setTransfers] = useState<BackendTransferResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusTab, setStatusTab] = useState<StatusTab>("All");

  const [openWindow, setOpenWindow] = useState<{ id: string; name: string } | null>(null);
  const [clubs, setClubs] = useState<ClubProfile[]>([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [toClubId, setToClubId] = useState("");
  const [playerQuery, setPlayerQuery] = useState("");
  const [playerResults, setPlayerResults] = useState<TransferSearchResult[]>([]);
  const [playerSearchLoading, setPlayerSearchLoading] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState<TransferSearchResult | null>(null);
  const [contractStart, setContractStart] = useState("");
  const [contractEnd, setContractEnd] = useState("");
  const [transferFee, setTransferFee] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const load = async () => {
    try {
      setTransfers(await TransfersApi.list());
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
    ClubsApi.list().then(setClubs).catch(() => setClubs([]));
  }, []);

  useEffect(() => {
    if (selectedPlayer || playerQuery.trim().length < 2) {
      setPlayerResults([]);
      return;
    }
    setPlayerSearchLoading(true);
    const handle = setTimeout(async () => {
      try {
        setPlayerResults(await PlayersApi.search(playerQuery.trim()));
      } catch {
        setPlayerResults([]);
      } finally {
        setPlayerSearchLoading(false);
      }
    }, 300);
    return () => clearTimeout(handle);
  }, [playerQuery, selectedPlayer]);

  const filtered = transfers.filter((t) => {
    if (statusTab !== "All" && t.status !== statusTab) return false;
    if (search) {
      const q = search.toLowerCase();
      if (!t.playerName.toLowerCase().includes(q) && !t.fromClubName.toLowerCase().includes(q) && !t.toClubName.toLowerCase().includes(q)) {
        return false;
      }
    }
    return true;
  });

  const counts = {
    pending: transfers.filter((t) => t.status === "Pending").length,
    approved: transfers.filter((t) => t.status === "Approved").length,
    rejected: transfers.filter((t) => t.status === "Rejected").length,
  };

  const closeModal = () => {
    setModalOpen(false);
    setToClubId("");
    setSelectedPlayer(null);
    setPlayerQuery("");
    setPlayerResults([]);
    setContractStart("");
    setContractEnd("");
    setTransferFee("");
    setSubmitError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!toClubId || !selectedPlayer || !contractStart || !contractEnd || !openWindow) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      await TransfersApi.submit({
        playerId: selectedPlayer.id,
        toClubId,
        registrationWindowId: openWindow.id,
        contractStartDate: contractStart,
        contractEndDate: contractEnd,
        transferFeeRwf: transferFee ? Number(transferFee) : undefined,
      });
      await load();
      closeModal();
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : "Could not submit the transfer request.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <StaffShell
      requiredRoles={["Staff"]}
      pageTitle="Transfers"
      eyebrow="FFMS operations staff"
      roleLabel="Operations staff"
      navigation={<StaffNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>Transfers</h2>
          <p>Submit transfer requests on a club&apos;s behalf and track their review status.</p>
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

      <div className="row g-3 mb-4">
        {[
          { label: "Awaiting decision", value: counts.pending, accent: "#D97706" },
          { label: "Approved", value: counts.approved, accent: "var(--ffms-green)" },
          { label: "Rejected", value: counts.rejected, accent: "var(--bs-danger)" },
          { label: "Total", value: transfers.length, accent: "var(--ffms-ink)" },
        ].map(({ label, value, accent }) => (
          <div className="col-6 col-md-3" key={label}>
            <div className="staff-card staff-stat">
              <p className="staff-stat__label">{label}</p>
              <p className="staff-stat__value" style={{ color: accent }}>{value}</p>
            </div>
          </div>
        ))}
      </div>

      <section className="staff-card" aria-labelledby="transfers-title">
        <div className="staff-card__header" style={{ flexWrap: "wrap", gap: ".75rem" }}>
          <h3 id="transfers-title">
            Transfer requests <span className="staff-help">({filtered.length})</span>
          </h3>

          <div className="d-flex align-items-center gap-2 flex-wrap ms-auto">
            <div className="pill-tabs">
              {STATUS_TABS.map((s) => (
                <button key={s} type="button" className={statusTab === s ? "is-active" : ""} onClick={() => setStatusTab(s)}>
                  {s}
                </button>
              ))}
            </div>
            <div className="staff-filter-bar__search" style={{ maxWidth: 200 }}>
              <IconSearch size={14} />
              <input
                type="search"
                placeholder="Search…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search transfers"
              />
            </div>
          </div>
        </div>

        <div className="staff-table-wrap">
          <table className="table staff-table">
            <thead>
              <tr>
                <th scope="col">Player</th>
                <th scope="col">From</th>
                <th scope="col">To</th>
                <th scope="col">Submitted</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5}><div className="staff-empty"><strong>Loading transfers…</strong></div></td></tr>
              ) : error ? (
                <tr><td colSpan={5}><div className="staff-empty"><strong>{error}</strong></div></td></tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <div className="staff-empty">
                      <strong>No transfers found</strong>
                      Try adjusting your filters or search.
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((t) => (
                  <tr key={t.id}>
                    <th scope="row"><span className="staff-table__name-primary">{t.playerName}</span></th>
                    <td>{t.fromClubName}</td>
                    <td>{t.toClubName}</td>
                    <td style={{ color: "var(--ffms-muted)", fontSize: ".85rem" }}>
                      {new Date(t.submittedAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                    </td>
                    <td><span className={`staff-status ${statusClass(t.status)}`}>{t.status}</span></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {modalOpen && (
        <div className="staff-modal-backdrop" onClick={closeModal}>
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
              Window: <strong>{openWindow?.name}</strong>. Submits on behalf of the selected club, to
              sign a player currently registered elsewhere.
            </p>
            <form onSubmit={handleSubmit}>
              <div className="form-field">
                <label htmlFor="tr-club">Signing club</label>
                <select
                  id="tr-club"
                  value={toClubId}
                  onChange={(e) => {
                    setToClubId(e.target.value);
                    setSelectedPlayer(null);
                    setPlayerQuery("");
                  }}
                  required
                >
                  <option value="">Select a club…</option>
                  {clubs.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-field" style={{ position: "relative" }}>
                <label htmlFor="tr-player-search">Player name</label>
                <input
                  id="tr-player-search"
                  type="text"
                  value={playerQuery}
                  onChange={(e) => {
                    setPlayerQuery(e.target.value);
                    setSelectedPlayer(null);
                  }}
                  placeholder="Start typing a player's name…"
                  autoComplete="off"
                  disabled={!toClubId}
                  required
                />
                {!selectedPlayer && playerQuery.trim().length >= 2 && (
                  <div
                    className="staff-card"
                    style={{
                      position: "absolute",
                      top: "100%",
                      left: 0,
                      right: 0,
                      zIndex: 5,
                      maxHeight: 220,
                      overflowY: "auto",
                      margin: "2px 0 0",
                      padding: ".25rem",
                    }}
                  >
                    {playerSearchLoading ? (
                      <p className="staff-help" style={{ margin: ".4rem .5rem" }}>Searching…</p>
                    ) : playerResults.filter((p) => p.clubId !== toClubId).length === 0 ? (
                      <p className="staff-help" style={{ margin: ".4rem .5rem" }}>No matching players found.</p>
                    ) : (
                      playerResults
                        .filter((p) => p.clubId !== toClubId)
                        .map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              setSelectedPlayer(p);
                              setPlayerQuery(`${p.firstName} ${p.lastName}`);
                              setPlayerResults([]);
                            }}
                            style={{
                              display: "block",
                              width: "100%",
                              textAlign: "left",
                              padding: ".45rem .6rem",
                              background: "none",
                              border: "none",
                              borderRadius: "var(--ffms-radius-sm)",
                              cursor: "pointer",
                            }}
                          >
                            <span style={{ fontWeight: 600 }}>{p.firstName} {p.lastName}</span>
                            <span className="staff-help" style={{ display: "block" }}>{p.clubName} · {p.position}</span>
                          </button>
                        ))
                    )}
                  </div>
                )}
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
                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={closeModal} disabled={submitting}>
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-ffms btn-ffms-green"
                  style={{ fontSize: ".875rem" }}
                  disabled={!toClubId || !selectedPlayer || !contractStart || !contractEnd || submitting}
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
