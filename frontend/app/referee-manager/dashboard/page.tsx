import React from "react";
import Link from "next/link";
import { StaffShell } from "@/components/staff/StaffShell";
import { RefereeNavigation } from "@/components/staff/RefereeNavigation";
import { demoRefereeWorkspace } from "@/lib/services/refereeWorkspaceService";

export default function RefereeDashboardPage() {
  const w = demoRefereeWorkspace;
  const activeCount = w.referees.filter((r) => r.status === "Active").length;
  const fifaCount = w.referees.filter((r) => r.certification === "FIFA-listed").length;
  const nationalCount = w.referees.filter((r) => r.certification === "National").length;
  const regionalCount = w.referees.filter((r) => r.certification === "Regional").length;
  const unavailableCount = w.referees.filter((r) => r.status === "Unavailable").length;
  const pendingCount = w.referees.filter((r) => r.status === "Pending").length;

  return (
    <StaffShell
      pageTitle="Dashboard"
      eyebrow="FFMS referee manager"
      roleLabel="Referee manager"
      userName="Patrick Sendegeya"
      userRole="Referee manager"
      userInitials="PS"
      navigation={<RefereeNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>Good afternoon, Patrick</h2>
          <p>Here&apos;s the referee pool for the coming matchday.</p>
        </div>
        <Link className="btn-ffms btn-ffms-green" href="/referee-manager/register">
          Register a referee
        </Link>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Active referees</p>
            <p className="staff-stat__value">{activeCount}</p>
            <p className="staff-help mb-0">
              {fifaCount} FIFA-listed, {nationalCount} national, {regionalCount} regional
            </p>
          </div>
        </div>
        <div className="col-md-4">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Available · Matchday 9</p>
            <p className="staff-stat__value">
              {activeCount}
              <span className="fs-6 text-muted fw-normal"> of {w.referees.length}</span>
            </p>
            <p className="staff-help mb-0">{unavailableCount} unavailable, 0 conflicts</p>
          </div>
        </div>
        <div className="col-md-4">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">New applications</p>
            <p className="staff-stat__value" style={{ color: "#8A5A00" }}>
              {pendingCount}
            </p>
            <p className="staff-help mb-0">Awaiting document review</p>
          </div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-lg-7">
          <section className="staff-card">
            <div className="staff-card__header">
              <h3>Needs your action</h3>
            </div>
            <div className="staff-card__body">
              <ul className="staff-list">
                {w.actionItems.map((item, i) => (
                  <li key={i} className="staff-list__item">
                    <div>
                      <strong>{item.title}</strong>
                      <small>{item.detail}</small>
                    </div>
                    <span className={`staff-status ${item.badgeClass}`}>{item.badgeText}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>

        <div className="col-lg-5">
          <section className="staff-card">
            <div className="staff-card__header">
              <h3>This matchday&apos;s assignments</h3>
            </div>
            <div className="staff-card__body">
              <ul className="staff-list">
                <li className="staff-list__item">
                  <div>
                    <strong>Mukura VS vs APR FC</strong>
                    <small>Sat 28 Nov, 15:00 · Huye Stadium</small>
                  </div>
                  <span className="club-cell">
                    <span className="person-avatar">MU</span>
                    Marie Uwase
                  </span>
                </li>
                <li className="staff-list__item">
                  <div>
                    <strong>Etincelles FC vs Gicumbi FC</strong>
                    <small>Sat 28 Nov, 15:00 · Umuganda Stadium</small>
                  </div>
                  <span className="club-cell">
                    <span className="person-avatar">DI</span>
                    Divine Ishimwe
                  </span>
                </li>
                <li className="staff-list__item">
                  <div>
                    <strong>APR FC vs Rayon Sports</strong>
                    <small>Sun 29 Nov, 16:00 · Kigali Pelé Stadium</small>
                  </div>
                  <span className="staff-status staff-status--warn">Unassigned</span>
                </li>
              </ul>
            </div>
          </section>
        </div>
      </div>
    </StaffShell>
  );
}
