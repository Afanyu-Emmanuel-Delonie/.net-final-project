"use client";

import React, { useEffect, useState } from "react";
import { StaffShell } from "@/components/staff/StaffShell";
import { LeagueNavigation } from "@/components/staff/LeagueNavigation";
import { MatchRow } from "@/components/MatchRow";
import { useLeagueWorkspace } from "@/lib/hooks/useLeagueWorkspace";
import { ClubBrand } from "@/lib/brand";
import { ClubsApi, ClubProfile } from "@/lib/api/clubs";
import { MatchesApi } from "@/lib/api/matches";
import { ApiError } from "@/lib/api/client";

export default function CalendarPage() {
  const { workspace, loading, error, reload } = useLeagueWorkspace();
  const [round, setRound] = useState<"Round 1" | "Round 2">("Round 1");
  const [view, setView] = useState<"matchday" | "club">("matchday");
  const [selectedClub, setSelectedClub] = useState<string>("");

  const [clubs, setClubs] = useState<ClubProfile[]>([]);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [homeClubId, setHomeClubId] = useState("");
  const [awayClubId, setAwayClubId] = useState("");
  const [stadium, setStadium] = useState("");
  const [dateStr, setDateStr] = useState("");
  const [timeStr, setTimeStr] = useState("15:00");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (workspace.seasonClubs[0] && !selectedClub) setSelectedClub(workspace.seasonClubs[0].code);
  }, [workspace.seasonClubs, selectedClub]);

  useEffect(() => {
    if (!isAddOpen) return;
    ClubsApi.list().then((list) => {
      setClubs(list);
      setHomeClubId(list[0]?.id ?? "");
      setAwayClubId(list[1]?.id ?? "");
    });
  }, [isAddOpen]);

  const filteredMatches = workspace.matches.filter((m) => {
    if (m.round !== round) return false;
    if (view === "club" && m.homeCode !== selectedClub && m.awayCode !== selectedClub) {
      return false;
    }
    return true;
  });

  const handleAddMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workspace.seasonId || !homeClubId || !awayClubId || !dateStr || !timeStr) return;
    if (homeClubId === awayClubId) {
      setFormError("Home and away club must be different.");
      return;
    }

    setSaving(true);
    setFormError(null);
    try {
      await MatchesApi.create({
        seasonId: workspace.seasonId,
        homeClubId,
        awayClubId,
        kickoffAt: new Date(`${dateStr}T${timeStr}:00`).toISOString(),
        venue: stadium || null,
      });
      setIsAddOpen(false);
      await reload();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Could not create the fixture.");
    } finally {
      setSaving(false);
    }
  };

  if (loading || error) {
    return (
      <StaffShell requiredRoles={["League"]} pageTitle="Fixture calendar" eyebrow="FFMS league manager" roleLabel="League manager" navigation={<LeagueNavigation />}>
        <div className="staff-empty"><strong>{error ?? "Loading calendar…"}</strong></div>
      </StaffShell>
    );
  }

  return (
    <StaffShell
      requiredRoles={["League"]}
      pageTitle="Fixture calendar"
      eyebrow="FFMS league manager"
      roleLabel="League manager"
      navigation={<LeagueNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>Fixture calendar</h2>
          <p>
            {workspace.seasonName} season, {round}.
          </p>
        </div>
        <button
          className="btn-ffms btn-ffms-green"
          type="button"
          onClick={() => setIsAddOpen(true)}
          disabled={!workspace.seasonId}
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
            Round 1
          </button>
          <button
            type="button"
            className={round === "Round 2" ? "is-active" : ""}
            onClick={() => setRound("Round 2")}
          >
            Round 2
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
              {workspace.seasonClubs.map((c) => (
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
              ? `${round} fixtures`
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
                  {formError && <div className="alert alert-danger">{formError}</div>}
                  <div className="mb-3">
                    <label className="form-label">Home club</label>
                    <select
                      className="form-select"
                      value={homeClubId}
                      onChange={(e) => setHomeClubId(e.target.value)}
                    >
                      {clubs.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Away club</label>
                    <select
                      className="form-select"
                      value={awayClubId}
                      onChange={(e) => setAwayClubId(e.target.value)}
                    >
                      {clubs.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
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
                    disabled={saving}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? "Creating…" : "Create fixture"}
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
