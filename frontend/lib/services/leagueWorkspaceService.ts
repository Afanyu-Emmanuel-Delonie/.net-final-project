import {
  LeagueWorkspace,
  MatchRecord,
  StandingEntry,
  SeasonClub,
  ScorerEntry,
  DisciplineEntry,
} from "@/types";
import { SeasonsApi } from "@/lib/api/seasons";
import { MatchesApi, BackendMatchResponse, BackendMatchStatus } from "@/lib/api/matches";
import { CompetitionApi } from "@/lib/api/competition";
import { ClubsApi, ClubProfile } from "@/lib/api/clubs";
import { LicensesApi } from "@/lib/api/licenses";
import { RefereeAssignmentsApi } from "@/lib/api/refereeAssignments";
import { PlayersApi } from "@/lib/api/players";

const EMPTY_WORKSPACE: LeagueWorkspace = {
  seasonId: null,
  seasonName: "No active season",
  matchdayPlayed: 0,
  totalMatchdays: 0,
  matches: [],
  standings: [],
  seasonClubs: [],
  scorers: [],
  discipline: [],
};

function dateKey(iso: string): string {
  return new Date(iso).toDateString();
}

function formatDisplayTime(iso: string): string {
  const d = new Date(iso);
  const date = d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false });
  return `${date}, ${time}`;
}

function deriveMatchStatus(m: BackendMatchResponse): MatchRecord["status"] {
  switch (m.status) {
    case "Played":
      return "Finished";
    case "Postponed":
      return "Postponed";
    case "Cancelled":
      return "Cancelled";
    default:
      return new Date(m.kickoffAt).getTime() <= Date.now() ? "Result pending" : "Scheduled";
  }
}

/** Groups matches by calendar date (no round/matchday field exists on the backend) and assigns sequential numbers. */
function buildMatchdayIndex(matches: BackendMatchResponse[]): Map<string, number> {
  const sortedDateKeys = Array.from(new Set(matches.map((m) => dateKey(m.kickoffAt)))).sort(
    (a, b) => new Date(a).getTime() - new Date(b).getTime(),
  );
  const index = new Map<string, number>();
  sortedDateKeys.forEach((key, i) => index.set(key, i + 1));
  return index;
}

export const LeagueWorkspaceService = {
  async getWorkspace(): Promise<LeagueWorkspace> {
    const seasons = await SeasonsApi.list();
    const season = seasons.find((s) => s.isActive) ?? seasons[0];
    if (!season) return EMPTY_WORKSPACE;

    const [rawMatches, standingRows, scorerRows, clubs, licenses, players] = await Promise.all([
      MatchesApi.list(season.id),
      CompetitionApi.standings(season.id),
      CompetitionApi.scorers(season.id),
      ClubsApi.list(),
      LicensesApi.list(),
      PlayersApi.listRaw(),
    ]);

    const codeByClubId = new Map<string, string>(clubs.map((c: ClubProfile) => [c.id, c.code]));
    const statusByPlayerId = new Map(players.map((p) => [p.id, p.status]));
    const codeFor = (clubId: string, fallbackName: string) => codeByClubId.get(clubId) ?? fallbackName;

    const matchdayIndex = buildMatchdayIndex(rawMatches);
    const totalMatchdays = new Set(matchdayIndex.values()).size;
    const playedMatchdayNumbers = rawMatches
      .filter((m) => m.status === "Played")
      .map((m) => matchdayIndex.get(dateKey(m.kickoffAt)) ?? 0);
    const matchdayPlayed = playedMatchdayNumbers.length > 0 ? Math.max(...playedMatchdayNumbers) : 0;
    const roundSplit = Math.ceil(totalMatchdays / 2);

    const refereeByMatchId = new Map<string, string | null>();
    await Promise.all(
      rawMatches.map(async (m) => {
        const assignments = await RefereeAssignmentsApi.list(m.id);
        const main = assignments.find((a) => a.role === "Main");
        refereeByMatchId.set(m.id, main?.refereeName ?? null);
      }),
    );

    const matches: MatchRecord[] = rawMatches
      .slice()
      .sort((a, b) => new Date(a.kickoffAt).getTime() - new Date(b.kickoffAt).getTime())
      .map((m) => {
        const matchday = matchdayIndex.get(dateKey(m.kickoffAt)) ?? 1;
        return {
          id: m.id,
          round: matchday <= roundSplit ? "Round 1" : "Round 2",
          matchday,
          homeCode: codeFor(m.homeClubId, m.homeClubName),
          awayCode: codeFor(m.awayClubId, m.awayClubName),
          stadium: m.venue ?? "Venue TBC",
          date: m.kickoffAt.slice(0, 10),
          kickoff: new Date(m.kickoffAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false }),
          displayTime: formatDisplayTime(m.kickoffAt),
          status: deriveMatchStatus(m),
          score: m.homeScore !== null && m.awayScore !== null ? `${m.homeScore}–${m.awayScore}` : null,
          referee: refereeByMatchId.get(m.id) ?? null,
          squadHome: true,
          squadAway: true,
          postponeReason: null,
        };
      });

    const playedByClub = new Map<string, BackendMatchResponse[]>();
    for (const m of rawMatches) {
      if (m.status !== "Played") continue;
      for (const clubId of [m.homeClubId, m.awayClubId]) {
        playedByClub.set(clubId, [...(playedByClub.get(clubId) ?? []), m]);
      }
    }

    function formFor(clubId: string): string {
      const played = (playedByClub.get(clubId) ?? [])
        .slice()
        .sort((a, b) => new Date(a.kickoffAt).getTime() - new Date(b.kickoffAt).getTime())
        .slice(-5);
      return played
        .map((m) => {
          const isHome = m.homeClubId === clubId;
          const own = isHome ? m.homeScore! : m.awayScore!;
          const opp = isHome ? m.awayScore! : m.homeScore!;
          return own > opp ? "W" : own < opp ? "L" : "D";
        })
        .join("");
    }

    const standings: StandingEntry[] = standingRows.map((row, i) => ({
      position: i + 1,
      code: codeFor(row.clubId, row.clubName),
      played: row.played,
      won: row.won,
      drawn: row.drawn,
      lost: row.lost,
      goalsFor: row.goalsFor,
      goalsAgainst: row.goalsAgainst,
      form: formFor(row.clubId),
      isGuest: false,
      goalDifference: row.goalDifference,
      points: row.points,
    }));

    const licensesForSeason = licenses.filter((l) => l.season === season.name);
    const licenseByClubName = new Map(licensesForSeason.map((l) => [l.club, l]));
    const seasonClubs: SeasonClub[] = clubs.map((c) => {
      const license = licenseByClubName.get(c.name);
      const licensed = license?.status === "Licensed" || license?.status === "Licensed with fine";
      const reason = licensed
        ? null
        : license?.status === "Rejected"
          ? license.rejectionReason ?? "License rejected"
          : license
            ? "License still pending review"
            : "No license submitted for this season";
      return { code: c.code, licensed, reason };
    });

    const scorers: ScorerEntry[] = scorerRows.map((row) => ({
      playerName: row.playerName,
      code: codeFor(row.clubId, row.clubName),
      goals: row.goals,
    }));

    const disciplineMap = new Map<string, DisciplineEntry>();
    for (const m of rawMatches) {
      for (const ev of m.events) {
        if (ev.type !== "YellowCard" && ev.type !== "RedCard") continue;
        const existing = disciplineMap.get(ev.playerId) ?? {
          playerName: ev.playerName,
          code: codeFor(ev.clubId, ev.clubId),
          yellow: 0,
          red: 0,
          suspended: statusByPlayerId.get(ev.playerId) === "Suspended",
        };
        if (ev.type === "YellowCard") existing.yellow += 1;
        else existing.red += 1;
        disciplineMap.set(ev.playerId, existing);
      }
    }
    const discipline = Array.from(disciplineMap.values()).sort((a, b) => b.yellow + b.red * 3 - (a.yellow + a.red * 3));

    return {
      seasonId: season.id,
      seasonName: season.name,
      matchdayPlayed,
      totalMatchdays,
      matches,
      standings,
      seasonClubs,
      scorers,
      discipline,
    };
  },
};

export type { BackendMatchStatus };
