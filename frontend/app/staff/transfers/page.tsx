"use client";

import React, { useState } from "react";
import { StaffShell } from "@/components/staff/StaffShell";
import { StaffNavigation } from "@/components/staff/StaffNavigation";
import { Crest } from "@/components/Crest";
import {
  IconCheck,
  IconX,
  IconSearch,
} from "@/components/staff/icons";

interface TransferItem {
  id: string;
  player: string;
  position: string;
  fromCode: string;
  from: string;
  toCode: string;
  to: string;
  kind: "Permanent" | "Loan";
  submitted: string;
  status: "Pending" | "Approved" | "Rejected";
}

const initialTransfers: TransferItem[] = [
  { id: "1",  player: "Claude Bizimana",      position: "Midfielder",  fromCode: "RAY", from: "Rayon Sports",  toCode: "POL", to: "Police FC",    kind: "Permanent", submitted: "24 Nov 2026", status: "Pending"  },
  { id: "2",  player: "Samuel Tuyisenge",     position: "Striker",     fromCode: "APR", from: "APR FC",        toCode: "MAR", to: "Marines FC",   kind: "Permanent", submitted: "23 Nov 2026", status: "Pending"  },
  { id: "3",  player: "Ange Niyibizi",        position: "Winger",      fromCode: "MUK", from: "Mukura VS",     toCode: "ASK", to: "AS Kigali",    kind: "Loan",      submitted: "22 Nov 2026", status: "Pending"  },
  { id: "4",  player: "Didier Uwimana",       position: "Centre-back", fromCode: "ETI", from: "Etincelles FC", toCode: "KIY", to: "Kiyovu SC",    kind: "Loan",      submitted: "21 Nov 2026", status: "Pending"  },
  { id: "5",  player: "Eric Ndayishimiye",    position: "Full-back",   fromCode: "MUK", from: "Mukura VS",     toCode: "ASK", to: "AS Kigali",    kind: "Permanent", submitted: "21 Nov 2026", status: "Approved" },
  { id: "6",  player: "Patrick Habimana",     position: "Midfielder",  fromCode: "MAR", from: "Marines FC",    toCode: "APR", to: "APR FC",       kind: "Permanent", submitted: "20 Nov 2026", status: "Approved" },
  { id: "7",  player: "Yannick Bizimana",     position: "Full-back",   fromCode: "RAY", from: "Rayon Sports",  toCode: "GIC", to: "Gicumbi FC",   kind: "Loan",      submitted: "18 Nov 2026", status: "Approved" },
  { id: "8",  player: "Boubacar Diallo",      position: "Centre-back", fromCode: "BUG", from: "Bugesera FC",   toCode: "POL", to: "Police FC",    kind: "Permanent", submitted: "15 Nov 2026", status: "Rejected" },
];

const STATUS_TABS = ["All", "Pending", "Approved", "Rejected"] as const;
const KIND_TABS   = ["All", "Permanent", "Loan"] as const;
type StatusTab = (typeof STATUS_TABS)[number];
type KindTab   = (typeof KIND_TABS)[number];

export default function StaffTransfersPage() {
  const [transfers, setTransfers] = useState<TransferItem[]>(initialTransfers);
  const [search, setSearch]       = useState("");
  const [statusTab, setStatusTab] = useState<StatusTab>("All");
  const [kindTab, setKindTab]     = useState<KindTab>("All");

  const filtered = transfers.filter((t) => {
    const q = search.toLowerCase();
    const matchSearch =
      t.player.toLowerCase().includes(q) ||
      t.from.toLowerCase().includes(q) ||
      t.to.toLowerCase().includes(q);
    const matchStatus = statusTab === "All" || t.status === statusTab;
    const matchKind   = kindTab   === "All" || t.kind   === kindTab;
    return matchSearch && matchStatus && matchKind;
  });

  const counts = {
    pending:  transfers.filter((t) => t.status === "Pending").length,
    approved: transfers.filter((t) => t.status === "Approved").length,
    rejected: transfers.filter((t) => t.status === "Rejected").length,
  };

  const decide = (id: string, next: "Approved" | "Rejected") =>
    setTransfers((prev) => prev.map((t) => (t.id === id ? { ...t, status: next } : t)));

  const statusClass = (s: TransferItem["status"]) =>
    s === "Approved" ? "staff-status--approved" : s === "Rejected" ? "staff-status--rejected" : "staff-status--pending";

  return (
    <StaffShell
      pageTitle="Transfers"
      eyebrow="FFMS operations staff"
      roleLabel="Operations staff"
      userName="Operations Team"
      userRole="Operations Staff"
      userInitials="OP"
      navigation={<StaffNavigation />}
    >
      {/* Page header */}
      <div className="staff-page-header">
        <div>
          <h2>Transfers</h2>
          <p>Review permanent transfers and loan requests between registered clubs.</p>
        </div>
      </div>

      {/* Stat cards */}
      <div className="row g-3 mb-4">
        {[
          { label: "Awaiting decision", value: counts.pending,  accent: "#D97706" },
          { label: "Approved",          value: counts.approved, accent: "var(--ffms-green)" },
          { label: "Rejected",          value: counts.rejected, accent: "var(--bs-danger)" },
          { label: "Total",             value: transfers.length, accent: "var(--ffms-ink)" },
        ].map(({ label, value, accent }) => (
          <div className="col-6 col-md-3" key={label}>
            <div className="staff-card staff-stat">
              <p className="staff-stat__label">{label}</p>
              <p className="staff-stat__value" style={{ color: accent }}>{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Table card */}
      <section className="staff-card" aria-labelledby="transfers-title">
        <div className="staff-card__header" style={{ flexWrap: "wrap", gap: ".75rem" }}>
          <h3 id="transfers-title">
            Transfer requests <span className="staff-help">({filtered.length})</span>
          </h3>

          <div className="d-flex align-items-center gap-2 flex-wrap ms-auto">
            {/* Kind filter */}
            <div className="pill-tabs">
              {KIND_TABS.map((k) => (
                <button key={k} type="button" className={kindTab === k ? "is-active" : ""} onClick={() => setKindTab(k)}>
                  {k}
                </button>
              ))}
            </div>

            {/* Status filter */}
            <div className="pill-tabs">
              {STATUS_TABS.map((s) => (
                <button key={s} type="button" className={statusTab === s ? "is-active" : ""} onClick={() => setStatusTab(s)}>
                  {s}
                </button>
              ))}
            </div>

            {/* Search */}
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
                <th scope="col">Type</th>
                <th scope="col">Submitted</th>
                <th scope="col">Status</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="staff-empty">
                    <strong>No transfers found</strong>
                    Try adjusting your filters or search.
                  </td>
                </tr>
              ) : (
                filtered.map((t) => (
                  <tr key={t.id}>
                    <th scope="row">
                      <span className="staff-table__name">
                        <span className="staff-table__name-primary">{t.player}</span>
                        <small style={{ color: "var(--ffms-muted)", fontSize: ".72rem" }}>{t.position}</small>
                      </span>
                    </th>
                    <td>
                      <span className="staff-table__club">
                        <Crest code={t.fromCode} />
                        {t.from}
                      </span>
                    </td>
                    <td>
                      <span className="staff-table__club">
                        <Crest code={t.toCode} />
                        {t.to}
                      </span>
                    </td>
                    <td>
                      <span
                        className="chip"
                        style={
                          t.kind === "Loan"
                            ? { background: "#F1EAFB", color: "#6B3FA0" }
                            : { background: "rgba(0,161,222,.12)", color: "var(--ffms-sky-ink)" }
                        }
                      >
                        {t.kind}
                      </span>
                    </td>
                    <td style={{ color: "var(--ffms-muted)", fontSize: ".85rem" }}>{t.submitted}</td>
                    <td>
                      <span className={`staff-status ${statusClass(t.status)}`}>{t.status}</span>
                    </td>
                    <td>
                      {t.status === "Pending" ? (
                        <div className="staff-action-group">
                          <button
                            type="button"
                            className="staff-icon-btn staff-icon-btn--approve"
                            title="Approve"
                            aria-label={`Approve ${t.player}`}
                            onClick={() => decide(t.id, "Approved")}
                          >
                            <IconCheck size={14} />
                          </button>
                          <button
                            type="button"
                            className="staff-icon-btn staff-icon-btn--reject"
                            title="Reject"
                            aria-label={`Reject ${t.player}`}
                            onClick={() => decide(t.id, "Rejected")}
                          >
                            <IconX size={14} />
                          </button>
                        </div>
                      ) : (
                        <span className="staff-waiting">Processed</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="staff-pagination">
          <span className="staff-pagination__info">
            Showing {filtered.length} of {transfers.length} requests
          </span>
        </div>
      </section>
    </StaffShell>
  );
}
