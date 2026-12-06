"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import { StaffShell } from "@/components/staff/StaffShell";
import { StaffNavigation } from "@/components/staff/StaffNavigation";
import { Crest } from "@/components/Crest";
import { ClubBrand } from "@/lib/brand";
import { IconX, IconArrowLeft } from "@/components/staff/icons";
import { demoLeagueWorkspace } from "@/lib/services/leagueWorkspaceService";
import { MatchRecord } from "@/types";

function IconBall({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="#1a1a1a" />
      {/* pentagon patches */}
      <polygon points="12,5 14.5,7.5 13.5,10.5 10.5,10.5 9.5,7.5" fill="white" opacity="0.9" />
      <polygon points="5.5,9.5 8.5,9 10,11.5 8.5,14 5.5,13" fill="white" opacity="0.9" />
      <polygon points="18.5,9.5 15.5,9 14,11.5 15.5,14 18.5,13" fill="white" opacity="0.9" />
      <polygon points="8,17.5 9,14.5 12,14 15,14.5 16,17.5 12,19" fill="white" opacity="0.9" />
      {/* seam lines */}
      <line x1="12" y1="5" x2="12" y2="3" stroke="white" strokeWidth="0.8" opacity="0.5" />
      <line x1="14.5" y1="7.5" x2="18.5" y2="9.5" stroke="white" strokeWidth="0.8" opacity="0.5" />
      <line x1="9.5" y1="7.5" x2="5.5" y2="9.5" stroke="white" strokeWidth="0.8" opacity="0.5" />
      <line x1="8.5" y1="14" x2="8" y2="17.5" stroke="white" strokeWidth="0.8" opacity="0.5" />
      <line x1="15.5" y1="14" x2="16" y2="17.5" stroke="white" strokeWidth="0.8" opacity="0.5" />
      <circle cx="12" cy="12" r="9" fill="none" stroke="#1a1a1a" strokeWidth="0.5" />
    </svg>
  );
}

function IconCardYellow({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <rect x="5" y="2" width="14" height="20" rx="2.5" fill="#FBBF24" />
      <rect x="5" y="2" width="14" height="20" rx="2.5" fill="none" stroke="#D97706" strokeWidth="1" />
    </svg>
  );
}

function IconCardRed({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <rect x="5" y="2" width="14" height="20" rx="2.5" fill="#EF4444" />
      <rect x="5" y="2" width="14" height="20" rx="2.5" fill="none" stroke="#B91C1C" strokeWidth="1" />
    </svg>
  );
}

function IconSub({ size = 16, color = "currentColor" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {/* arrow up (player on) — green */}
      <path d="M17 3v11" stroke="#16a34a" strokeWidth={2.2} />
      <path d="M13.5 7.5 17 3l3.5 4.5" stroke="#16a34a" strokeWidth={2.2} />
      {/* arrow down (player off) — red */}
      <path d="M7 21V10" stroke="#EF4444" strokeWidth={2.2} />
      <path d="M3.5 16.5 7 21l3.5-4.5" stroke="#EF4444" strokeWidth={2.2} />
    </svg>
  );
}

interface MatchEvent {
  id: string;
  minute: number;
  type: "Goal" | "Yellow card" | "Red card" | "Substitution";
  team: "home" | "away";
  player: string;
  detail?: string;
}

const EVENT_ICON_NODES: Record<MatchEvent["type"], React.ReactNode> = {
  "Goal":         <IconBall size={18} />,
  "Yellow card":  <IconCardYellow size={14} />,
  "Red card":     <IconCardRed size={14} />,
  "Substitution": <IconSub size={17} />,
};

const EVENT_COLORS: Record<MatchEvent["type"], string> = {
  "Goal":         "var(--ffms-green)",
  "Yellow card":  "#D97706",
  "Red card":     "var(--bs-danger)",
  "Substitution": "var(--ffms-sky-ink)",
};

const MATCH_STATUSES: MatchRecord["status"][] = ["Scheduled", "In play", "Result pending", "Finished", "Postponed"];

// Seed events for the one match this screen originally shipped with a worked example for.
const SEEDED_EVENTS: Record<string, MatchEvent[]> = {
  m1: [
    { id: "e1", minute: 23, type: "Goal",        team: "home", player: "Amadou Traore" },
    { id: "e2", minute: 41, type: "Yellow card", team: "away", player: "Eric Twagirayezu" },
    { id: "e3", minute: 67, type: "Goal",        team: "away", player: "Claude Bizimana" },
    { id: "e4", minute: 82, type: "Goal",        team: "home", player: "Kelvin Mushimiyimana" },
  ],
};

function parseScore(score: string | null): [number, number] {
  if (!score) return [0, 0];
  const parts = score.split(/[^0-9]+/).filter(Boolean).map(Number);
  return [parts[0] ?? 0, parts[1] ?? 0];
}

export default function MatchResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const match = demoLeagueWorkspace.matches.find((m) => m.id === id) ?? demoLeagueWorkspace.matches[0];

  const [initialHome, initialAway] = parseScore(match.score);
  const [homeScore, setHomeScore] = useState(initialHome);
  const [awayScore, setAwayScore] = useState(initialAway);
  const [matchStatus, setMatchStatus] = useState<MatchRecord["status"]>(match.status);
  const [events, setEvents]           = useState<MatchEvent[]>(SEEDED_EVENTS[match.id] ?? []);
  const [saved, setSaved]             = useState(false);
  const [modalOpen, setModalOpen]     = useState(false);

  const [form, setForm] = useState({
    minute: 45,
    type: "Goal" as MatchEvent["type"],
    team: "home" as "home" | "away",
    player: "",
    detail: "",
  });

  const homeName = ClubBrand.nameFor(match.homeCode);
  const awayName = ClubBrand.nameFor(match.awayCode);

  const homeGoals = events.filter((e) => e.type === "Goal" && e.team === "home").length;
  const awayGoals = events.filter((e) => e.type === "Goal" && e.team === "away").length;

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.player) return;
    setEvents((prev) =>
      [...prev, { id: `ev-${Date.now()}`, ...form }].sort((a, b) => a.minute - b.minute)
    );
    if (form.type === "Goal") {
      if (form.team === "home") setHomeScore((s) => s + 1);
      else setAwayScore((s) => s + 1);
    }
    setModalOpen(false);
    setForm({ minute: 45, type: "Goal", team: "home", player: "", detail: "" });
  };

  const removeEvent = (ev: MatchEvent) => {
    setEvents((prev) => prev.filter((x) => x.id !== ev.id));
    if (ev.type === "Goal") {
      if (ev.team === "home") setHomeScore((s) => Math.max(0, s - 1));
      else setAwayScore((s) => Math.max(0, s - 1));
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
  };

  const statusBadgeClass =
    matchStatus === "Finished"       ? "staff-status--approved"  :
    matchStatus === "In play"        ? "staff-status--inplay"    :
    matchStatus === "Postponed"      ? "staff-status--rejected"  :
    matchStatus === "Result pending" ? "staff-status--completed" :
                                       "staff-status--scheduled";

  return (
    <StaffShell
      requiredRoles={["Staff"]}
      pageTitle="Match result"
      eyebrow="FFMS operations staff"
      roleLabel="Operations staff"
      navigation={<StaffNavigation />}
    >
      <Link className="btn btn-outline-primary btn-sm mb-3 d-inline-flex align-items-center gap-1" href="/staff/matches">
        <IconArrowLeft size={14} /> Back to matches
      </Link>

      <div className="staff-page-header">
        <div>
          <h2>Enter match result</h2>
          <p>Record the final score and match events — this updates the live standings.</p>
        </div>
        <span className={`staff-status ${statusBadgeClass}`}>{matchStatus}</span>
      </div>

      {saved && (
        <div className="alert alert-success mb-4" role="alert">
          <strong>Result submitted.</strong> Score {homeScore}–{awayScore} has been published to the league standings.
        </div>
      )}

      <form onSubmit={handleSave}>
        {/* ── Scoreboard ── */}
        <section className="staff-card mb-4" aria-labelledby="scoreboard-title">
          <div className="staff-card__header">
            <h3 id="scoreboard-title">Matchday {match.matchday} · {match.displayTime}</h3>
            <span className="staff-help">{match.stadium} · Ref: {match.referee ?? "Unassigned"}</span>
          </div>
          <div className="staff-card__body">
            {/* Teams + score */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr auto 1fr",
                alignItems: "center",
                gap: "1.5rem",
                padding: "1.25rem 0",
              }}
            >
              {/* Home */}
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: ".5rem" }}>
                <Crest code={match.homeCode} />
                <span style={{ fontFamily: "var(--ffms-font-display)", fontWeight: 700, fontSize: "1rem", textAlign: "center" }}>
                  {homeName}
                </span>
                <span style={{ color: "var(--ffms-muted)", fontSize: ".78rem" }}>Home</span>
              </div>

              {/* Score inputs */}
              <div style={{ display: "flex", alignItems: "center", gap: ".75rem" }}>
                <input
                  id="homeScore"
                  type="number"
                  min={0}
                  max={99}
                  value={homeScore}
                  onChange={(e) => setHomeScore(Number(e.target.value))}
                  required
                  aria-label="Home score"
                  style={{
                    width: "3.5rem",
                    textAlign: "center",
                    fontFamily: "var(--ffms-font-display)",
                    fontSize: "2rem",
                    fontWeight: 800,
                    border: "2px solid var(--ffms-line)",
                    borderRadius: "var(--ffms-radius)",
                    padding: ".25rem",
                    color: "var(--ffms-ink)",
                  }}
                />
                <span
                  style={{
                    fontFamily: "var(--ffms-font-display)",
                    fontSize: "1.5rem",
                    fontWeight: 800,
                    color: "var(--ffms-muted)",
                  }}
                >
                  –
                </span>
                <input
                  id="awayScore"
                  type="number"
                  min={0}
                  max={99}
                  value={awayScore}
                  onChange={(e) => setAwayScore(Number(e.target.value))}
                  required
                  aria-label="Away score"
                  style={{
                    width: "3.5rem",
                    textAlign: "center",
                    fontFamily: "var(--ffms-font-display)",
                    fontSize: "2rem",
                    fontWeight: 800,
                    border: "2px solid var(--ffms-line)",
                    borderRadius: "var(--ffms-radius)",
                    padding: ".25rem",
                    color: "var(--ffms-ink)",
                  }}
                />
              </div>

              {/* Away */}
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: ".5rem" }}>
                <Crest code={match.awayCode} />
                <span style={{ fontFamily: "var(--ffms-font-display)", fontWeight: 700, fontSize: "1rem", textAlign: "center" }}>
                  {awayName}
                </span>
                <span style={{ color: "var(--ffms-muted)", fontSize: ".78rem" }}>Away</span>
              </div>
            </div>

            {/* Goals from events (read-only tally) */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: ".6rem .75rem",
                background: "var(--ffms-surface)",
                borderRadius: "var(--ffms-radius)",
                fontSize: ".8rem",
                color: "var(--ffms-muted)",
                marginBottom: "1rem",
              }}
            >
              <span>Goals from events: <strong style={{ color: "var(--ffms-ink)" }}>{homeGoals}</strong></span>
              <span>Goals from events: <strong style={{ color: "var(--ffms-ink)" }}>{awayGoals}</strong></span>
            </div>

            {/* Match status */}
            <div style={{ maxWidth: 280 }}>
              <label className="form-label" htmlFor="matchStatus">Match status</label>
              <select
                id="matchStatus"
                className="form-select"
                value={matchStatus}
                onChange={(e) => setMatchStatus(e.target.value as MatchRecord["status"])}
                required
              >
                {MATCH_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* ── Events timeline ── */}
        <section className="staff-card mb-4" aria-labelledby="events-title">
          <div className="staff-card__header">
            <h3 id="events-title">
              Match events <span className="staff-help">({events.length})</span>
            </h3>
            <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => setModalOpen(true)}>
              + Add event
            </button>
          </div>

          <div className="staff-card__body">
            {events.length === 0 ? (
              <p className="staff-empty" style={{ padding: "1.5rem 0" }}>No events recorded yet.</p>
            ) : (
              <ol className="timeline" style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {events.map((ev) => {
                  const isHome = ev.team === "home";
                  return (
                    <li key={ev.id} style={{ position: "relative", display: "flex", gap: ".75rem", paddingBottom: ".85rem" }}>
                      {/* Connector line */}
                      {ev.id !== events[events.length - 1].id && (
                        <span
                          style={{
                            position: "absolute",
                            left: "1.05rem",
                            top: "1.6rem",
                            bottom: 0,
                            width: 1,
                            background: "var(--ffms-line)",
                          }}
                        />
                      )}

                      {/* Icon dot */}
                      <span
                        style={{
                          display: "grid",
                          placeItems: "center",
                          flexShrink: 0,
                          width: "2.1rem",
                          height: "2.1rem",
                          borderRadius: "50%",
                          background: `color-mix(in srgb, ${EVENT_COLORS[ev.type]} 14%, var(--ffms-white))`,
                          border: `1.5px solid color-mix(in srgb, ${EVENT_COLORS[ev.type]} 35%, transparent)`,
                          fontSize: ".9rem",
                        }}
                        aria-hidden="true"
                      >
                        {EVENT_ICON_NODES[ev.type]}
                      </span>

                      {/* Content */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: ".5rem" }}>
                          <span style={{ fontWeight: 600, fontSize: ".9rem", color: "var(--ffms-ink)" }}>
                            {ev.player}
                          </span>
                          <span
                            style={{
                              fontFamily: "var(--ffms-font-display)",
                              fontWeight: 800,
                              fontSize: ".85rem",
                              color: EVENT_COLORS[ev.type],
                              fontVariantNumeric: "tabular-nums",
                              flexShrink: 0,
                            }}
                          >
                            {ev.minute}&apos;
                          </span>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: ".5rem", marginTop: ".15rem" }}>
                          <span style={{ color: "var(--ffms-muted)", fontSize: ".75rem" }}>
                            {ev.type} · {isHome ? homeName : awayName}
                          </span>
                          {ev.detail && (
                            <span style={{ color: "var(--ffms-muted)", fontSize: ".75rem" }}>· {ev.detail}</span>
                          )}
                        </div>
                      </div>

                      {/* Remove */}
                      <button
                        type="button"
                        className="staff-icon-btn staff-icon-btn--reject"
                        style={{ flexShrink: 0, alignSelf: "center" }}
                        title="Remove event"
                        aria-label={`Remove ${ev.type} by ${ev.player}`}
                        onClick={() => removeEvent(ev)}
                      >
                        <IconX size={13} />
                      </button>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </section>

        {/* Actions */}
        <div className="d-flex justify-content-end gap-2 mb-4">
          <Link className="btn btn-outline-secondary" href="/staff/matches">
            Cancel
          </Link>
          <button type="submit" className="btn-ffms btn-ffms-green">
            Submit result
          </button>
        </div>
      </form>

      {/* ── Add event modal ── */}
      {modalOpen && (
        <div
          className="staff-modal-backdrop"
          onClick={(e) => e.target === e.currentTarget && setModalOpen(false)}
        >
          <div className="staff-modal" role="dialog" aria-modal="true" aria-labelledby="event-modal-title">
            <form onSubmit={handleAddEvent}>
              <div className="d-flex align-items-center justify-content-between mb-3">
                <h3 id="event-modal-title" style={{ margin: 0 }}>Add match event</h3>
                <button type="button" className="btn-close" aria-label="Close" onClick={() => setModalOpen(false)} />
              </div>

              <div className="row g-3">
                <div className="col-4">
                  <label className="form-label">Minute</label>
                  <input
                    className="form-control"
                    type="number"
                    min={1}
                    max={120}
                    value={form.minute}
                    onChange={(e) => setForm({ ...form, minute: Number(e.target.value) })}
                    required
                  />
                </div>
                <div className="col-8">
                  <label className="form-label">Event type</label>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: ".4rem" }}>
                    {([
                      { value: "Goal",         icon: <IconBall size={16} />,        label: "Goal" },
                      { value: "Yellow card",  icon: <IconCardYellow size={13} />,  label: "Yellow card" },
                      { value: "Red card",     icon: <IconCardRed size={13} />,     label: "Red card" },
                      { value: "Substitution", icon: <IconSub size={15} />,         label: "Substitution" },
                    ] as { value: MatchEvent["type"]; icon: React.ReactNode; label: string }[]).map(({ value, icon, label }) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setForm({ ...form, type: value })}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: ".4rem",
                          padding: ".45rem .6rem",
                          borderRadius: "var(--ffms-radius)",
                          border: `2px solid ${
                            form.type === value ? "var(--ffms-green)" : "var(--ffms-line)"
                          }`,
                          background: form.type === value
                            ? "color-mix(in srgb, var(--ffms-green) 10%, white)"
                            : "var(--ffms-white)",
                          fontWeight: 600,
                          fontSize: ".8rem",
                          cursor: "pointer",
                          color: form.type === value ? "var(--ffms-green-dark)" : "var(--ffms-ink)",
                        }}
                      >
                        {icon}
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="col-12">
                  <label className="form-label">Team</label>
                  <div className="d-flex gap-2">
                    {(["home", "away"] as const).map((side) => (
                      <button
                        key={side}
                        type="button"
                        onClick={() => setForm({ ...form, team: side })}
                        style={{
                          flex: 1,
                          padding: ".5rem",
                          borderRadius: "var(--ffms-radius)",
                          border: `2px solid ${form.team === side ? "var(--ffms-green)" : "var(--ffms-line)"}`,
                          background: form.team === side ? "color-mix(in srgb, var(--ffms-green) 10%, white)" : "var(--ffms-white)",
                          fontWeight: 600,
                          fontSize: ".85rem",
                          cursor: "pointer",
                          color: form.team === side ? "var(--ffms-green-dark)" : "var(--ffms-muted)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: ".4rem",
                        }}
                      >
                        <Crest code={side === "home" ? match.homeCode : match.awayCode} />
                        {side === "home" ? homeName : awayName}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="col-12">
                  <label className="form-label">Player name</label>
                  <input
                    className="form-control"
                    type="text"
                    placeholder="e.g. Claude Bizimana"
                    value={form.player}
                    onChange={(e) => setForm({ ...form, player: e.target.value })}
                    required
                  />
                </div>
                {form.type === "Substitution" && (
                  <div className="col-12">
                    <label className="form-label">Player off (optional)</label>
                    <input
                      className="form-control"
                      type="text"
                      placeholder="e.g. Haruna Niyonzima"
                      value={form.detail}
                      onChange={(e) => setForm({ ...form, detail: e.target.value })}
                    />
                  </div>
                )}
              </div>

              <div className="staff-modal__actions mt-3">
                <button type="button" className="btn btn-outline-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Add event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </StaffShell>
  );
}
