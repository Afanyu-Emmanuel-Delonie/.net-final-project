"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import { StaffShell } from "@/components/staff/StaffShell";
import { LeagueNavigation } from "@/components/staff/LeagueNavigation";
import { demoLeagueWorkspace } from "@/lib/services/leagueWorkspaceService";
import { Crest } from "@/components/Crest";
import { ClubBrand } from "@/lib/brand";
import { MatchRecord } from "@/types";
import { IconArrowLeft } from "@/components/staff/icons";

export default function MatchDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const matchId = resolvedParams.id;

  const foundMatch = demoLeagueWorkspace.matches.find((m) => m.id === matchId) || demoLeagueWorkspace.matches[0];
  const [match, setMatch] = useState<MatchRecord>(foundMatch);
  const [refModalOpen, setRefModalOpen] = useState(false);
  const [selectedRef, setSelectedRef] = useState("Eric Nkusi");

  const homeName = ClubBrand.nameFor(match.homeCode);
  const awayName = ClubBrand.nameFor(match.awayCode);

  const handleAssignReferee = () => {
    setMatch((prev) => ({ ...prev, referee: selectedRef }));
    setRefModalOpen(false);
  };

  return (
    <StaffShell
      pageTitle="Match detail"
      eyebrow="FFMS league manager"
      roleLabel="League manager"
      userName="Alice Uwase"
      userRole="League manager"
      userInitials="AU"
      navigation={<LeagueNavigation />}
    >
      <Link className="btn btn-outline-primary btn-sm mb-3 d-inline-flex align-items-center gap-1" href="/league/calendar">
        <IconArrowLeft size={14} />
        Back to calendar
      </Link>

      <article className="staff-card mb-4">
        <div className="staff-card__header">
          <div className="d-flex align-items-center gap-3">
            <span className="d-flex align-items-center gap-2">
              <Crest code={match.homeCode} />
              <strong>{homeName}</strong>
            </span>
            <span className="fw-bold text-muted fs-5">{match.score ?? "v"}</span>
            <span className="d-flex align-items-center gap-2">
              <strong>{awayName}</strong>
              <Crest code={match.awayCode} />
            </span>
          </div>
          <span className="staff-status staff-status--approved">{match.status}</span>
        </div>

        <div className="staff-card__body">
          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <strong className="d-block small text-muted">Stadium</strong>
              <span>{match.stadium}</span>
            </div>
            <div className="col-md-6">
              <strong className="d-block small text-muted">Kick-off</strong>
              <span>{match.displayTime}</span>
            </div>
          </div>

          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <strong className="d-block small text-muted">Referee</strong>
              {match.referee ? (
                <div className="d-flex align-items-center gap-2 mt-1">
                  <span>{match.referee}</span>
                  <button
                    className="btn btn-sm btn-link p-0 text-decoration-none"
                    type="button"
                    onClick={() => setRefModalOpen(true)}
                  >
                    Change
                  </button>
                </div>
              ) : (
                <button
                  className="btn btn-outline-primary btn-sm mt-1"
                  type="button"
                  onClick={() => setRefModalOpen(true)}
                >
                  Assign referee
                </button>
              )}
            </div>
            <div className="col-md-6">
              <strong className="d-block small text-muted">Round &amp; Matchday</strong>
              <span>
                {match.round} · Matchday {match.matchday}
              </span>
            </div>
          </div>

          <div className="border-top pt-3 mt-3">
            <h4 className="fs-6 fw-bold mb-2">Team matchday squads</h4>
            <div className="row g-3">
              <div className="col-md-6">
                <div className="d-flex align-items-center justify-content-between p-2 border rounded">
                  <span>{homeName} squad</span>
                  <span
                    className={`staff-status ${
                      match.squadHome ? "staff-status--approved" : "staff-status--rejected"
                    }`}
                  >
                    {match.squadHome ? "Submitted" : "Missing"}
                  </span>
                </div>
              </div>
              <div className="col-md-6">
                <div className="d-flex align-items-center justify-content-between p-2 border rounded">
                  <span>{awayName} squad</span>
                  <span
                    className={`staff-status ${
                      match.squadAway ? "staff-status--approved" : "staff-status--rejected"
                    }`}
                  >
                    {match.squadAway ? "Submitted" : "Missing"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {match.status === "Postponed" && match.postponeReason && (
            <div className="alert alert-warning mt-3 mb-0" role="alert">
              <strong>Postponed:</strong> {match.postponeReason}
            </div>
          )}
        </div>
      </article>

      {/* Assign Referee Modal */}
      {refModalOpen && (
        <div
          className="modal fade show d-block"
          tabIndex={-1}
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h2 className="modal-title fs-5">Assign match referee</h2>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setRefModalOpen(false)}
                />
              </div>
              <div className="modal-body">
                <label className="form-label" htmlFor="referee-select">
                  Select certified referee
                </label>
                <select
                  id="referee-select"
                  className="form-select"
                  value={selectedRef}
                  onChange={(e) => setSelectedRef(e.target.value)}
                >
                  <option value="Eric Nkusi">Eric Nkusi (FIFA-listed)</option>
                  <option value="Marie Uwase">Marie Uwase (FIFA-listed)</option>
                  <option value="Divine Ishimwe">Divine Ishimwe (National)</option>
                  <option value="Alice Mukamana">Alice Mukamana (National)</option>
                  <option value="Patrick Byusa">Patrick Byusa (National)</option>
                </select>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setRefModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleAssignReferee}
                >
                  Confirm assignment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </StaffShell>
  );
}
