"use client";

import React from "react";
import Link from "next/link";
import { StaffShell } from "@/components/staff/StaffShell";
import { AdminNavigation } from "@/components/staff/AdminNavigation";
import { useAdminWorkspace } from "@/lib/hooks/useAdminWorkspace";
import {
  RegistrationsBarChart,
  LicenseDonut,
  ApprovalsTrend,
} from "@/components/staff/DashboardCharts";
import { PlayersApi } from "@/lib/api/players";
import { ApiError } from "@/lib/api/client";
import { useAuth } from "@/lib/auth/AuthContext";

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const { workspace: w, loading, error, reload } = useAdminWorkspace();
  const s = w.summary;
  const [liftingId, setLiftingId] = React.useState<string | null>(null);
  const [liftError, setLiftError] = React.useState<string | null>(null);

  const handleLiftSuspension = async (id: string) => {
    setLiftingId(id);
    setLiftError(null);
    try {
      await PlayersApi.setStatus(id, "Active");
      await reload();
    } catch (err) {
      setLiftError(err instanceof ApiError ? err.message : "Could not lift this suspension.");
    } finally {
      setLiftingId(null);
    }
  };

  if (loading || error) {
    return (
      <StaffShell requiredRoles={["Admin"]} pageTitle="Dashboard" eyebrow="FFMS · Federation admin" roleLabel="Federation admin" navigation={<AdminNavigation />}>
        <div className="staff-empty"><strong>{error ?? "Loading dashboard…"}</strong></div>
      </StaffShell>
    );
  }

  /* bar chart data: pending registrations per club */
  const regByClub = Object.values(
    w.registrations
      .filter((r) => r.status === "Pending")
      .reduce<Record<string, { club: string; count: number }>>((acc, r) => {
        acc[r.club] = acc[r.club] ?? { club: r.club.replace(" FC", "").replace(" VS", "").replace(" SC", ""), count: 0 };
        acc[r.club].count++;
        return acc;
      }, {})
  );

  const licensed = w.licenses.filter((c) => c.status === "Licensed").length;
  const withFine = w.licenses.filter((c) => c.status === "Licensed with fine").length;
  const pendingLic = w.licenses.filter((c) => c.status === "Pending").length;

  const stats = [
    { label: "Pending registrations", value: s.pendingRegistrations, sub: `Oldest: ${s.oldestRegistrationWait}d`, href: "/admin/approvals?tab=players", color: "#0B6E4F" },
    { label: "Pending transfers",     value: s.pendingTransfers,     sub: `Oldest: ${s.oldestTransferWait}d`,     href: "/admin/approvals?tab=transfers", color: "#00A1DE" },
    { label: "Pending licenses",      value: s.pendingLicenses,      sub: `Oldest: ${s.oldestLicenseWait}d`,      href: "/admin/licensing", color: "#FAD201" },
    { label: "Licensed clubs",        value: s.licensedClubs,        sub: `of ${s.totalClubs} this season`,       href: "/admin/licensing", color: "#063F2D" },
  ];

  return (
    <StaffShell
      requiredRoles={["Admin"]}
      pageTitle="Dashboard"
      eyebrow="FFMS · Federation admin"
      roleLabel="Federation admin"
      navigation={<AdminNavigation />}
    >
      {/* page header */}
      <div className="staff-page-header" style={{ marginBottom: "1rem" }}>
        <div>
          <h2 style={{ fontSize: "1.1rem", marginBottom: ".2rem" }}>Good morning, {user?.displayName ?? "there"}</h2>
          <p style={{ fontSize: ".82rem", margin: 0 }}>Rwanda Premier League 2026/27 · pending items need your attention.</p>
        </div>
        <Link className="btn-ffms btn-ffms-green" href="/admin/approvals?tab=players" style={{ minHeight: 38, fontSize: ".82rem", padding: "0 1rem" }}>
          Open approval queue
        </Link>
      </div>

      {/* stat cards */}
      <div className="row g-3 mb-4">
        {stats.map((st) => (
          <div key={st.label} className="col-6 col-xl-3">
            <Link href={st.href} style={{ textDecoration: "none" }}>
              <article className="staff-card staff-stat">
                <p className="staff-stat__label">{st.label}</p>
                <p className="staff-stat__value" style={{ color: st.color }}>{st.value}</p>
                <span className="staff-help">{st.sub}</span>
              </article>
            </Link>
          </div>
        ))}
      </div>

      {/* charts row 1 */}
      <div className="row g-4 mb-4">
        <div className="col-xl-7">
          <article className="staff-card h-100">
            <div className="staff-card__header">
              <h3>Pending registrations by club</h3>
            </div>
            <div className="staff-card__body">
              <RegistrationsBarChart data={regByClub} />
            </div>
          </article>
        </div>
        <div className="col-xl-5">
          <article className="staff-card h-100">
            <div className="staff-card__header">
              <h3>Club license status</h3>
            </div>
            <div className="staff-card__body">
              <LicenseDonut licensed={licensed} pending={pendingLic} fine={withFine} />
            </div>
          </article>
        </div>
      </div>

      {/* charts row 2 */}
      <div className="row g-4 mb-4">
        <div className="col-xl-7">
          <article className="staff-card h-100">
            <div className="staff-card__header">
              <h3>Approvals this week</h3>
            </div>
            <div className="staff-card__body">
              <ApprovalsTrend />
            </div>
          </article>
        </div>
        <div className="col-xl-5">
          <article className="staff-card h-100">
            <div className="staff-card__header">
              <h3>Registration windows</h3>
              <Link className="section__link" href="/admin/windows">Manage</Link>
            </div>
            <div className="staff-card__body">
              <ul className="staff-list">
                {w.windows.map((win) => (
                  <li key={win.id} className="staff-list__item">
                    <div>
                      <strong>{win.category}</strong>
                      <small>{win.status === "Open" ? `Closes ${win.closes}` : `Closed ${win.closes}`}</small>
                    </div>
                    <span className={`staff-status ${win.status === "Open" ? "staff-status--approved" : "staff-status--completed"}`}>
                      {win.status}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </div>
      </div>

      {/* bottom row 70/30: queue + users */}
      <div className="row g-4">
        <section className="col-xl-8" aria-labelledby="approval-title">
          <article className="staff-card">
            <div className="staff-card__header">
              <h3 id="approval-title">Waiting for approval</h3>
              <Link className="section__link" href="/admin/approvals?tab=players">View all</Link>
            </div>
            <div className="staff-card__body">
              <ul className="staff-list">
                {w.registrations.filter((r) => r.status === "Pending").slice(0, 4).map((r) => (
                  <li key={r.id} className="staff-list__item">
                    <div>
                      <strong>{r.playerName}</strong>
                      <small>{r.club} · {r.position} · waiting {r.waiting}</small>
                    </div>
                    <span className="staff-status staff-status--pending">Registration</span>
                  </li>
                ))}
                {w.transfers.filter((t) => t.status === "Pending").slice(0, 2).map((t) => (
                  <li key={t.id} className="staff-list__item">
                    <div>
                      <strong>{t.playerName}</strong>
                      <small>{t.fromClub} → {t.toClub} · {t.submitted}</small>
                    </div>
                    <span className="staff-status staff-status--scheduled">Transfer</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </section>

        <div className="col-xl-4">
          <article className="staff-card mb-4">
            <div className="staff-card__header">
              <h3>Recent users</h3>
              <Link className="section__link" href="/admin/users">View all</Link>
            </div>
            <div className="staff-card__body">
              <ul className="staff-list">
                {w.users.slice(0, 4).map((u) => (
                  <li key={u.id} className="staff-list__item">
                    <div>
                      <strong>{u.name}</strong>
                      <small>{u.role}{u.club ? ` · ${u.club}` : ""}</small>
                    </div>
                    <span className={`staff-status ${u.status === "Active" ? "staff-status--approved" : "staff-status--scheduled"}`}>
                      {u.status}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </article>

          <article className="staff-card">
            <div className="staff-card__header">
              <h3>Suspended players</h3>
            </div>
            <div className="staff-card__body">
              {liftError && <div className="alert alert-danger py-2 small">{liftError}</div>}
              {w.suspendedPlayers.length === 0 ? (
                <p className="text-muted small mb-0">No players currently suspended.</p>
              ) : (
                <ul className="staff-list">
                  {w.suspendedPlayers.map((p) => (
                    <li key={p.id} className="staff-list__item">
                      <div>
                        <strong>{p.name}</strong>
                        <small>{p.club ?? "No club"}</small>
                      </div>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-success"
                        onClick={() => handleLiftSuspension(p.id)}
                        disabled={liftingId === p.id}
                      >
                        {liftingId === p.id ? "Lifting…" : "Lift suspension"}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </article>
        </div>
      </div>
    </StaffShell>
  );
}
