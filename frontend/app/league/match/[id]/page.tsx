"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { StaffShell } from "@/components/staff/StaffShell";
import { LeagueNavigation } from "@/components/staff/LeagueNavigation";
import { useLeagueWorkspace } from "@/lib/hooks/useLeagueWorkspace";
import { Crest } from "@/components/Crest";
import { ClubBrand } from "@/lib/brand";
import { IconArrowLeft } from "@/components/staff/icons";
import { RefereesApi, RefereeResponse } from "@/lib/api/referees";
import { RefereeAssignmentsApi, AssignmentResponse } from "@/lib/api/refereeAssignments";
import { ApiError } from "@/lib/api/client";

export default function MatchDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: matchId } = use(params);
  const { workspace, loading, error, reload } = useLeagueWorkspace();

  const [refModalOpen, setRefModalOpen] = useState(false);
  const [referees, setReferees] = useState<RefereeResponse[]>([]);
  const [assignments, setAssignments] = useState<AssignmentResponse[]>([]);
  const [selectedRefId, setSelectedRefId] = useState("");
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  useEffect(() => {
    if (!refModalOpen) return;
    Promise.all([RefereesApi.list(), RefereeAssignmentsApi.list(matchId)]).then(([refs, current]) => {
      const active = refs.filter((r) => r.status === "Active");
      setReferees(active);
      setAssignments(current);
      setSelectedRefId(active[0]?.id ?? "");
    });
  }, [refModalOpen, matchId]);

  if (loading || error) {
    return (
      <StaffShell requiredRoles={["League"]} pageTitle="Match detail" eyebrow="FFMS league manager" roleLabel="League manager" navigation={<LeagueNavigation />}>
        <div className="staff-empty"><strong>{error ?? "Loading match…"}</strong></div>
      </StaffShell>
    );
  }

  const match = workspace.matches.find((m) => m.id === matchId);
  if (!match) {
    return (
      <StaffShell requiredRoles={["League"]} pageTitle="Match detail" eyebrow="FFMS league manager" roleLabel="League manager" navigation={<LeagueNavigation />}>
        <div className="staff-empty"><strong>Match not found.</strong></div>
      </StaffShell>
    );
  }

  const homeName = ClubBrand.nameFor(match.homeCode);
  const awayName = ClubBrand.nameFor(match.awayCode);

  const handleAssignReferee = async () => {
    if (!selectedRefId) return;
    setSaving(true);
    setModalError(null);
    try {
      const existingMain = assignments.find((a) => a.role === "Main");
      if (existingMain) {
        await RefereeAssignmentsApi.remove(matchId, existingMain.id);
      }
      await RefereeAssignmentsApi.create(matchId, { refereeId: selectedRefId, role: "Main" });
      setRefModalOpen(false);
      await reload();
    } catch (err) {
      setModalError(err instanceof ApiError ? err.message : "Could not assign referee.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <StaffShell
      requiredRoles={["League"]}
      pageTitle="Match detail"
      eyebrow="FFMS league manager"
      roleLabel="League manager"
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
                {modalError && <div className="alert alert-danger">{modalError}</div>}
                <label className="form-label" htmlFor="referee-select">
                  Select certified referee
                </label>
                {referees.length === 0 ? (
                  <p className="text-muted small mb-0">No active referees available.</p>
                ) : (
                  <select
                    id="referee-select"
                    className="form-select"
                    value={selectedRefId}
                    onChange={(e) => setSelectedRefId(e.target.value)}
                  >
                    {referees.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.firstName} {r.lastName} ({r.licenseLevel})
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setRefModalOpen(false)}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleAssignReferee}
                  disabled={saving || referees.length === 0}
                >
                  {saving ? "Saving…" : "Confirm assignment"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </StaffShell>
  );
}
