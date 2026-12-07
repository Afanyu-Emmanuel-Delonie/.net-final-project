"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { StaffShell } from "@/components/staff/StaffShell";
import { StaffNavigation } from "@/components/staff/StaffNavigation";
import { Crest } from "@/components/Crest";
import { ClubBrand } from "@/lib/brand";
import { IconX, IconArrowLeft } from "@/components/staff/icons";
import { MatchesApi, BackendMatchResponse, BackendMatchEventType, MatchEventInput } from "@/lib/api/matches";
import { ClubsApi, ClubProfile } from "@/lib/api/clubs";
import { PlayersApi, BackendPlayerResponse } from "@/lib/api/players";
import { ApiError } from "@/lib/api/client";

function IconBall({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="#1a1a1a" />
      <polygon points="12,5 14.5,7.5 13.5,10.5 10.5,10.5 9.5,7.5" fill="white" opacity="0.9" />
      <polygon points="5.5,9.5 8.5,9 10,11.5 8.5,14 5.5,13" fill="white" opacity="0.9" />
      <polygon points="18.5,9.5 15.5,9 14,11.5 15.5,14 18.5,13" fill="white" opacity="0.9" />
      <polygon points="8,17.5 9,14.5 12,14 15,14.5 16,17.5 12,19" fill="white" opacity="0.9" />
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

const EVENT_ICON_NODES: Record<BackendMatchEventType, React.ReactNode> = {
  Goal: <IconBall size={18} />,
  OwnGoal: <IconBall size={18} />,
  YellowCard: <IconCardYellow size={14} />,
  RedCard: <IconCardRed size={14} />,
};

const EVENT_LABELS: Record<BackendMatchEventType, string> = {
  Goal: "Goal",
  OwnGoal: "Own goal",
  YellowCard: "Yellow card",
  RedCard: "Red card",
};

const EVENT_COLORS: Record<BackendMatchEventType, string> = {
  Goal: "var(--ffms-green)",
  OwnGoal: "var(--ffms-green)",
  YellowCard: "#D97706",
  RedCard: "var(--bs-danger)",
};

interface PendingEvent extends MatchEventInput {
  localId: string;
  playerName: string;
  team: "home" | "away";
}

export default function MatchResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  const [match, setMatch] = useState<BackendMatchResponse | null>(null);
  const [clubs, setClubs] = useState<ClubProfile[]>([]);
  const [players, setPlayers] = useState<BackendPlayerResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [homeScore, setHomeScore] = useState(0);
  const [awayScore, setAwayScore] = useState(0);
  const [events, setEvents] = useState<PendingEvent[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    minute: 45,
    type: "Goal" as BackendMatchEventType,
    team: "home" as "home" | "away",
    playerId: "",
  });

  useEffect(() => {
    Promise.all([MatchesApi.get(id), ClubsApi.list(), PlayersApi.listRaw()])
      .then(([m, clubList, playerList]) => {
        setMatch(m);
        setClubs(clubList);
        setPlayers(playerList);
        setHomeScore(m.homeScore ?? 0);
        setAwayScore(m.awayScore ?? 0);
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : "Could not load the match."))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading || error || !match) {
    return (
      <StaffShell requiredRoles={["Staff"]} pageTitle="Match result" eyebrow="FFMS operations staff" roleLabel="Operations staff" navigation={<StaffNavigation />}>
        <div className="staff-empty"><strong>{error ?? "Loading match…"}</strong></div>
      </StaffShell>
    );
  }

  const codeFor = (clubId: string, fallback: string) => clubs.find((c) => c.id === clubId)?.code ?? fallback;
  const homeCode = codeFor(match.homeClubId, match.homeClubName);
  const awayCode = codeFor(match.awayClubId, match.awayClubName);
  const homeName = ClubBrand.nameFor(homeCode);
  const awayName = ClubBrand.nameFor(awayCode);

  const alreadyPlayed = match.status === "Played";
  const homeRoster = players.filter((p) => p.clubId === match.homeClubId);
  const awayRoster = players.filter((p) => p.clubId === match.awayClubId);
  const roster = form.team === "home" ? homeRoster : awayRoster;

  const existingEvents = match.events;
  const displayEvents: { id: string; minute: number; type: BackendMatchEventType; team: "home" | "away"; playerName: string }[] = alreadyPlayed
    ? existingEvents.map((e) => ({ id: e.id, minute: e.minute, type: e.type, team: e.clubId === match.homeClubId ? "home" : "away", playerName: e.playerName }))
    : events.map((e) => ({ id: e.localId, minute: e.minute, type: e.type, team: e.team, playerName: e.playerName }));

  const homeGoalsFromEvents = displayEvents.filter((e) => e.team === "home" && (e.type === "Goal" || e.type === "OwnGoal")).length;
  const awayGoalsFromEvents = displayEvents.filter((e) => e.team === "away" && (e.type === "Goal" || e.type === "OwnGoal")).length;

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.playerId) return;
    const player = roster.find((p) => p.id === form.playerId);
    if (!player) return;
    setEvents((prev) =>
      [
        ...prev,
        {
          localId: `ev-${Date.now()}`,
          playerId: player.id,
          playerName: `${player.firstName} ${player.lastName}`,
          type: form.type,
          minute: form.minute,
          team: form.team,
        },
      ].sort((a, b) => a.minute - b.minute),
    );
    if (form.type === "Goal") {
      if (form.team === "home") setHomeScore((s) => s + 1);
      else setAwayScore((s) => s + 1);
    }
    setModalOpen(false);
    setForm({ minute: 45, type: "Goal", team: "home", playerId: "" });
  };

  const removeEvent = (ev: PendingEvent) => {
    setEvents((prev) => prev.filter((x) => x.localId !== ev.localId));
    if (ev.type === "Goal") {
      if (ev.team === "home") setHomeScore((s) => Math.max(0, s - 1));
      else setAwayScore((s) => Math.max(0, s - 1));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveError(null);
    try {
      const updated = await MatchesApi.recordResult(id, {
        homeScore,
        awayScore,
        events: events.map((ev) => ({ playerId: ev.playerId, type: ev.type, minute: ev.minute })),
      });
      setMatch(updated);
      setSaved(true);
    } catch (err) {
      setSaveError(err instanceof ApiError ? err.message : "Could not submit the result.");
    } finally {
      setSaving(false);
    }
  };

  const statusBadgeClass = alreadyPlayed ? "staff-status--approved" : "staff-status--scheduled";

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
        <span className={`staff-status ${statusBadgeClass}`}>{alreadyPlayed ? "Finished" : match.status}</span>
      </div>

      {saved && (
        <div className="alert alert-success mb-4" role="alert">
          <strong>Result submitted.</strong> Score {homeScore}–{awayScore} has been published to the league standings.
        </div>
      )}
      {saveError && <div className="alert alert-danger mb-4">{saveError}</div>}
      {alreadyPlayed && !saved && (
        <div className="alert alert-info mb-4" role="alert">
          This match&apos;s result has already been recorded and cannot be changed here.
        </div>
      )}

      <form onSubmit={handleSave}>
        <section className="staff-card mb-4" aria-labelledby="scoreboard-title">
          <div className="staff-card__header">
            <h3 id="scoreboard-title">{new Date(match.kickoffAt).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false })}</h3>
            <span className="staff-help">{match.venue ?? "Venue TBC"}</span>
          </div>
          <div className="staff-card__body">
            <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", gap: "1.5rem", padding: "1.25rem 0" }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: ".5rem" }}>
                <Crest code={homeCode} />
                <span style={{ fontFamily: "var(--ffms-font-display)", fontWeight: 700, fontSize: "1rem", textAlign: "center" }}>{homeName}</span>
                <span style={{ color: "var(--ffms-muted)", fontSize: ".78rem" }}>Home</span>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: ".75rem" }}>
                <input
                  id="homeScore"
                  type="number"
                  min={0}
                  max={99}
                  value={homeScore}
                  onChange={(e) => setHomeScore(Number(e.target.value))}
                  required
                  disabled={alreadyPlayed}
                  aria-label="Home score"
                  style={{ width: "3.5rem", textAlign: "center", fontFamily: "var(--ffms-font-display)", fontSize: "2rem", fontWeight: 800, border: "2px solid var(--ffms-line)", borderRadius: "var(--ffms-radius)", padding: ".25rem", color: "var(--ffms-ink)" }}
                />
                <span style={{ fontFamily: "var(--ffms-font-display)", fontSize: "1.5rem", fontWeight: 800, color: "var(--ffms-muted)" }}>–</span>
                <input
                  id="awayScore"
                  type="number"
                  min={0}
                  max={99}
                  value={awayScore}
                  onChange={(e) => setAwayScore(Number(e.target.value))}
                  required
                  disabled={alreadyPlayed}
                  aria-label="Away score"
                  style={{ width: "3.5rem", textAlign: "center", fontFamily: "var(--ffms-font-display)", fontSize: "2rem", fontWeight: 800, border: "2px solid var(--ffms-line)", borderRadius: "var(--ffms-radius)", padding: ".25rem", color: "var(--ffms-ink)" }}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: ".5rem" }}>
                <Crest code={awayCode} />
                <span style={{ fontFamily: "var(--ffms-font-display)", fontWeight: 700, fontSize: "1rem", textAlign: "center" }}>{awayName}</span>
                <span style={{ color: "var(--ffms-muted)", fontSize: ".78rem" }}>Away</span>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", padding: ".6rem .75rem", background: "var(--ffms-surface)", borderRadius: "var(--ffms-radius)", fontSize: ".8rem", color: "var(--ffms-muted)", marginBottom: "1rem" }}>
              <span>Goals from events: <strong style={{ color: "var(--ffms-ink)" }}>{homeGoalsFromEvents}</strong></span>
              <span>Goals from events: <strong style={{ color: "var(--ffms-ink)" }}>{awayGoalsFromEvents}</strong></span>
            </div>
          </div>
        </section>

        <section className="staff-card mb-4" aria-labelledby="events-title">
          <div className="staff-card__header">
            <h3 id="events-title">
              Match events <span className="staff-help">({displayEvents.length})</span>
            </h3>
            {!alreadyPlayed && (
              <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => setModalOpen(true)}>
                + Add event
              </button>
            )}
          </div>

          <div className="staff-card__body">
            {displayEvents.length === 0 ? (
              <p className="staff-empty" style={{ padding: "1.5rem 0" }}>No events recorded yet.</p>
            ) : (
              <ol className="timeline" style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {displayEvents.map((ev) => {
                  const isHome = ev.team === "home";
                  return (
                    <li key={ev.id} style={{ position: "relative", display: "flex", gap: ".75rem", paddingBottom: ".85rem" }}>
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

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: ".5rem" }}>
                          <span style={{ fontWeight: 600, fontSize: ".9rem", color: "var(--ffms-ink)" }}>{ev.playerName}</span>
                          <span style={{ fontFamily: "var(--ffms-font-display)", fontWeight: 800, fontSize: ".85rem", color: EVENT_COLORS[ev.type], fontVariantNumeric: "tabular-nums", flexShrink: 0 }}>
                            {ev.minute}&apos;
                          </span>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: ".5rem", marginTop: ".15rem" }}>
                          <span style={{ color: "var(--ffms-muted)", fontSize: ".75rem" }}>
                            {EVENT_LABELS[ev.type]} · {isHome ? homeName : awayName}
                          </span>
                        </div>
                      </div>

                      {!alreadyPlayed && (
                        <button
                          type="button"
                          className="staff-icon-btn staff-icon-btn--reject"
                          style={{ flexShrink: 0, alignSelf: "center" }}
                          title="Remove event"
                          aria-label={`Remove ${EVENT_LABELS[ev.type]} by ${ev.playerName}`}
                          onClick={() => removeEvent(events.find((e) => e.localId === ev.id)!)}
                        >
                          <IconX size={13} />
                        </button>
                      )}
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </section>

        {!alreadyPlayed && (
          <div className="d-flex justify-content-end gap-2 mb-4">
            <Link className="btn btn-outline-secondary" href="/staff/matches">
              Cancel
            </Link>
            <button type="submit" className="btn-ffms btn-ffms-green" disabled={saving}>
              {saving ? "Submitting…" : "Submit result"}
            </button>
          </div>
        )}
      </form>

      {modalOpen && (
        <div className="staff-modal-backdrop" onClick={(e) => e.target === e.currentTarget && setModalOpen(false)}>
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
                      { value: "Goal", icon: <IconBall size={16} />, label: "Goal" },
                      { value: "OwnGoal", icon: <IconBall size={16} />, label: "Own goal" },
                      { value: "YellowCard", icon: <IconCardYellow size={13} />, label: "Yellow card" },
                      { value: "RedCard", icon: <IconCardRed size={13} />, label: "Red card" },
                    ] as { value: BackendMatchEventType; icon: React.ReactNode; label: string }[]).map(({ value, icon, label }) => (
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
                          border: `2px solid ${form.type === value ? "var(--ffms-green)" : "var(--ffms-line)"}`,
                          background: form.type === value ? "color-mix(in srgb, var(--ffms-green) 10%, white)" : "var(--ffms-white)",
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
                        onClick={() => setForm({ ...form, team: side, playerId: "" })}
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
                        <Crest code={side === "home" ? homeCode : awayCode} />
                        {side === "home" ? homeName : awayName}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="col-12">
                  <label className="form-label">Player</label>
                  {roster.length === 0 ? (
                    <p className="text-muted small mb-0">No registered players for this club.</p>
                  ) : (
                    <select
                      className="form-select"
                      value={form.playerId}
                      onChange={(e) => setForm({ ...form, playerId: e.target.value })}
                      required
                    >
                      <option value="">Select a player…</option>
                      {roster.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.firstName} {p.lastName}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              <div className="staff-modal__actions mt-3">
                <button type="button" className="btn btn-outline-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={roster.length === 0}>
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
