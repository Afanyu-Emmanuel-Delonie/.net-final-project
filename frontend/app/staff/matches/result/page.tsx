"use client";

import React, { useState } from "react";
import Link from "next/link";
import { StaffShell } from "@/components/staff/StaffShell";
import { StaffNavigation } from "@/components/staff/StaffNavigation";

interface MatchEvent {
  id: string;
  minute: number;
  type: "Goal" | "Yellow card" | "Red card" | "Substitution";
  team: string;
  player: string;
}

const initialEvents: MatchEvent[] = [
  { id: "e1", minute: 23, type: "Goal", team: "Rayon Sports", player: "Amadou Traore" },
  { id: "e2", minute: 41, type: "Yellow card", team: "Police FC", player: "Eric Twagirayezu" },
  { id: "e3", minute: 67, type: "Goal", team: "Police FC", player: "Claude Bizimana" },
  { id: "e4", minute: 82, type: "Goal", team: "Rayon Sports", player: "Kelvin Mushimiyimana" },
];

export default function MatchResultPage() {
  const [homeScore, setHomeScore] = useState<number>(2);
  const [awayScore, setAwayScore] = useState<number>(1);
  const [status, setStatus] = useState("Completed");
  const [events, setEvents] = useState<MatchEvent[]>(initialEvents);
  const [newEventModal, setNewEventModal] = useState(false);
  const [eventMin, setEventMin] = useState<number>(45);
  const [eventType, setEventType] = useState<MatchEvent["type"]>("Goal");
  const [eventTeam, setEventTeam] = useState("Rayon Sports");
  const [eventPlayer, setEventPlayer] = useState("");
  const [saved, setSaved] = useState(false);

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventPlayer) return;
    const item: MatchEvent = {
      id: `ev-${Date.now()}`,
      minute: eventMin,
      type: eventType,
      team: eventTeam,
      player: eventPlayer,
    };
    setEvents((prev) => [...prev, item].sort((a, b) => a.minute - b.minute));
    setNewEventModal(false);
    setEventPlayer("");
  };

  const handleSaveResult = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
  };

  return (
    <StaffShell
      pageTitle="Enter match result"
      eyebrow="FFMS operations staff"
      roleLabel="Operations staff"
      userName="Operations Team"
      userRole="Operations Staff"
      userInitials="OP"
      navigation={<StaffNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>Enter match result</h2>
          <p>Record the final score and match events for the fixture assigned to you.</p>
        </div>
        <span className="staff-status staff-status--pending">Result pending</span>
      </div>

      {saved && (
        <div className="alert alert-success mb-4" role="alert">
          <strong>Match result submitted!</strong> Score {homeScore}–{awayScore} and events have been published to the league standings.
        </div>
      )}

      <form onSubmit={handleSaveResult}>
        <section className="staff-card mb-4" aria-labelledby="match-details-title">
          <div className="staff-card__header">
            <h3 id="match-details-title">Rayon Sports v Police FC</h3>
            <span className="staff-help">Matchday 9 · 28 November 2026</span>
          </div>
          <div className="staff-card__body">
            <p className="staff-help mb-3">Kigali Pelé Stadium · Kick-off 15:00 · Referee: Alice Mukamana</p>
            <div className="row g-3 align-items-end">
              <div className="col-6 col-md-4">
                <label className="form-label" htmlFor="homeScore">
                  Rayon Sports score *
                </label>
                <input
                  className="form-control form-control-lg text-center font-monospace fw-bold"
                  id="homeScore"
                  type="number"
                  min="0"
                  max="99"
                  value={homeScore}
                  onChange={(e) => setHomeScore(Number(e.target.value))}
                  required
                />
              </div>
              <div className="col-6 col-md-4">
                <label className="form-label" htmlFor="awayScore">
                  Police FC score *
                </label>
                <input
                  className="form-control form-control-lg text-center font-monospace fw-bold"
                  id="awayScore"
                  type="number"
                  min="0"
                  max="99"
                  value={awayScore}
                  onChange={(e) => setAwayScore(Number(e.target.value))}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label" htmlFor="matchStatus">
                  Match status *
                </label>
                <select
                  className="form-select form-select-lg"
                  id="matchStatus"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  required
                >
                  <option value="Completed">Completed</option>
                  <option value="In play">In play</option>
                  <option value="Abandoned">Abandoned</option>
                  <option value="Postponed">Postponed</option>
                </select>
              </div>
            </div>
          </div>
        </section>

        <section className="staff-card mb-4" aria-labelledby="events-title">
          <div className="staff-card__header">
            <div>
              <h3 id="events-title">Match events</h3>
              <p className="staff-help mb-0">Add each event in the order it happened.</p>
            </div>
            <button
              className="btn btn-outline-primary"
              type="button"
              onClick={() => setNewEventModal(true)}
            >
              Add event
            </button>
          </div>
          <div className="staff-card__body">
            <div className="staff-table-wrap">
              <table className="table staff-table">
                <thead>
                  <tr>
                    <th scope="col">Minute</th>
                    <th scope="col">Event</th>
                    <th scope="col">Team</th>
                    <th scope="col">Player</th>
                    <th scope="col">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((ev) => (
                    <tr key={ev.id}>
                      <td className="fw-bold font-monospace">{ev.minute}&apos;</td>
                      <td>
                        <span
                          className={`badge ${
                            ev.type === "Goal"
                              ? "bg-success"
                              : ev.type === "Yellow card"
                              ? "bg-warning text-dark"
                              : ev.type === "Red card"
                              ? "bg-danger"
                              : "bg-info text-dark"
                          }`}
                        >
                          {ev.type}
                        </span>
                      </td>
                      <td>{ev.team}</td>
                      <td>{ev.player}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-sm btn-link text-danger p-0 text-decoration-none"
                          onClick={() => setEvents((prev) => prev.filter((x) => x.id !== ev.id))}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <div className="d-flex justify-content-end gap-2 mb-4">
          <Link className="btn btn-outline-secondary" href="/staff/dashboard">
            Back
          </Link>
          <button type="submit" className="btn-ffms btn-ffms-green">
            Submit match result
          </button>
        </div>
      </form>

      {/* Add event modal */}
      {newEventModal && (
        <div
          className="modal fade show d-block"
          tabIndex={-1}
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <form onSubmit={handleAddEvent}>
                <div className="modal-header">
                  <h2 className="modal-title fs-5">Add match event</h2>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setNewEventModal(false)}
                  />
                </div>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Minute</label>
                    <input
                      className="form-control"
                      type="number"
                      min="1"
                      max="120"
                      value={eventMin}
                      onChange={(e) => setEventMin(Number(e.target.value))}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Event type</label>
                    <select
                      className="form-select"
                      value={eventType}
                      onChange={(e) => setEventType(e.target.value as MatchEvent["type"])}
                    >
                      <option value="Goal">Goal</option>
                      <option value="Yellow card">Yellow card</option>
                      <option value="Red card">Red card</option>
                      <option value="Substitution">Substitution</option>
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Team</label>
                    <select
                      className="form-select"
                      value={eventTeam}
                      onChange={(e) => setEventTeam(e.target.value)}
                    >
                      <option value="Rayon Sports">Rayon Sports</option>
                      <option value="Police FC">Police FC</option>
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Player name</label>
                    <input
                      className="form-control"
                      type="text"
                      placeholder="e.g. Claude Bizimana"
                      value={eventPlayer}
                      onChange={(e) => setEventPlayer(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setNewEventModal(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Add event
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
