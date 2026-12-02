import { LeagueWorkspace, MatchRecord, StandingEntry, SeasonClub, ScorerEntry, DisciplineEntry } from "@/types";

const initialMatches: MatchRecord[] = [
  { id: "m1", round: "Round 1", matchday: 8, homeCode: "RAY", awayCode: "POL", stadium: "Kigali Pelé Stadium", date: "2026-11-21", kickoff: "15:00", displayTime: "Sat 21 Nov, 15:00", status: "Finished", score: "2–1", referee: "Eric Nkusi", squadHome: true, squadAway: true, postponeReason: null },
  { id: "m2", round: "Round 1", matchday: 8, homeCode: "MUK", awayCode: "APR", stadium: "Huye Stadium", date: "2026-11-21", kickoff: "15:00", displayTime: "Sat 21 Nov, 15:00", status: "In play", score: "1–0", referee: "Marie Uwase", squadHome: true, squadAway: true, postponeReason: null },
  { id: "m3", round: "Round 1", matchday: 8, homeCode: "ETI", awayCode: "MAR", stadium: "Umuganda Stadium", date: "2026-11-22", kickoff: "15:00", displayTime: "Sun 22 Nov, 15:00", status: "Result pending", score: null, referee: "Jean Bosco", squadHome: true, squadAway: false, postponeReason: null },
  { id: "m4", round: "Round 1", matchday: 8, homeCode: "ASK", awayCode: "KIY", stadium: "Kigali Pelé Stadium", date: "2026-11-22", kickoff: "18:00", displayTime: "Sun 22 Nov, 18:00", status: "Scheduled", score: null, referee: "Divine Ishimwe", squadHome: true, squadAway: true, postponeReason: null },
  { id: "m5", round: "Round 1", matchday: 8, homeCode: "GIC", awayCode: "BUG", stadium: "Huye Stadium", date: null, kickoff: null, displayTime: "Postponed", status: "Postponed", score: null, referee: null, squadHome: false, squadAway: false, postponeReason: "Pitch unplayable after heavy rain; rescheduled date to follow." },
];

const initialStandings: StandingEntry[] = [
  { position: 1, code: "MAR", played: 8, won: 5, drawn: 2, lost: 1, goalsFor: 15, goalsAgainst: 7, form: "WWDWL", isGuest: false, goalDifference: 8, points: 17 },
  { position: 2, code: "APR", played: 8, won: 5, drawn: 1, lost: 2, goalsFor: 13, goalsAgainst: 6, form: "WDWWL", isGuest: false, goalDifference: 7, points: 16 },
  { position: 3, code: "RAY", played: 8, won: 4, drawn: 3, lost: 1, goalsFor: 11, goalsAgainst: 6, form: "DWWDW", isGuest: false, goalDifference: 5, points: 15 },
  { position: 4, code: "POL", played: 8, won: 4, drawn: 2, lost: 2, goalsFor: 10, goalsAgainst: 7, form: "WLWDW", isGuest: false, goalDifference: 3, points: 14 },
  { position: 5, code: "KIY", played: 8, won: 3, drawn: 3, lost: 2, goalsFor: 9, goalsAgainst: 7, form: "DDWLW", isGuest: false, goalDifference: 2, points: 12 },
  { position: 6, code: "MUK", played: 8, won: 3, drawn: 2, lost: 3, goalsFor: 8, goalsAgainst: 8, form: "LWDWL", isGuest: false, goalDifference: 0, points: 11 },
  { position: 7, code: "ETI", played: 8, won: 2, drawn: 3, lost: 3, goalsFor: 8, goalsAgainst: 9, form: "DLWDL", isGuest: false, goalDifference: -1, points: 9 },
  { position: 8, code: "ASK", played: 8, won: 2, drawn: 2, lost: 4, goalsFor: 7, goalsAgainst: 9, form: "LDLWD", isGuest: true, goalDifference: -2, points: 8 },
];

const initialSeasonClubs: SeasonClub[] = [
  { code: "MAR", licensed: true, reason: null },
  { code: "APR", licensed: true, reason: null },
  { code: "RAY", licensed: true, reason: null },
  { code: "POL", licensed: true, reason: null },
  { code: "KIY", licensed: true, reason: null },
  { code: "MUK", licensed: true, reason: null },
  { code: "ETI", licensed: true, reason: null },
  { code: "GIC", licensed: false, reason: "License rejected — stadium inspection report missing" },
  { code: "BUG", licensed: true, reason: null },
  { code: "ASK", licensed: false, reason: "License still pending with Federation Admin" },
];

const initialScorers: ScorerEntry[] = [
  { playerName: "Eric Mugisha", code: "APR", goals: 9 },
  { playerName: "Samuel Niyonzima", code: "RAY", goals: 8 },
  { playerName: "Didier Ouedraogo", code: "MAR", goals: 7 },
  { playerName: "Claude Bizimana", code: "POL", goals: 6 },
];

const initialDiscipline: DisciplineEntry[] = [
  { playerName: "Jonas Nshimiyimana", code: "MAR", yellow: 4, red: 0, suspended: false },
  { playerName: "Patrick Habimana", code: "MUK", yellow: 2, red: 1, suspended: true },
  { playerName: "Eric Twagirayezu", code: "POL", yellow: 5, red: 0, suspended: false },
];

export const demoLeagueWorkspace: LeagueWorkspace = {
  seasonName: "2026/27",
  matchdayPlayed: 8,
  totalMatchdays: 15,
  matches: initialMatches,
  standings: initialStandings,
  seasonClubs: initialSeasonClubs,
  scorers: initialScorers,
  discipline: initialDiscipline,
};

export const LeagueWorkspaceService = {
  async getWorkspace(): Promise<LeagueWorkspace> {
    return Promise.resolve(demoLeagueWorkspace);
  },
};
