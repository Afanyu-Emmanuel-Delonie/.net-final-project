import { apiFetch } from "@/lib/api/client";

export interface StandingRow {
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

export interface ScorerRow {
  playerId: string;
  playerName: string;
  clubId: string;
  clubName: string;
  goals: number;
}

export const CompetitionApi = {
  async standings(seasonId: string): Promise<StandingRow[]> {
    return apiFetch<StandingRow[]>(`/api/competition/standings?seasonId=${seasonId}`);
  },

  async scorers(seasonId: string): Promise<ScorerRow[]> {
    return apiFetch<ScorerRow[]>(`/api/competition/scorers?seasonId=${seasonId}`);
  },
};
