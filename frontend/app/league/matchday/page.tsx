"use client";

import React, { useState } from "react";
import { StaffShell } from "@/components/staff/StaffShell";
import { LeagueNavigation } from "@/components/staff/LeagueNavigation";
import { MatchRow } from "@/components/MatchRow";
import { demoLeagueWorkspace } from "@/lib/services/leagueWorkspaceService";
import { MatchRecord } from "@/types";

export default function MatchdayControlPage() {
  const [matches, setMatches] = useState<MatchRecord[]>(demoLeagueWorkspace.matches);

  const [scoreInput, setScoreInput] = useState<{ id: string; value: string } | null>(null);

  const handleUpdateStatus = (id: string, newStatus: MatchRecord["status"], score?: string) => {
    setMatches((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              status: newStatus,
              ...(score !== undefined ? { score } : {}),
            }
          : m
      )
    );
  };

  const countBy = (status: MatchRecord["status"]) =>
    matches.filter((m) => m.status === status).length;

  return (
    <StaffShell
      pageTitle="Matchday control"
      eyebrow="FFMS league manager"
      roleLabel="League manager"
      userName="Alice Uwase"
      userRole="League manager"
      userInitials="AU"
      navigation={<LeagueNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>Matchday control</h2>
          <p>Live status and result entry for Matchday {demoLeagueWorkspace.matchdayPlayed}.</p>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-6 col-md-2">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Scheduled</p>
            <p className="staff-stat__value">{countBy("Scheduled")}</p>
          </div>
        </div>
        <div className="col-6 col-md-2">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">In play</p>
            <p className="staff-stat__value text-primary">{countBy("In play")}</p>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Result pending</p>
            <p className="staff-stat__value text-warning">{countBy("Result pending")}</p>
          </div>
        </div>
        <div className="col-6 col-md-2">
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
          <h3>Matchday matches</h3>
        </div>
        <div className="staff-card__body">
          <ul className="match-list">
            {matches.map((m) => (
              <li key={m.id} className="d-flex flex-column gap-2 border-bottom pb-3 mb-3">
                <MatchRow match={m} />
                <div className="d-flex flex-wrap gap-2 align-items-center mt-1">
                  <span className="small text-muted fw-semibold">Update status:</span>
                  {m.status === "Scheduled" && (
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => handleUpdateStatus(m.id, "In play", "0–0")}
                    >
                      Start match (Kick off)
                    </button>
                  )}
                  {m.status === "In play" && (
                    <>
                      {scoreInput?.id === m.id ? (
                        <form
                          className="d-flex align-items-center gap-2"
                          onSubmit={(e) => {
                            e.preventDefault();
                            handleUpdateStatus(m.id, "Result pending", scoreInput.value);
                            setScoreInput(null);
                          }}
                        >
                          <input
                            className="form-control form-control-sm"
                            style={{ width: 80 }}
                            placeholder="e.g. 2–1"
                            value={scoreInput.value}
                            onChange={(ev) => setScoreInput({ id: m.id, value: ev.target.value })}
                            required
                            autoFocus
                          />
                          <button type="submit" className="btn btn-sm btn-success">Confirm</button>
                          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setScoreInput(null)}>Cancel</button>
                        </form>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-success"
                          onClick={() => setScoreInput({ id: m.id, value: m.score ?? "" })}
                        >
                          Final whistle (enter score)
                        </button>
                      )}
                    </>
                  )}
                  {m.status === "Result pending" && (
                    <button
                      type="button"
                      className="btn btn-sm btn-success"
                      onClick={() => handleUpdateStatus(m.id, "Finished", "1–1")}
                    >
                      Approve referee result
                    </button>
                  )}
                  {m.status !== "Postponed" && (
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => handleUpdateStatus(m.id, "Postponed")}
                    >
                      Postpone
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </StaffShell>
  );
}
