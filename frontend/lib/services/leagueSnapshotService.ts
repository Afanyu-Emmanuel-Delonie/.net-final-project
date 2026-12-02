import { LeagueSnapshot, ClubRef } from "@/types";

const Marines: ClubRef = { name: "Marines FC", shortCode: "MAR" };
const Apr: ClubRef = { name: "APR FC", shortCode: "APR" };
const Rayon: ClubRef = { name: "Rayon Sports", shortCode: "RAY" };
const Police: ClubRef = { name: "Police FC", shortCode: "POL" };
const Mukura: ClubRef = { name: "Mukura VS", shortCode: "MUK" };
const Gicumbi: ClubRef = { name: "Gicumbi FC", shortCode: "GIC" };
const AsKigali: ClubRef = { name: "AS Kigali", shortCode: "ASK" };
const Kiyovu: ClubRef = { name: "Kiyovu SC", shortCode: "KIY" };
const Bugesera: ClubRef = { name: "Bugesera FC", shortCode: "BUG" };
const Etincelles: ClubRef = { name: "Etincelles FC", shortCode: "ETI" };
const Gorilla: ClubRef = { name: "Gorilla FC", shortCode: "GOR" };
const VisionGeneration: ClubRef = { name: "Vision Generation", shortCode: "VIS" };
const Musanze: ClubRef = { name: "Musanze FC", shortCode: "MUS" };
const Heroes: ClubRef = { name: "Heroes FC", shortCode: "HER" };

export const demoLeagueSnapshot: LeagueSnapshot = {
  seasonName: "2026/27",
  matchdayPlayed: 8,
  isDemoData: true,
  nextMatch: {
    home: Rayon,
    away: Police,
    kickOff: "2026-11-28T15:00:00",
    stadium: "Kigali Pelé Stadium",
  },
  latestResults: [
    { home: Marines, away: Bugesera, homeGoals: 2, awayGoals: 1, playedOn: "2026-11-21", stadium: "Umuganda Stadium" },
    { home: Apr, away: Rayon, homeGoals: 1, awayGoals: 1, playedOn: "2026-11-21", stadium: "Kigali Pelé Stadium" },
    { home: Police, away: Etincelles, homeGoals: 2, awayGoals: 0, playedOn: "2026-11-22", stadium: "Kigali Pelé Stadium" },
    { home: Mukura, away: Gicumbi, homeGoals: 0, awayGoals: 0, playedOn: "2026-11-22", stadium: "Huye Stadium" },
  ],
  standings: [
    { position: 1, club: Marines, played: 8, won: 5, drawn: 2, lost: 1, goalsFor: 15, goalsAgainst: 7, goalDifference: 8, points: 17 },
    { position: 2, club: Apr, played: 8, won: 5, drawn: 1, lost: 2, goalsFor: 13, goalsAgainst: 6, goalDifference: 7, points: 16 },
    { position: 3, club: Rayon, played: 8, won: 4, drawn: 3, lost: 1, goalsFor: 11, goalsAgainst: 6, goalDifference: 5, points: 15 },
    { position: 4, club: Police, played: 8, won: 4, drawn: 2, lost: 2, goalsFor: 10, goalsAgainst: 7, goalDifference: 3, points: 14 },
    { position: 5, club: Mukura, played: 8, won: 3, drawn: 3, lost: 2, goalsFor: 9, goalsAgainst: 7, goalDifference: 2, points: 12 },
    { position: 6, club: Gicumbi, played: 8, won: 3, drawn: 2, lost: 3, goalsFor: 8, goalsAgainst: 8, goalDifference: 0, points: 11 },
    { position: 7, club: Etincelles, played: 8, won: 2, drawn: 3, lost: 3, goalsFor: 8, goalsAgainst: 9, goalDifference: -1, points: 9 },
    { position: 8, club: Kiyovu, played: 8, won: 2, drawn: 2, lost: 4, goalsFor: 7, goalsAgainst: 9, goalDifference: -2, points: 8 },
    { position: 9, club: Bugesera, played: 8, won: 2, drawn: 1, lost: 5, goalsFor: 7, goalsAgainst: 12, goalDifference: -5, points: 7 },
    { position: 10, club: AsKigali, played: 8, won: 1, drawn: 3, lost: 4, goalsFor: 6, goalsAgainst: 11, goalDifference: -5, points: 6 },
    { position: 11, club: Gorilla, played: 8, won: 1, drawn: 2, lost: 5, goalsFor: 5, goalsAgainst: 12, goalDifference: -7, points: 5 },
    { position: 12, club: VisionGeneration, played: 8, won: 1, drawn: 1, lost: 6, goalsFor: 4, goalsAgainst: 13, goalDifference: -9, points: 4 },
    { position: 13, club: Musanze, played: 8, won: 1, drawn: 0, lost: 7, goalsFor: 3, goalsAgainst: 15, goalDifference: -12, points: 3 },
    { position: 14, club: Heroes, played: 8, won: 0, drawn: 1, lost: 7, goalsFor: 2, goalsAgainst: 17, goalDifference: -15, points: 1 },
  ],
  upcomingFixtures: [
    { home: Rayon, away: Police, kickOff: "2026-11-28T15:00:00", stadium: "Kigali Pelé Stadium" },
    { home: Mukura, away: Apr, kickOff: "2026-11-28T15:00:00", stadium: "Huye Stadium" },
    { home: Etincelles, away: Marines, kickOff: "2026-11-29T15:00:00", stadium: "Umuganda Stadium" },
    { home: AsKigali, away: Kiyovu, kickOff: "2026-11-29T18:00:00", stadium: "Kigali Pelé Stadium" },
  ],
};

export const LeagueSnapshotService = {
  async getCurrent(): Promise<LeagueSnapshot> {
    return Promise.resolve(demoLeagueSnapshot);
  },
};
