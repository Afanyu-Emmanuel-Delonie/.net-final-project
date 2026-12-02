"use client";

import React, { useState } from "react";
import { StaffShell } from "@/components/staff/StaffShell";
import { LeagueNavigation } from "@/components/staff/LeagueNavigation";
import { MatchRow } from "@/components/MatchRow";
import { demoLeagueWorkspace } from "@/lib/services/leagueWorkspaceService";
import { ClubBrand } from "@/lib/brand";
import { MatchRecord } from "@/types";

export default function CalendarPage() {
  const w = demoLeagueWorkspace;
  const [matches, setMatches] = useState<MatchRecord[]>(w.matches);
  const [round, setRound] = useState<"Round 1" | "Round 2">("Round 1");
  const [view, setView] = useState<"matchday" | "club">("matchday");
  const [selectedClub, setSelectedClub] = useState<string>("RAY");

  // Add match modal state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [homeCode, setHomeCode] = useState("RAY");
  const [awayCode, setAwayCode] = useState("POL");
  const [stadium, setStadium] = useState("Kigali Pelé Stadium");
  const [dateStr, setDateStr] = useState("2026-11-28");
  const [timeStr, setTimeStr] = useState("15:00");

  const filteredMatches = matches.filter((m) => {
    if (m.round !== round) return false;
    if (view === "club" && m.homeCode !== selectedClub && m.awayCode !== selectedClub) {
      return false;
    }
    return true;
  });

  const handleAddMatch = (e: React.FormEvent) => {
    e.preventDefault();
    const newMatch: MatchRecord = {
      id: `m-${Date.now()}`,
      round,
      matchday: 9,
      homeCode,
      awayCode,
      stadium,
      date: dateStr,
      kickoff: timeStr,
      displayTime: `${dateStr}, ${timeStr}`,
      status: "Scheduled",
      score: null,
      referee: null,
      squadHome: false,
      squadAway: false,
      postponeReason: null,
    };
    setMatches((prev) => [...prev, newMatch]);
    setIsAddOpen(false);
  };

  return (
    <StaffShell
      pageTitle="Fixture calendar"
      eyebrow="FFMS league manager"
      roleLabel="League manager"
      userName="Alice Uwase"
      userRole="League manager"
      userInitials="AU"
      navigation={<LeagueNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>Fixture calendar</h2>
          <p>
            {w.seasonName} season, {round}.
          </p>
        </div>
        <button
          className="btn-ffms btn-ffms-green"
          type="button"
          onClick={() => setIsAddOpen(true)}
        >
          Add match
        </button>
      </div>

      <div className="d-flex flex-wrap align-items-center gap-3 mb-3">
        <nav className="pill-tabs" aria-label="Round">
          <button
            type="button"
            className={round === "Round 1" ? "is-active" : ""}
            onClick={() => setRound("Round 1")}
          >
            Round 1 · Sep–Dec
          </button>
          <button
            type="button"
            className={round === "Round 2" ? "is-active" : ""}
            onClick={() => setRound("Round 2")}
          >
            Round 2 · Jan–May
          </button>
        </nav>

        <nav className="pill-tabs" aria-label="Calendar view">
          <button
            type="button"
            className={view === "matchday" ? "is-active" : ""}
            onClick={() => setView("matchday")}
          >
            By matchday
          </button>
          <button
            type="button"
            className={view === "club" ? "is-active" : ""}
            onClick={() => setView("club")}
          >
            By club
          </button>
        </nav>

        {view === "club" && (
          <div className="d-flex align-items-center gap-2">
            <select
              className="form-select form-select-sm"
              value={selectedClub}
              onChange={(e) => setSelectedClub(e.target.value)}
            >
              {w.seasonClubs.map((c) => (
                <option key={c.code} value={c.code}>
                  {ClubBrand.nameFor(c.code)}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <section className="staff-card">
        <div className="staff-card__header">
          <h3>
            {view === "matchday"
              ? `Matchday ${w.matchdayPlayed}`
              : `${ClubBrand.nameFor(selectedClub)} fixtures`}
          </h3>
        </div>
        <div className="staff-card__body">
          {filteredMatches.length === 0 ? (
            <div className="staff-empty">
              <strong>No fixtures found.</strong> Add matches to this round to populate the calendar.
            </div>
          ) : (
            <ul className="match-list">
              {filteredMatches.map((m) => (
                <li key={m.id}>
                  <MatchRow match={m} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Add Match Modal */}
      {isAddOpen && (
        <div
          className="modal fade show d-block"
          tabIndex={-1}
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <form onSubmit={handleAddMatch}>
                <div className="modal-header">
                  <h2 className="modal-title fs-5">Add match fixture</h2>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setIsAddOpen(false)}
                  />
                </div>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Home club</label>
                    <select
                      className="form-select"
                      value={homeCode}
                      onChange={(e) => setHomeCode(e.target.value)}
                    >
                      {w.seasonClubs.map((c) => (
                        <option key={c.code} value={c.code}>
                          {ClubBrand.nameFor(c.code)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Away club</label>
                    <select
                      className="form-select"
                      value={awayCode}
                      onChange={(e) => setAwayCode(e.target.value)}
                    >
                      {w.seasonClubs.map((c) => (
                        <option key={c.code} value={c.code}>
                          {ClubBrand.nameFor(c.code)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Stadium</label>
                    <input
                      className="form-control"
                      type="text"
                      value={stadium}
                      onChange={(e) => setStadium(e.target.value)}
                      required
                    />
                  </div>
                  <div className="row g-2">
                    <div className="col-6 mb-3">
                      <label className="form-label">Date</label>
                      <input
                        className="form-control"
                        type="date"
                        value={dateStr}
                        onChange={(e) => setDateStr(e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-6 mb-3">
                      <label className="form-label">Kickoff time</label>
                      <input
                        className="form-control"
                        type="time"
                        value={timeStr}
                        onChange={(e) => setTimeStr(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setIsAddOpen(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Create fixture
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </StaffShell>
  );
}
