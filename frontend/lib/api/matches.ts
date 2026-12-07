import { apiFetch } from "@/lib/api/client";

export type BackendMatchStatus = "Scheduled" | "Played" | "Postponed" | "Cancelled";
export type BackendMatchEventType = "Goal" | "OwnGoal" | "YellowCard" | "RedCard";

export interface BackendMatchEventResponse {
  id: string;
  playerId: string;
  playerName: string;
  clubId: string;
  type: BackendMatchEventType;
  minute: number;
}

export interface BackendMatchResponse {
  id: string;
  seasonId: string;
  homeClubId: string;
  homeClubName: string;
  awayClubId: string;
  awayClubName: string;
  kickoffAt: string;
  venue: string | null;
  status: BackendMatchStatus;
  homeScore: number | null;
  awayScore: number | null;
  postponeReason: string | null;
  events: BackendMatchEventResponse[];
}

export interface CreateMatchInput {
  seasonId: string;
  homeClubId: string;
  awayClubId: string;
  kickoffAt: string;
  venue?: string | null;
}

export interface MatchEventInput {
  playerId: string;
  type: BackendMatchEventType;
  minute: number;
}

export interface RecordResultInput {
  homeScore: number;
  awayScore: number;
  events?: MatchEventInput[];
}

export const MatchesApi = {
  async list(seasonId?: string): Promise<BackendMatchResponse[]> {
    const query = seasonId ? `?seasonId=${seasonId}` : "";
    return apiFetch<BackendMatchResponse[]>(`/api/matches${query}`);
  },

  async get(id: string): Promise<BackendMatchResponse> {
    return apiFetch<BackendMatchResponse>(`/api/matches/${id}`);
  },

  async create(input: CreateMatchInput): Promise<BackendMatchResponse> {
    return apiFetch<BackendMatchResponse>("/api/matches", { method: "POST", body: input });
  },

  async recordResult(id: string, input: RecordResultInput): Promise<BackendMatchResponse> {
    return apiFetch<BackendMatchResponse>(`/api/matches/${id}/result`, { method: "PATCH", body: input });
  },

  /** Sets Scheduled, Postponed or Cancelled. Played can only be set via recordResult. Reason is required for Postponed. */
  async setStatus(id: string, status: Exclude<BackendMatchStatus, "Played">, reason?: string): Promise<BackendMatchResponse> {
    return apiFetch<BackendMatchResponse>(`/api/matches/${id}/status`, { method: "PATCH", body: { status, reason } });
  },

  /** Moves a match to a new kickoff time and marks it Scheduled again - the "when" step after a postpone. */
  async reschedule(id: string, kickoffAt: string): Promise<BackendMatchResponse> {
    return apiFetch<BackendMatchResponse>(`/api/matches/${id}/reschedule`, { method: "PATCH", body: { kickoffAt } });
  },
};
