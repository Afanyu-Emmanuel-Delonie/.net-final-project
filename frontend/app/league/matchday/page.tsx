"use client";

import React, { useState } from "react";
import { StaffShell } from "@/components/staff/StaffShell";
import { LeagueNavigation } from "@/components/staff/LeagueNavigation";
import { MatchRow } from "@/components/MatchRow";
import { useLeagueWorkspace } from "@/lib/hooks/useLeagueWorkspace";
import { MatchesApi } from "@/lib/api/matches";
import { ApiError } from "@/lib/api/client";
import { MatchRecord } from "@/types";

export default function MatchdayControlPage() {
  const { workspace, loading, error, reload } = useLeagueWorkspace();
  const [scoreInput, setScoreInput] = useState<{ id: string; home: string; away: string } | null>(null);
  const [postponeTarget, setPostponeTarget] = useState<MatchRecord | null>(null);
  const [postponeReason, setPostponeReason] = useState("");
  const [rescheduleTarget, setRescheduleTarget] = useState<MatchRecord | null>(null);
  const [rescheduleAt, setRescheduleAt] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const matches = workspace.matches.filter((m) => m.matchday === workspace.matchdayPlayed || m.status !== "Finished");

  const countBy = (status: MatchRecord["status"]) => workspace.matches.filter((m) => m.status === status).length;

  const handleSubmitResult = async (id: string) => {
    if (!scoreInput || scoreInput.id !== id) return;
    const homeScore = Number(scoreInput.home);
    const awayScore = Number(scoreInput.away);
    if (!Number.isFinite(homeScore) || !Number.isFinite(awayScore)) return;

    setBusyId(id);
    setActionError(null);
    try {
      await MatchesApi.recordResult(id, { homeScore, awayScore });
      setScoreInput(null);
      await reload();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Could not record the result.");
    } finally {
      setBusyId(null);
    }
  };

  const openPostpone = (m: MatchRecord) => {
    setActionError(null);
    setPostponeTarget(m);
    setPostponeReason("");
  };

  const confirmPostpone = async () => {
    if (!postponeTarget || !postponeReason.trim()) return;
    setBusyId(postponeTarget.id);
    setActionError(null);
    try {
      await MatchesApi.setStatus(postponeTarget.id, "Postponed", postponeReason.trim());
      setPostponeTarget(null);
      await reload();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Could not postpone the match.");
    } finally {
      setBusyId(null);
    }
  };

  const openReschedule = (m: MatchRecord) => {
    setActionError(null);
    setRescheduleTarget(m);
    // Default to the match's current kickoff so the picker starts somewhere sane.
    setRescheduleAt(`${m.date}T${m.kickoff}`);
  };

  const confirmReschedule = async () => {
    if (!rescheduleTarget || !rescheduleAt) return;
    setBusyId(rescheduleTarget.id);
    setActionError(null);
    try {
      await MatchesApi.reschedule(rescheduleTarget.id, new Date(rescheduleAt).toISOString());
      setRescheduleTarget(null);
      await reload();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Could not reschedule the match.");
    } finally {
      setBusyId(null);
    }
  };

  if (loading || error) {
    return (
      <StaffShell requiredRoles={["League"]} pageTitle="Matchday control" eyebrow="FFMS league manager" roleLabel="League manager" navigation={<LeagueNavigation />}>
        <div className="staff-empty"><strong>{error ?? "Loading matchday…"}</strong></div>
      </StaffShell>
    );
  }

  return (
    <StaffShell
      requiredRoles={["League"]}
      pageTitle="Matchday control"
      eyebrow="FFMS league manager"
      roleLabel="League manager"
      navigation={<LeagueNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>Matchday control</h2>
          <p>Live status and result entry for Matchday {workspace.matchdayPlayed}.</p>
        </div>
      </div>

      {actionError && <div className="alert alert-danger">{actionError}</div>}

      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Scheduled</p>
            <p className="staff-stat__value">{countBy("Scheduled")}</p>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Result pending</p>
            <p className="staff-stat__value text-warning">{countBy("Result pending")}</p>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Finished</p>
            <p className="staff-stat__value text-success">{countBy("Finished")}</p>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Postponed</p>
            <p className="staff-stat__value text-danger">{countBy("Postponed")}</p>
          </div>
        </div>
      </div>

      <section className="staff-card">
        <div className="staff-card__header">
          <h3>Matches needing attention</h3>
        </div>
        <div className="staff-card__body">
          {matches.length === 0 ? (
            <div className="staff-empty"><strong>Nothing to action right now.</strong></div>
          ) : (
            <ul className="match-list">
              {matches.map((m) => (
                <li key={m.id} className="d-flex flex-column gap-2 border-bottom pb-3 mb-3">
                  <MatchRow match={m} />
                  <div className="d-flex flex-wrap gap-2 align-items-center mt-1">
                    <span className="small text-muted fw-semibold">Actions:</span>

                    {(m.status === "Scheduled" || m.status === "Result pending") && (
                      <>
                        {scoreInput?.id === m.id ? (
                          <form
                            className="d-flex align-items-center gap-2"
                            onSubmit={(e) => {
                              e.preventDefault();
                              handleSubmitResult(m.id);
                            }}
                          >
                            <input
                              className="form-control form-control-sm"
                              style={{ width: 60 }}
                              type="number"
                              min={0}
                              max={99}
                              value={scoreInput.home}
                              onChange={(ev) => setScoreInput({ ...scoreInput, home: ev.target.value })}
                              required
                              autoFocus
                            />
                            <span>–</span>
                            <input
                              className="form-control form-control-sm"
                              style={{ width: 60 }}
                              type="number"
                              min={0}
                              max={99}
                              value={scoreInput.away}
                              onChange={(ev) => setScoreInput({ ...scoreInput, away: ev.target.value })}
                              required
                            />
                            <button type="submit" className="btn btn-sm btn-success" disabled={busyId === m.id}>
                              {busyId === m.id ? "Saving…" : "Confirm"}
                            </button>
                            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setScoreInput(null)}>
                              Cancel
                            </button>
                          </form>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-success"
                            onClick={() => setScoreInput({ id: m.id, home: "0", away: "0" })}
                          >
                            Enter result
                          </button>
                        )}
                      </>
                    )}

                    {m.status !== "Postponed" && m.status !== "Finished" && (
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => openPostpone(m)}
                        disabled={busyId === m.id}
                      >
                        Postpone
                      </button>
                    )}

                    {m.status === "Postponed" && (
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => openReschedule(m)}
                        disabled={busyId === m.id}
                      >
                        Reschedule
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {postponeTarget && (
        <div
          style={{ position: "fixed", inset: 0, zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(15,23,42,.55)", padding: "1rem" }}
          onClick={() => setPostponeTarget(null)}
        >
          <div
            style={{ width: "100%", maxWidth: 420, borderRadius: "var(--ffms-radius)", background: "var(--ffms-white)", boxShadow: "0 24px 48px rgba(15,23,42,.2)", padding: "1.5rem" }}
            role="dialog" aria-modal="true" aria-labelledby="postpone-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="postpone-modal-title" style={{ margin: "0 0 .4rem", fontSize: "1rem", fontWeight: 700 }}>
              Postpone {postponeTarget.homeCode} vs {postponeTarget.awayCode}?
            </h3>
            <p className="text-muted small" style={{ margin: "0 0 1rem" }}>
              Scheduled for {postponeTarget.displayTime}. A reason is required so the clubs know what happened.
            </p>
            <div className="form-field">
              <label htmlFor="postpone-reason">Reason</label>
              <textarea
                id="postpone-reason"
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
              <button type="button" className="btn-ffms btn-ffms-outline" onClick={() => setPostponeTarget(null)}>Cancel</button>
              <button
                type="button"
                className="btn-ffms btn-ffms-danger"
                onClick={confirmPostpone}
                disabled={!postponeReason.trim() || busyId === postponeTarget.id}
              >
                {busyId === postponeTarget.id ? "Postponing…" : "Postpone match"}
              </button>
            </div>
          </div>
        </div>
      )}

      {rescheduleTarget && (
        <div
          style={{ position: "fixed", inset: 0, zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(15,23,42,.55)", padding: "1rem" }}
          onClick={() => setRescheduleTarget(null)}
        >
          <div
            style={{ width: "100%", maxWidth: 420, borderRadius: "var(--ffms-radius)", background: "var(--ffms-white)", boxShadow: "0 24px 48px rgba(15,23,42,.2)", padding: "1.5rem" }}
            role="dialog" aria-modal="true" aria-labelledby="reschedule-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="reschedule-modal-title" style={{ margin: "0 0 .4rem", fontSize: "1rem", fontWeight: 700 }}>
              Reschedule {rescheduleTarget.homeCode} vs {rescheduleTarget.awayCode}
            </h3>
            {rescheduleTarget.postponeReason && (
              <p className="text-muted small" style={{ margin: "0 0 1rem" }}>
                Postponed: {rescheduleTarget.postponeReason}
              </p>
            )}
            <div className="form-field">
              <label htmlFor="reschedule-at">New kickoff date &amp; time</label>
              <input
                id="reschedule-at"
                type="datetime-local"
                className="form-control"
                value={rescheduleAt}
                onChange={(e) => setRescheduleAt(e.target.value)}
                autoFocus
                required
              />
            </div>
            <div style={{ display: "flex", gap: ".75rem", justifyContent: "flex-end", marginTop: "1rem" }}>
              <button type="button" className="btn-ffms btn-ffms-outline" onClick={() => setRescheduleTarget(null)}>Cancel</button>
              <button
                type="button"
                className="btn-ffms btn-ffms-green"
                onClick={confirmReschedule}
                disabled={!rescheduleAt || busyId === rescheduleTarget.id}
              >
                {busyId === rescheduleTarget.id ? "Saving…" : "Confirm new kickoff"}
              </button>
            </div>
          </div>
        </div>
      )}
    </StaffShell>
  );
}
