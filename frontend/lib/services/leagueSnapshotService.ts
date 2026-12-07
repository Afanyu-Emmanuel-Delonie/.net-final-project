import { LeagueSnapshot, ClubRef, ResultItem, FixtureItem, StandingRow } from "@/types";

const API_BASE_URL = (process.env.API_INTERNAL_URL ?? "http://localhost:8080").replace(/\/+$/, "");
const DEMO_EMAIL = process.env.PUBLIC_SNAPSHOT_EMAIL ?? "alice.uwase@ffms.local";
const DEMO_PASSWORD = process.env.PUBLIC_SNAPSHOT_PASSWORD ?? "ChangeMe123!";

const EMPTY_SNAPSHOT: LeagueSnapshot = {
  seasonName: "No active season",
  matchdayPlayed: 0,
  isDemoData: false,
  nextMatch: null,
  latestResults: [],
  standings: [],
  upcomingFixtures: [],
};

interface BackendClub {
  id: string;
  code: string;
  name: string;
}

interface BackendSeason {
  id: string;
  name: string;
  isActive: boolean;
}

interface BackendMatch {
  homeClubId: string;
  homeClubName: string;
  awayClubId: string;
  awayClubName: string;
  kickoffAt: string;
  venue: string | null;
  status: "Scheduled" | "Played" | "Postponed" | "Cancelled";
  homeScore: number | null;
  awayScore: number | null;
}

interface BackendStandingRow {
  clubId: string;
  clubName: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
}

let cachedToken: { token: string; expiresAt: number } | null = null;

async function getSnapshotToken(): Promise<string | null> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 5000) return cachedToken.token;
  const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: DEMO_EMAIL, password: DEMO_PASSWORD }),
    cache: "no-store",
  });
  if (!res.ok) return null;
  const data: { accessToken: string; accessTokenExpiresAt: string } = await res.json();
  cachedToken = { token: data.accessToken, expiresAt: new Date(data.accessTokenExpiresAt).getTime() };
  return cachedToken.token;
}

async function snapshotFetch<T>(path: string, token: string): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Snapshot request to ${path} failed with ${res.status}`);
  return res.json();
}

export const LeagueSnapshotService = {
  async getCurrent(): Promise<LeagueSnapshot> {
       try {
      const token = await getSnapshotToken();
      if (!token) return EMPTY_SNAPSHOT;
      const seasons = await snapshotFetch<BackendSeason[]>("/api/seasons", token);
      const season = seasons.find((s) => s.isActive) ?? seasons[0];
      if (!season) return EMPTY_SNAPSHOT;

      const [matches, standingRows, clubs] = await Promise.all([
        snapshotFetch<BackendMatch[]>(`/api/matches?seasonId=${season.id}`, token),
        snapshotFetch<BackendStandingRow[]>(`/api/competition/standings?seasonId=${season.id}`, token),
        snapshotFetch<BackendClub[]>("/api/clubs", token),
      ]);

      const refByClubId = new Map<string, ClubRef>(clubs.map((c) => [c.id, { name: c.name, shortCode: c.code }]));
      const refFor = (clubId: string, fallbackName: string): ClubRef => refByClubId.get(clubId) ?? { name: fallbackName, shortCode: fallbackName.slice(0, 3).toUpperCase() };

      const played = matches
        .filter((m) => m.status === "Played")
        .sort((a, b) => new Date(b.kickoffAt).getTime() - new Date(a.kickoffAt).getTime());
      const upcoming = matches
        .filter((m) => m.status === "Scheduled" && new Date(m.kickoffAt).getTime() >= Date.now())
        .sort((a, b) => new Date(a.kickoffAt).getTime() - new Date(b.kickoffAt).getTime());

      const latestResults: ResultItem[] = played.slice(0, 4).map((m) => ({
        home: refFor(m.homeClubId, m.homeClubName),
        away: refFor(m.awayClubId, m.awayClubName),
        homeGoals: m.homeScore ?? 0,
        awayGoals: m.awayScore ?? 0,
        playedOn: m.kickoffAt.slice(0, 10),
        stadium: m.venue ?? "Venue TBC",
      }));

      const upcomingFixtures: FixtureItem[] = upcoming.slice(0, 4).map((m) => ({
        home: refFor(m.homeClubId, m.homeClubName),
        away: refFor(m.awayClubId, m.awayClubName),
        kickOff: m.kickoffAt,
        stadium: m.venue ?? "Venue TBC",
      }));

      const standings: StandingRow[] = standingRows.map((row, i) => ({
        position: i + 1,
        club: refFor(row.clubId, row.clubName),
        played: row.played,
        won: row.won,
        drawn: row.drawn,
        lost: row.lost,
        goalsFor: row.goalsFor,
        goalsAgainst: row.goalsAgainst,
        goalDifference: row.goalDifference,
        points: row.points,
      }));

      const matchdaysPlayed = new Set(played.map((m) => m.kickoffAt.slice(0, 10))).size;

      return {
        seasonName: season.name,
        matchdayPlayed: matchdaysPlayed,
        isDemoData: false,
        nextMatch: upcomingFixtures[0] ?? null,
        latestResults,
        standings,
        upcomingFixtures,
      };
    } catch {
      return EMPTY_SNAPSHOT;
    }
  },
};
