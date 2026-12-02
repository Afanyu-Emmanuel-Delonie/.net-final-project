import React from "react";
import Link from "next/link";
import { StaffShell } from "@/components/staff/StaffShell";
import { AdminNavigation } from "@/components/staff/AdminNavigation";
import { demoAdminWorkspace } from "@/lib/services/adminWorkspaceService";

export default function AdminDashboardPage() {
  const w = demoAdminWorkspace;
  const s = w.summary;

  return (
    <StaffShell
      pageTitle="Dashboard"
      eyebrow="FFMS federation admin"
      roleLabel="Federation admin"
      userName="Jean Claude Niyonzima"
      userRole="Federation admin"
      userInitials="JN"
      navigation={<AdminNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>Good morning, Jean Claude</h2>
          <p>Here is what needs your attention across the current Rwanda Premier League season.</p>
        </div>
        <Link className="btn-ffms btn-ffms-green" href="/admin/approvals?tab=players">
          Open approval queue
        </Link>
      </div>

      <section aria-labelledby="summary-title" className="mb-4">
        <h3 id="summary-title" className="visually-hidden">
          Season summary
        </h3>
        <div className="row g-3">
          <div className="col-6 col-xl-3">
            <article className="staff-card staff-stat">
              <p className="staff-stat__label">Pending registrations</p>
              <p className="staff-stat__value">{s.pendingRegistrations}</p>
              <span className="staff-help">Oldest waiting: {s.oldestRegistrationWait} days</span>
            </article>
          </div>
          <div className="col-6 col-xl-3">
            <article className="staff-card staff-stat">
              <p className="staff-stat__label">Pending transfers</p>
              <p className="staff-stat__value">{s.pendingTransfers}</p>
              <span className="staff-help">Oldest waiting: {s.oldestTransferWait} days</span>
            </article>
          </div>
          <div className="col-6 col-xl-3">
            <article className="staff-card staff-stat">
              <p className="staff-stat__label">Pending licenses</p>
              <p className="staff-stat__value">{s.pendingLicenses}</p>
              <span className="staff-help">Oldest waiting: {s.oldestLicenseWait} days</span>
            </article>
          </div>
          <div className="col-6 col-xl-3">
            <article className="staff-card staff-stat">
              <p className="staff-stat__label">Licensed clubs</p>
              <p className="staff-stat__value">{s.licensedClubs}</p>
              <span className="staff-help">of {s.totalClubs} this season</span>
            </article>
          </div>
        </div>
      </section>

      <div className="row g-4">
        <section className="col-xl-7" aria-labelledby="approval-title">
          <article className="staff-card">
            <div className="staff-card__header">
              <h3 id="approval-title">Waiting for approval</h3>
              <Link className="section__link" href="/admin/approvals?tab=players">
                View all
              </Link>
            </div>
            <div className="staff-card__body">
              <ul className="staff-list">
                {w.registrations
                  .filter((r) => r.status === "Pending")
                  .slice(0, 4)
                  .map((r) => (
                    <li key={r.id} className="staff-list__item">
                      <div>
                        <strong>Player registration</strong>
                        <small>
                          {r.playerName} · {r.club} · waiting {r.waiting}
                        </small>
                      </div>
                      <span className="staff-status staff-status--pending">Pending</span>
                    </li>
                  ))}
                {w.transfers
                  .filter((t) => t.status === "Pending")
                  .slice(0, 2)
                  .map((t) => (
                    <li key={t.id} className="staff-list__item">
                      <div>
                        <strong>Transfer request</strong>
                        <small>
                          {t.playerName} · {t.fromClub} to {t.toClub}
                        </small>
                      </div>
                      <span className="staff-status staff-status--pending">Pending</span>
                    </li>
                  ))}
              </ul>
            </div>
          </article>
        </section>

        <div className="col-xl-5" style={{ display: "grid", gap: "1.5rem" }}>
          <article className="staff-card" aria-labelledby="windows-title">
            <div className="staff-card__header">
              <h3 id="windows-title">Open registration windows</h3>
              <Link className="section__link" href="/admin/windows">
                Manage
              </Link>
            </div>
            <div className="staff-card__body">
              <ul className="staff-list">
                {w.windows.map((win) => (
                  <li key={win.id} className="staff-list__item">
                    <div>
                      <strong>{win.category}</strong>
                      <small>{win.status === "Open" ? `Closes ${win.closes}` : `Closed ${win.closes}`}</small>
                    </div>
                    <span
                      className={`staff-status ${
                        win.status === "Open" ? "staff-status--approved" : "staff-status--completed"
                      }`}
                    >
                      {win.status}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </div>
      </div>
    </StaffShell>
  );
}
