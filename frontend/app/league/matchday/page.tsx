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

  const handlePostpone = async (id: string) => {
    setBusyId(id);
    setActionError(null);
    try {
      await MatchesApi.setStatus(id, "Postponed");
      await reload();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Could not postpone the match.");
    } finally {
      setBusyId(null);
    }
  };

  const handleReschedule = async (id: string) => {
    setBusyId(id);
    setActionError(null);
    try {
      await MatchesApi.setStatus(id, "Scheduled");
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
                        onClick={() => handlePostpone(m.id)}
                        disabled={busyId === m.id}
                      >
                        Postpone
                      </button>
                    )}

                    {m.status === "Postponed" && (
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => handleReschedule(m.id)}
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
    </StaffShell>
  );
}
