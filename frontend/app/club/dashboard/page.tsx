"use client";

import React from "react";
import Link from "next/link";
import { StaffShell } from "@/components/staff/StaffShell";
import { ClubNavigation } from "@/components/staff/ClubNavigation";
import { useClubWorkspace } from "@/lib/hooks/useClubWorkspace";
import { useAuth } from "@/lib/auth/AuthContext";
import { Crest } from "@/components/Crest";
import { ClubBrand } from "@/lib/brand";

export default function ClubDashboardPage() {
  const { user } = useAuth();
  const { workspace: w, loading, error } = useClubWorkspace();

  if (loading || error) {
    return (
      <StaffShell requiredRoles={["Club"]} pageTitle="Dashboard" eyebrow="FFMS club manager" roleLabel="Club manager" navigation={<ClubNavigation />}>
        <div className="staff-empty"><strong>{error ?? "Loading dashboard…"}</strong></div>
      </StaffShell>
    );
  }

  return (
    <StaffShell
      requiredRoles={["Club"]}
      pageTitle="Dashboard"
      eyebrow="FFMS club manager"
      roleLabel="Club manager"
      navigation={<ClubNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>Good morning, {user?.displayName ?? "there"}</h2>
          <p>
            {w.profile.name} · {w.matchesPlayed} matches played · {w.leaguePoints} points
            {w.leaguePosition ? ` (${w.leaguePosition} of ${w.leaguePositionTotal} in RPL)` : ""}.
          </p>
        </div>
        <Link className="btn-ffms btn-ffms-green" href="/club/register">
          Register a player
        </Link>
      </div>

      {w.licenseFineNote && (
        <div className="alert alert-warning mb-4" role="alert">
          <strong>Notice:</strong> {w.licenseFineNote}
        </div>
      )}

      {/* STATS */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">League position</p>
            <p className="staff-stat__value">
              {w.leaguePosition ?? "—"}
              {w.leaguePosition && <span className="fs-6 text-muted fw-normal"> of {w.leaguePositionTotal}</span>}
            </p>
            <span className="staff-help">Form: {w.formGuide || "—"}</span>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Squad size</p>
            <p className="staff-stat__value">{w.players.length}</p>
            <span className="staff-help">{w.players.filter((p) => p.u21).length} under-21 players</span>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Pending transfers</p>
            <p className="staff-stat__value">{w.pendingTransfers}</p>
            <span className="staff-help">Awaiting FERWAFA decision</span>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Registration window</p>
            <p className={`staff-stat__value ${w.registrationWindowName !== "—" ? "text-success" : "text-muted"}`} style={{ fontSize: w.registrationWindowName !== "—" ? undefined : "1rem" }}>
              {w.registrationWindowName !== "—" ? "Open" : "Closed"}
            </p>
            <span className="staff-help">
              {w.registrationWindowName !== "—" ? `${w.registrationWindowName} closes ${w.registrationWindowCloses}` : "No open window"}
            </span>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* NEXT MATCH & RECENT RESULTS */}
        <div className="col-lg-6">
          <article className="staff-card mb-4">
            <div className="staff-card__header">
              <h3>Next fixture</h3>
            </div>
            <div className="staff-card__body">
              {w.nextOpponentCode ? (
                <>
                  <div className="d-flex align-items-center justify-content-between p-3 bg-light rounded">
                    <div className="d-flex align-items-center gap-2">
                      <Crest code={w.profile.code} />
                      <strong>{w.profile.name}</strong>
                    </div>
                    <span className="fw-bold fs-5 text-muted">v</span>
                    <div className="d-flex align-items-center gap-2">
                      <strong>{ClubBrand.nameFor(w.nextOpponentCode)}</strong>
                      <Crest code={w.nextOpponentCode} />
                    </div>
                  </div>
                  <p className="mt-3 mb-0 text-muted small">
                    {w.nextMatchDate} at {w.nextMatchKickoff} · {w.nextMatchStadium}
                  </p>
                </>
              ) : (
                <p className="text-muted small mb-0">No upcoming fixture scheduled.</p>
              )}
            </div>
          </article>

          <article className="staff-card">
            <div className="staff-card__header">
              <h3>Recent match results</h3>
            </div>
            <div className="staff-card__body">
              <ul className="staff-list">
                {w.recentResults.map((r, i) => (
                  <li key={i} className="staff-list__item">
                    <div>
                      <strong>
                        {r.home ? "vs " : "@ "}
                        {ClubBrand.nameFor(r.opponentCode)}
                      </strong>
                      <small>{r.matchday}</small>
                    </div>
                    <span className="fs-6 fw-bold font-monospace">{r.score}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </div>

        {/* ACTION ITEMS */}
        <div className="col-lg-6">
          <article className="staff-card">
            <div className="staff-card__header">
              <h3>Needs your attention</h3>
            </div>
            <div className="staff-card__body">
              {w.actionItems.length === 0 ? (
                <p className="staff-help mb-0">Nothing needs your attention right now.</p>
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
          </article>
        </div>
      </div>
    </StaffShell>
  );
}
