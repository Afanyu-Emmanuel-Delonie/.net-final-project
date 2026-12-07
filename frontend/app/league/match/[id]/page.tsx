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
import { RefereeAssignmentsApi, AssignmentResponse, MatchOfficialRole } from "@/lib/api/refereeAssignments";
import { MatchesApi } from "@/lib/api/matches";
import { ApiError } from "@/lib/api/client";
import { MatchRecord } from "@/types";

const STATUS_CLASS: Record<MatchRecord["status"], string> = {
  Scheduled: "staff-status--scheduled",
  "In play": "staff-status--inplay",
  Finished: "staff-status--approved",
  "Result pending": "staff-status--completed",
  Postponed: "staff-status--rejected",
  Cancelled: "staff-status--rejected",
};

const OFFICIAL_ROLES: MatchOfficialRole[] = ["Main", "AssistantOne", "AssistantTwo", "Fourth"];
const ROLE_LABELS: Record<MatchOfficialRole, string> = {
  Main: "Main referee",
  AssistantOne: "Assistant referee 1",
  AssistantTwo: "Assistant referee 2",
  Fourth: "Fourth official",
};

export default function MatchDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: matchId } = use(params);
  const { workspace, loading, error, reload } = useLeagueWorkspace();

  const [referees, setReferees] = useState<RefereeResponse[]>([]);
  const [assignments, setAssignments] = useState<AssignmentResponse[]>([]);
  const [assignRoleTarget, setAssignRoleTarget] = useState<MatchOfficialRole | null>(null);
  const [selectedRefId, setSelectedRefId] = useState("");
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [removingRole, setRemovingRole] = useState<MatchOfficialRole | null>(null);

  const loadOfficials = React.useCallback(() => {
    return Promise.all([RefereesApi.list(), RefereeAssignmentsApi.list(matchId)]).then(([refs, current]) => {
      setReferees(refs.filter((r) => r.status === "Active"));
      setAssignments(current);
    });
  }, [matchId]);

  const [postponeOpen, setPostponeOpen] = useState(false);
  const [postponeReason, setPostponeReason] = useState("");
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [rescheduleAt, setRescheduleAt] = useState("");
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    loadOfficials();
  }, [loadOfficials]);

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

  const openPostpone = () => {
    setActionError(null);
    setPostponeReason("");
    setPostponeOpen(true);
  };

  const confirmPostpone = async () => {
    if (!postponeReason.trim()) return;
    setBusy(true);
    setActionError(null);
    try {
      await MatchesApi.setStatus(match.id, "Postponed", postponeReason.trim());
      setPostponeOpen(false);
      await reload();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Could not postpone the match.");
    } finally {
      setBusy(false);
    }
  };

  const openReschedule = () => {
    setActionError(null);
    setRescheduleAt(`${match.date}T${match.kickoff}`);
    setRescheduleOpen(true);
  };

  const confirmReschedule = async () => {
    if (!rescheduleAt) return;
    setBusy(true);
    setActionError(null);
    try {
      await MatchesApi.reschedule(match.id, new Date(rescheduleAt).toISOString());
      setRescheduleOpen(false);
      await reload();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Could not reschedule the match.");
    } finally {
      setBusy(false);
    }
  };

  const openAssign = (role: MatchOfficialRole) => {
    setModalError(null);
    const existing = assignments.find((a) => a.role === role);
    setSelectedRefId(existing?.refereeId ?? referees[0]?.id ?? "");
    setAssignRoleTarget(role);
  };

  const handleAssignReferee = async () => {
    if (!selectedRefId || !assignRoleTarget) return;
    setSaving(true);
    setModalError(null);
    try {
      const existing = assignments.find((a) => a.role === assignRoleTarget);
      if (existing) {
        await RefereeAssignmentsApi.remove(matchId, existing.id);
      }
      await RefereeAssignmentsApi.create(matchId, { refereeId: selectedRefId, role: assignRoleTarget });
      setAssignRoleTarget(null);
      await loadOfficials();
    } catch (err) {
      setModalError(err instanceof ApiError ? err.message : "Could not assign this official.");
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveAssignment = async (role: MatchOfficialRole) => {
    const existing = assignments.find((a) => a.role === role);
    if (!existing) return;
    setRemovingRole(role);
    setModalError(null);
    try {
      await RefereeAssignmentsApi.remove(matchId, existing.id);
      await loadOfficials();
    } catch (err) {
      setModalError(err instanceof ApiError ? err.message : "Could not remove this official.");
    } finally {
      setRemovingRole(null);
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
          <span className={`staff-status ${STATUS_CLASS[match.status]}`}>{match.status}</span>
        </div>

        <div className="staff-card__body">
          {actionError && <div className="alert alert-danger">{actionError}</div>}

          {match.status !== "Finished" && (
            <div className="d-flex gap-2 mb-3">
              {match.status !== "Postponed" ? (
                <button type="button" className="btn btn-sm btn-outline-danger" onClick={openPostpone} disabled={busy}>
                  Postpone
                </button>
              ) : (
                <button type="button" className="btn btn-sm btn-outline-primary" onClick={openReschedule} disabled={busy}>
                  Reschedule
                </button>
              )}
            </div>
          )}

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
            <div className="col-12">
              <strong className="d-block small text-muted mb-2">Match officials</strong>
              <div className="d-flex flex-column gap-2">
                {OFFICIAL_ROLES.map((role) => {
                  const existing = assignments.find((a) => a.role === role);
                  return (
                    <div key={role} className="d-flex align-items-center justify-content-between gap-2 border-bottom pb-2">
                      <div>
                        <span className="small text-muted d-block">{ROLE_LABELS[role]}</span>
                        <span>{existing ? existing.refereeName : <span className="text-muted">Unassigned</span>}</span>
                      </div>
                      <div className="d-flex gap-2">
                        <button
                          className="btn btn-sm btn-outline-primary"
                          type="button"
                          onClick={() => openAssign(role)}
                        >
                          {existing ? "Change" : "Assign"}
                        </button>
                        {existing && (
                          <button
                            className="btn btn-sm btn-outline-danger"
                            type="button"
                            onClick={() => handleRemoveAssignment(role)}
                            disabled={removingRole === role}
                          >
                            {removingRole === role ? "Removing…" : "Remove"}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="row g-3 mb-3">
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

      {/* Assign official modal */}
      {assignRoleTarget && (
        <div
          className="modal fade show d-block"
          tabIndex={-1}
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h2 className="modal-title fs-5">Assign {ROLE_LABELS[assignRoleTarget].toLowerCase()}</h2>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setAssignRoleTarget(null)}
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
                  onClick={() => setAssignRoleTarget(null)}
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

      {postponeOpen && (
        <div
          style={{ position: "fixed", inset: 0, zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(15,23,42,.55)", padding: "1rem" }}
          onClick={() => setPostponeOpen(false)}
        >
          <div
            style={{ width: "100%", maxWidth: 420, borderRadius: "var(--ffms-radius)", background: "var(--ffms-white)", boxShadow: "0 24px 48px rgba(15,23,42,.2)", padding: "1.5rem" }}
            role="dialog" aria-modal="true" aria-labelledby="postpone-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="postpone-modal-title" style={{ margin: "0 0 .4rem", fontSize: "1rem", fontWeight: 700 }}>
              Postpone {homeName} vs {awayName}?
            </h3>
            <p className="text-muted small" style={{ margin: "0 0 1rem" }}>
              Scheduled for {match.displayTime}. A reason is required so the clubs know what happened.
            </p>
            <div className="form-field">
              <label htmlFor="match-postpone-reason">Reason</label>
              <textarea
                id="match-postpone-reason"
                rows={3}
                className="form-control"
                value={postponeReason}
                onChange={(e) => setPostponeReason(e.target.value)}
                placeholder="e.g. Pitch unplayable after heavy rain"
                autoFocus
                required
              />
            </div>
            <div style={{ display: "flex", gap: ".75rem", justifyContent: "flex-end", marginTop: "1rem" }}>
              <button type="button" className="btn-ffms btn-ffms-outline" onClick={() => setPostponeOpen(false)}>Cancel</button>
              <button
                type="button"
                className="btn-ffms btn-ffms-danger"
                onClick={confirmPostpone}
                disabled={!postponeReason.trim() || busy}
              >
                {busy ? "Postponing…" : "Postpone match"}
              </button>
            </div>
          </div>
        </div>
      )}

      {rescheduleOpen && (
        <div
          style={{ position: "fixed", inset: 0, zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(15,23,42,.55)", padding: "1rem" }}
          onClick={() => setRescheduleOpen(false)}
        >
          <div
            style={{ width: "100%", maxWidth: 420, borderRadius: "var(--ffms-radius)", background: "var(--ffms-white)", boxShadow: "0 24px 48px rgba(15,23,42,.2)", padding: "1.5rem" }}
            role="dialog" aria-modal="true" aria-labelledby="match-reschedule-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="match-reschedule-title" style={{ margin: "0 0 .4rem", fontSize: "1rem", fontWeight: 700 }}>
              Reschedule {homeName} vs {awayName}
            </h3>
            {match.postponeReason && (
              <p className="text-muted small" style={{ margin: "0 0 1rem" }}>Postponed: {match.postponeReason}</p>
            )}
            <div className="form-field">
              <label htmlFor="match-reschedule-at">New kickoff date &amp; time</label>
              <input
                id="match-reschedule-at"
                type="datetime-local"
                className="form-control"
                value={rescheduleAt}
                onChange={(e) => setRescheduleAt(e.target.value)}
                autoFocus
                required
              />
            </div>
            <div style={{ display: "flex", gap: ".75rem", justifyContent: "flex-end", marginTop: "1rem" }}>
              <button type="button" className="btn-ffms btn-ffms-outline" onClick={() => setRescheduleOpen(false)}>Cancel</button>
              <button
                type="button"
                className="btn-ffms btn-ffms-green"
                onClick={confirmReschedule}
                disabled={!rescheduleAt || busy}
              >
                {busy ? "Saving…" : "Confirm new kickoff"}
              </button>
            </div>
          </div>
        </div>
      )}
    </StaffShell>
  );
}
