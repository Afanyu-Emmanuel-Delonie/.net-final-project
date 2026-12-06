import { RefereeManagerWorkspace, RefereeRecord, AvailabilityRow, ActionItem, UpcomingFixtureAssignment } from "@/types";
import { SeasonsApi } from "@/lib/api/seasons";
import { MatchesApi, BackendMatchResponse } from "@/lib/api/matches";
import { RefereesApi } from "@/lib/api/referees";
import { RefereeAssignmentsApi, AssignmentResponse } from "@/lib/api/refereeAssignments";
import { ClubsApi } from "@/lib/api/clubs";
import { dateKey, formatDisplayTime, buildMatchdayIndex } from "@/lib/services/matchSchedule";

const EMPTY_WORKSPACE: RefereeManagerWorkspace = {
  seasonId: null,
  referees: [],
  actionItems: [],
  availability: [],
  matchdayLabels: [],
  unassignedMatchLabel: null,
  nextMatchdayFixtures: [],
};

export const RefereeWorkspaceService = {
  async getWorkspace(): Promise<RefereeManagerWorkspace> {
    const [seasons, referees] = await Promise.all([SeasonsApi.list(), RefereesApi.list()]);
    const season = seasons.find((s) => s.isActive) ?? seasons[0];
    if (!season) {
      return {
        ...EMPTY_WORKSPACE,
        referees: referees.map((r) => ({
          id: r.id,
          name: `${r.firstName} ${r.lastName}`,
          certification: r.licenseLevel,
          status: r.status,
          matchesThisSeason: 0,
          nextMatchday: "No upcoming assignment",
          licensedSince: new Date(r.createdAt).toLocaleDateString("en-GB", { month: "short", year: "numeric" }),
          phone: r.phone ?? "—",
          recentMatches: [],
        })),
      };
    }

    const [rawMatches, clubs] = await Promise.all([MatchesApi.list(season.id), ClubsApi.list()]);
    const codeByClubId = new Map(clubs.map((c) => [c.id, c.code]));
    const nameFor = (clubId: string, fallback: string) => codeByClubId.get(clubId) ?? fallback;

    const assignmentsByMatchId = new Map<string, AssignmentResponse[]>();
    await Promise.all(
      rawMatches.map(async (m) => {
        assignmentsByMatchId.set(m.id, await RefereeAssignmentsApi.list(m.id));
      }),
    );

    const matchdayIndex = buildMatchdayIndex(rawMatches);
    const now = Date.now();

    const matchesByReferee = new Map<string, { match: BackendMatchResponse; role: string }[]>();
    for (const m of rawMatches) {
      for (const a of assignmentsByMatchId.get(m.id) ?? []) {
        const list = matchesByReferee.get(a.refereeId) ?? [];
        list.push({ match: m, role: a.role });
        matchesByReferee.set(a.refereeId, list);
      }
    }

    const refereeRecords: RefereeRecord[] = referees.map((r) => {
      const assigned = (matchesByReferee.get(r.id) ?? [])
        .slice()
        .sort((a, b) => new Date(a.match.kickoffAt).getTime() - new Date(b.match.kickoffAt).getTime());
      const played = assigned.filter((a) => a.match.status === "Played");
      const upcoming = assigned.filter((a) => new Date(a.match.kickoffAt).getTime() > now && a.match.status !== "Played");

      const recentMatches = played
        .slice(-5)
        .reverse()
        .map(({ match: m }) => {
          const score = m.homeScore !== null && m.awayScore !== null ? `${m.homeScore}–${m.awayScore}` : "v";
          const md = matchdayIndex.get(dateKey(m.kickoffAt)) ?? 0;
          return `${nameFor(m.homeClubId, m.homeClubName)} ${score} ${nameFor(m.awayClubId, m.awayClubName)} · Matchday ${md}`;
        });

      const next = upcoming[0];
      const nextMatchday = next
        ? `${nameFor(next.match.homeClubId, next.match.homeClubName)} v ${nameFor(next.match.awayClubId, next.match.awayClubName)} · ${formatDisplayTime(next.match.kickoffAt)}`
        : "No upcoming assignment";

      return {
        id: r.id,
        name: `${r.firstName} ${r.lastName}`,
        certification: r.licenseLevel,
        status: r.status,
        matchesThisSeason: played.length,
        nextMatchday,
        licensedSince: new Date(r.createdAt).toLocaleDateString("en-GB", { month: "short", year: "numeric" }),
        phone: r.phone ?? "—",
        recentMatches,
      };
    });

    const matchdayGroups = new Map<number, BackendMatchResponse[]>();
    for (const m of rawMatches) {
      const md = matchdayIndex.get(dateKey(m.kickoffAt))!;
      matchdayGroups.set(md, [...(matchdayGroups.get(md) ?? []), m]);
    }
    const allMatchdayNumbers = Array.from(matchdayGroups.keys()).sort((a, b) => a - b);
    const upcomingMatchdayNumbers = allMatchdayNumbers.filter((n) =>
      matchdayGroups.get(n)!.some((m) => new Date(m.kickoffAt).getTime() > now),
    );
    const chosenMatchdayNumbers = (upcomingMatchdayNumbers.length > 0 ? upcomingMatchdayNumbers : allMatchdayNumbers.slice(-3)).slice(0, 3);

    const matchdayLabels = chosenMatchdayNumbers.map((n) => {
      const group = matchdayGroups.get(n)!.slice().sort((a, b) => new Date(a.kickoffAt).getTime() - new Date(b.kickoffAt).getTime());
      const earliest = group[0];
      return `Matchday ${n} (${new Date(earliest.kickoffAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })})`;
    });

    const availability: AvailabilityRow[] = referees.map((r) => ({
      refereeId: r.id,
      cells: chosenMatchdayNumbers.map((n) => {
        const group = matchdayGroups.get(n) ?? [];
        const isAssigned = group.some((m) => (assignmentsByMatchId.get(m.id) ?? []).some((a) => a.refereeId === r.id));
        return isAssigned ? "assigned" : "available";
      }),
    }));

    const upcomingUnassigned = rawMatches
      .filter((m) => m.status === "Scheduled" && new Date(m.kickoffAt).getTime() > now)
      .filter((m) => !(assignmentsByMatchId.get(m.id) ?? []).some((a) => a.role === "Main"))
      .sort((a, b) => new Date(a.kickoffAt).getTime() - new Date(b.kickoffAt).getTime());

    const unassignedMatchLabel = upcomingUnassigned[0]
      ? `${nameFor(upcomingUnassigned[0].homeClubId, upcomingUnassigned[0].homeClubName)} vs ${nameFor(upcomingUnassigned[0].awayClubId, upcomingUnassigned[0].awayClubName)} · ${formatDisplayTime(upcomingUnassigned[0].kickoffAt)}`
      : null;

    const actionItems: ActionItem[] = upcomingUnassigned.slice(0, 5).map((m) => ({
      title: `${nameFor(m.homeClubId, m.homeClubName)} vs ${nameFor(m.awayClubId, m.awayClubName)}`,
      detail: `${formatDisplayTime(m.kickoffAt)} · ${m.venue ?? "Venue TBC"} · no referee assigned yet`,
      badgeText: "Needs referee",
      badgeClass: "staff-status--warn",
    }));

    const nextMatchdayGroup = chosenMatchdayNumbers[0] ? matchdayGroups.get(chosenMatchdayNumbers[0])! : [];
    const nextMatchdayFixtures: UpcomingFixtureAssignment[] = nextMatchdayGroup
      .slice()
      .sort((a, b) => new Date(a.kickoffAt).getTime() - new Date(b.kickoffAt).getTime())
      .map((m) => {
        const main = (assignmentsByMatchId.get(m.id) ?? []).find((a) => a.role === "Main");
        return {
          matchId: m.id,
          home: nameFor(m.homeClubId, m.homeClubName),
          away: nameFor(m.awayClubId, m.awayClubName),
          displayTime: formatDisplayTime(m.kickoffAt),
          stadium: m.venue ?? "Venue TBC",
          refereeName: main?.refereeName ?? null,
        };
      });

    return {
      seasonId: season.id,
      referees: refereeRecords,
      actionItems,
      availability,
      matchdayLabels,
      unassignedMatchLabel,
      nextMatchdayFixtures,
    };
  },
};
