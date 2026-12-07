"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { StaffShell } from "@/components/staff/StaffShell";
import { ClubNavigation } from "@/components/staff/ClubNavigation";
import { useAuth } from "@/lib/auth/AuthContext";
import { ClubsApi } from "@/lib/api/clubs";
import { PlayersApi } from "@/lib/api/players";
import { ApiError } from "@/lib/api/client";
import { PlayerRecord } from "@/types";
import { IconSearch, IconX } from "@/components/staff/icons";

const POSITION_ORDER = ["Goalkeeper", "Defender", "Midfielder", "Forward"];

function statusClass(status: PlayerRecord["status"]) {
  if (status === "Active")    return "staff-status--approved";
  if (status === "Injured")   return "staff-status--warn";
  if (status === "Suspended") return "staff-status--rejected";
  return "staff-status--pending";
}

function contractWarning(dateStr: string): "urgent" | "soon" | null {
  const diff = (new Date(dateStr).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
  if (diff < 60)  return "urgent";
  if (diff < 180) return "soon";
  return null;
}

export default function SquadPage() {
  const { user } = useAuth();
  const [players, setPlayers] = useState<PlayerRecord[]>([]);
  const [clubName, setClubName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch]     = useState("");
  const [posFilter, setPosFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    if (!user?.clubId) return;
    (async () => {
      try {
        const [club, squad] = await Promise.all([ClubsApi.get(user.clubId!), PlayersApi.list()]);
        setClubName(club.name);
        setPlayers(squad);
      } catch (err) {
        setError(err instanceof ApiError ? err.message : "Could not load the squad.");
      } finally {
        setLoading(false);
      }
    })();
  }, [user?.clubId]);

  const filtered = players.filter((p) => {
    if (posFilter    && p.position !== posFilter)                                      return false;
    if (statusFilter && p.status   !== statusFilter)                                   return false;
    if (search       && !p.name.toLowerCase().includes(search.toLowerCase()))          return false;
    return true;
  });

  const hasFilters = search || posFilter || statusFilter;

  // group by position order
  const groups = POSITION_ORDER.map((pos) => ({
    pos,
    players: filtered.filter((p) => p.position === pos),
  })).filter((g) => g.players.length > 0);

  // stat counts (always from full squad)
  const active    = players.filter((p) => p.status === "Active").length;
  const foreign   = players.filter((p) => p.foreign).length;
  const u21       = players.filter((p) => p.u21).length;
  const flagged   = players.filter((p) => p.status === "Injured" || p.status === "Suspended").length;

  return (
    <StaffShell
      requiredRoles={["Club"]}
      pageTitle="Squad"
      eyebrow="FFMS club manager"
      roleLabel="Club manager"
      userRole={clubName ? `Club manager, ${clubName}` : "Club manager"}
      navigation={<ClubNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>Senior squad</h2>
          <p>{clubName} · {players.length} registered players</p>
        </div>
        <Link className="btn-ffms btn-ffms-green" href="/club/register">
          + Register a player
        </Link>
      </div>

      {loading && (
        <div className="staff-empty"><strong>Loading squad…</strong></div>
      )}
      {!loading && error && (
        <div className="staff-empty"><strong>{error}</strong></div>
      )}

      {!loading && !error && (
      <>
      {/* Stat cards */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Squad size</p>
            <p className="staff-stat__value">{players.length}</p>
            <span className="staff-help">{active} active</span>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Foreign players</p>
            <p className="staff-stat__value">{foreign}</p>
            <span className="staff-help">Max 5 allowed</span>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Under-21</p>
            <p className="staff-stat__value">{u21}</p>
            <span className="staff-help">Min 3 required</span>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Injured / suspended</p>
            <p
              className="staff-stat__value"
              style={{ color: flagged > 0 ? "var(--bs-danger)" : undefined }}
            >
              {flagged}
            </p>
            <span className="staff-help">Unavailable for selection</span>
          </div>
        </div>
      </div>

      {/* Filter bar + table */}
      <div className="staff-card">
        <div className="staff-filter-bar">
          <label className="staff-filter-bar__search" htmlFor="sq-search">
            <IconSearch size={15} />
            <input
              id="sq-search"
              type="search"
              placeholder="Search player"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>

          <div className="staff-filter-bar__selects">
            <select
              className="staff-filter-select"
              aria-label="Filter by position"
              value={posFilter}
              onChange={(e) => setPosFilter(e.target.value)}
            >
              <option value="">All positions</option>
              {POSITION_ORDER.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>

            <select
              className="staff-filter-select"
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All statuses</option>
              <option value="Active">Active</option>
              <option value="Injured">Injured</option>
              <option value="Suspended">Suspended</option>
              <option value="Pending">Pending</option>
            </select>
          </div>

          {hasFilters && (
            <button
              type="button"
              className="staff-filter-bar__clear"
              onClick={() => { setSearch(""); setPosFilter(""); setStatusFilter(""); }}
            >
              <IconX size={13} /> Clear
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="staff-empty">
            <strong>No players found</strong>
            {hasFilters ? "Try adjusting your filters." : "No players registered yet."}
          </div>
        ) : (
          <div className="staff-table-wrap">
            <table className="table staff-table">
              <thead>
                <tr>
                  <th scope="col">Player</th>
                  <th scope="col">Nationality</th>
                  <th scope="col">Status</th>
                  <th scope="col">Contract until</th>
                  <th scope="col">Apps</th>
                  <th scope="col">G</th>
                  <th scope="col">Y</th>
                  <th scope="col">R</th>
                  <th scope="col">License</th>
                </tr>
              </thead>

              {groups.map(({ pos, players: gPlayers }) => (
                <tbody key={pos}>
                  <tr>
                    <td
                      colSpan={9}
                      style={{
                        background: "var(--ffms-surface)",
                        color: "var(--ffms-muted)",
                        fontSize: ".72rem",
                        fontWeight: 700,
                        letterSpacing: ".05em",
                        textTransform: "uppercase",
                        padding: ".4rem 1rem",
                        borderBottom: "1px solid var(--ffms-line)",
                      }}
                    >
                      {pos} <span style={{ fontWeight: 400 }}>({gPlayers.length})</span>
                    </td>
                  </tr>
                  {gPlayers.map((p) => {
                    const warn = contractWarning(p.contractEnd);
                    return (
                      <tr key={p.id}>
                        <th scope="row">
                          <div className="staff-table__name">
                            <span className="staff-table__name-primary">{p.name}</span>
                            <span style={{ display: "flex", gap: ".3rem", flexWrap: "wrap", marginTop: ".2rem" }}>
                              {p.foreign && <span className="chip chip--foreign">Foreign</span>}
                              {p.u21     && <span className="chip chip--u21">U21</span>}
                            </span>
                          </div>
                        </th>
                        <td>{p.nationality}</td>
                        <td>
                          <span className={`staff-status ${statusClass(p.status)}`}>
                            {p.status}
                          </span>
                        </td>
                        <td>
                          <span
                            style={{
                              color: warn === "urgent" ? "var(--bs-danger)"
                                   : warn === "soon"   ? "#8A5A00"
                                   : undefined,
                              fontWeight: warn ? 600 : undefined,
                              fontSize: ".875rem",
                            }}
                            title={warn ? "Contract expiring soon" : undefined}
                          >
                            {p.contractEnd}
                            {warn === "urgent" && <span style={{ marginLeft: ".35rem", fontSize: ".72rem" }}>⚠ Expiring</span>}
                          </span>
                        </td>
                        <td>{p.appearances}</td>
                        <td>{p.goals}</td>
                        <td>
                          {p.yellowCards > 0 ? (
                            <span
                              style={{
                                display: "inline-grid",
                                placeItems: "center",
                                minWidth: "1.4rem",
                                height: "1.4rem",
                                borderRadius: "4px",
                                background: "#F59E0B",
                                color: "#fff",
                                fontSize: ".72rem",
                                fontWeight: 700,
                              }}
                            >
                              {p.yellowCards}
                            </span>
                          ) : (
                            <span style={{ color: "var(--ffms-muted)" }}>—</span>
                          )}
                        </td>
                        <td>
                          {p.redCards > 0 ? (
                            <span
                              style={{
                                display: "inline-grid",
                                placeItems: "center",
                                minWidth: "1.4rem",
                                height: "1.4rem",
                                borderRadius: "4px",
                                background: "var(--bs-danger)",
                                color: "#fff",
                                fontSize: ".72rem",
                                fontWeight: 700,
                              }}
                            >
                              {p.redCards}
                            </span>
                          ) : (
                            <span style={{ color: "var(--ffms-muted)" }}>—</span>
                          )}
                        </td>
                        <td>
                          <span
                            style={{
                              fontFamily: "monospace",
                              fontSize: ".78rem",
                              color: "var(--ffms-muted)",
                            }}
                          >
                            {p.licenseNumber ?? "—"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              ))}
            </table>
          </div>
        )}
      </div>
      </>
      )}
    </StaffShell>
  );
}
