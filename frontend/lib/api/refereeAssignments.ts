import { apiFetch } from "@/lib/api/client";

export type MatchOfficialRole = "Main" | "AssistantOne" | "AssistantTwo" | "Fourth";

export interface AssignmentResponse {
  id: string;
  matchId: string;
  refereeId: string;
  refereeName: string;
  role: MatchOfficialRole;
  assignedAt: string;
  assignedBy: string;
}

export interface CreateAssignmentInput {
  refereeId: string;
  role: MatchOfficialRole;
}

export const RefereeAssignmentsApi = {
  async list(matchId: string): Promise<AssignmentResponse[]> {
    return apiFetch<AssignmentResponse[]>(`/api/matches/${matchId}/officials`);
  },

  async create(matchId: string, input: CreateAssignmentInput): Promise<AssignmentResponse> {
    return apiFetch<AssignmentResponse>(`/api/matches/${matchId}/officials`, { method: "POST", body: input });
  },

  async remove(matchId: string, assignmentId: string): Promise<void> {
    return apiFetch<void>(`/api/matches/${matchId}/officials/${assignmentId}`, { method: "DELETE" });
  },
};
