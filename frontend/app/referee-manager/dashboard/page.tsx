"use client";

import React from "react";
import Link from "next/link";
import { StaffShell } from "@/components/staff/StaffShell";
import { RefereeNavigation } from "@/components/staff/RefereeNavigation";
import { useRefereeWorkspace } from "@/lib/hooks/useRefereeWorkspace";

export default function RefereeDashboardPage() {
  const { workspace: w, loading, error } = useRefereeWorkspace();

  if (loading || error) {
    return (
      <StaffShell requiredRoles={["RefereeManager"]} pageTitle="Dashboard" eyebrow="FFMS referee manager" roleLabel="Referee manager" navigation={<RefereeNavigation />}>
        <div className="staff-empty"><strong>{error ?? "Loading dashboard…"}</strong></div>
      </StaffShell>
    );
  }

  const activeCount = w.referees.filter((r) => r.status === "Active").length;
  const nationalCount = w.referees.filter((r) => r.certification === "National").length;
  const regionalCount = w.referees.filter((r) => r.certification === "Regional").length;
  const localCount = w.referees.filter((r) => r.certification === "Local").length;
  const inactiveCount = w.referees.filter((r) => r.status === "Inactive").length;
  const suspendedCount = w.referees.filter((r) => r.status === "Suspended").length;

  return (
    <StaffShell
      requiredRoles={["RefereeManager"]}
      pageTitle="Dashboard"
      eyebrow="FFMS referee manager"
      roleLabel="Referee manager"
      navigation={<RefereeNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>Referee pool overview</h2>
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
              {nationalCount} national, {regionalCount} regional, {localCount} local
            </p>
          </div>
        </div>
        <div className="col-md-4">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Total pool</p>
            <p className="staff-stat__value">{w.referees.length}</p>
            <p className="staff-help mb-0">{inactiveCount} inactive, {suspendedCount} suspended</p>
          </div>
        </div>
        <div className="col-md-4">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Needs a referee</p>
            <p className="staff-stat__value" style={{ color: "#8A5A00" }}>
              {w.actionItems.length}
            </p>
            <p className="staff-help mb-0">Upcoming fixtures unassigned</p>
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
              {w.actionItems.length === 0 ? (
                <div className="staff-empty"><strong>All upcoming fixtures have a referee assigned.</strong></div>
              ) : (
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
              )}
            </div>
          </section>
        </div>

        <div className="col-lg-5">
          <section className="staff-card">
            <div className="staff-card__header">
              <h3>Next matchday&apos;s assignments</h3>
            </div>
            <div className="staff-card__body">
              {w.nextMatchdayFixtures.length === 0 ? (
                <div className="staff-empty"><strong>No fixtures scheduled.</strong></div>
              ) : (
                <ul className="staff-list">
                  {w.nextMatchdayFixtures.map((f) => (
                    <li key={f.matchId} className="staff-list__item">
                      <div>
                        <strong>{f.home} vs {f.away}</strong>
                        <small>{f.displayTime} · {f.stadium}</small>
                      </div>
                      {f.refereeName ? (
                        <span className="club-cell">{f.refereeName}</span>
                      ) : (
                        <span className="staff-status staff-status--warn">Unassigned</span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      </div>
    </StaffShell>
  );
}
