"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { StaffShell } from "@/components/staff/StaffShell";
import { StaffNavigation } from "@/components/staff/StaffNavigation";
import { useAuth } from "@/lib/auth/AuthContext";
import { SeasonsApi } from "@/lib/api/seasons";
import { MatchesApi, BackendMatchResponse } from "@/lib/api/matches";
import { ClubsApi } from "@/lib/api/clubs";
import { PlayersApi } from "@/lib/api/players";
import { formatDisplayTime } from "@/lib/services/matchSchedule";
import { ApiError } from "@/lib/api/client";

interface StaffSummary {
  totalClubs: number;
  totalPlayers: number;
  needsResult: { match: BackendMatchResponse; home: string; away: string }[];
  upcoming: { match: BackendMatchResponse; home: string; away: string }[];
}

const EMPTY: StaffSummary = { totalClubs: 0, totalPlayers: 0, needsResult: [], upcoming: [] };

export default function StaffDashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<StaffSummary>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const seasons = await SeasonsApi.list();
        const season = seasons.find((s) => s.isActive) ?? seasons[0];

        const [matches, clubs, players] = await Promise.all([
          season ? MatchesApi.list(season.id) : Promise.resolve([]),
          ClubsApi.list(),
          PlayersApi.listRaw(),
        ]);

        const nameByClubId = new Map(clubs.map((c) => [c.id, c.name]));
        const withNames = (m: BackendMatchResponse) => ({
          match: m,
          home: nameByClubId.get(m.homeClubId) ?? m.homeClubName,
          away: nameByClubId.get(m.awayClubId) ?? m.awayClubName,
        });

        const now = Date.now();
        const needsResult = matches
          .filter((m) => m.status === "Scheduled" && new Date(m.kickoffAt).getTime() <= now)
          .sort((a, b) => new Date(a.kickoffAt).getTime() - new Date(b.kickoffAt).getTime())
          .map(withNames);

        const upcoming = matches
          .filter((m) => m.status === "Scheduled" && new Date(m.kickoffAt).getTime() > now)
          .sort((a, b) => new Date(a.kickoffAt).getTime() - new Date(b.kickoffAt).getTime())
          .slice(0, 4)
          .map(withNames);

        setSummary({ totalClubs: clubs.length, totalPlayers: players.length, needsResult, upcoming });
      } catch (err) {
        setError(err instanceof ApiError ? err.message : "Could not load the dashboard.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading || error) {
    return (
      <StaffShell requiredRoles={["Staff"]} pageTitle="Dashboard" eyebrow="FFMS operations staff" roleLabel="Operations staff" navigation={<StaffNavigation />}>
        <div className="staff-empty"><strong>{error ?? "Loading dashboard…"}</strong></div>
      </StaffShell>
    );
  }

  return (
    <StaffShell
      requiredRoles={["Staff"]}
      pageTitle="Dashboard"
      eyebrow="FFMS operations staff"
      roleLabel="Operations staff"
      navigation={<StaffNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>Good morning, {user?.displayName ?? "there"}</h2>
          <p>Here is what needs your attention across the current Rwanda Premier League season.</p>
        </div>
        <Link className="btn-ffms btn-ffms-green" href="/staff/matches">
          Enter a match result
        </Link>
      </div>

      <section aria-labelledby="summary-title" className="mb-4">
        <h3 id="summary-title" className="visually-hidden">
          Season summary
        </h3>
        <div className="row g-3">
          <div className="col-6 col-xl-3">
            <article className="staff-card staff-stat">
              <p className="staff-stat__label">Clubs</p>
              <p className="staff-stat__value">{summary.totalClubs}</p>
              <span className="staff-help">In the federation</span>
            </article>
          </div>
          <div className="col-6 col-xl-3">
            <article className="staff-card staff-stat">
              <p className="staff-stat__label">Registered players</p>
              <p className="staff-stat__value">{summary.totalPlayers}</p>
              <span className="staff-help">Across all clubs</span>
            </article>
          </div>
          <div className="col-6 col-xl-3">
            <article className="staff-card staff-stat">
              <p className="staff-stat__label">Results pending</p>
              <p className="staff-stat__value">{summary.needsResult.length}</p>
              <span className="staff-help">Matches already played</span>
            </article>
          </div>
          <div className="col-6 col-xl-3">
            <article className="staff-card staff-stat">
              <p className="staff-stat__label">Upcoming fixtures</p>
              <p className="staff-stat__value">{summary.upcoming.length}</p>
              <span className="staff-help">Next on the calendar</span>
            </article>
          </div>
        </div>
      </section>

      <div className="row g-4">
        <section className="col-xl-7" aria-labelledby="approval-title">
          <article className="staff-card">
            <div className="staff-card__header">
              <h3 id="approval-title">Results needing entry</h3>
              <Link className="section__link" href="/staff/matches">
                View all
              </Link>
            </div>
            <div className="staff-card__body">
              {summary.needsResult.length === 0 ? (
                <p className="staff-help mb-0">Nothing waiting on a result right now.</p>
              ) : (
                <ul className="staff-list">
                  {summary.needsResult.slice(0, 4).map(({ match, home, away }) => (
                    <li key={match.id} className="staff-list__item">
                      <div>
                        <strong>{home} v {away}</strong>
                        <small>{formatDisplayTime(match.kickoffAt)}</small>
                      </div>
                      <Link href={`/staff/matches/${match.id}`} className="staff-status staff-status--pending">
                        Enter result
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </article>
        </section>

        <section className="col-xl-5" aria-labelledby="fixtures-title">
          <article className="staff-card">
            <div className="staff-card__header">
              <h3 id="fixtures-title">Next fixtures</h3>
              <Link className="section__link" href="/league/calendar">
                View calendar
              </Link>
            </div>
            <div className="staff-card__body">
              {summary.upcoming.length === 0 ? (
                <p className="staff-help mb-0">No upcoming fixtures scheduled.</p>
              ) : (
                <ul className="staff-list">
                  {summary.upcoming.map(({ match, home, away }) => (
                    <li key={match.id} className="staff-list__item">
                      <div>
                        <strong>{home} v {away}</strong>
                        <small>{match.venue ?? "Venue TBC"} · {formatDisplayTime(match.kickoffAt)}</small>
                      </div>
                      <span className="staff-status staff-status--scheduled">Scheduled</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </article>
        </section>
      </div>
    </StaffShell>
  );
}
