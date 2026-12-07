import { apiFetch } from "@/lib/api/client";

export interface SeasonResponse {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

export interface CreateSeasonInput {
  name: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

export const SeasonsApi = {
  async list(): Promise<SeasonResponse[]> {
    return apiFetch<SeasonResponse[]>("/api/seasons");
  },

  async create(input: CreateSeasonInput): Promise<SeasonResponse> {
    return apiFetch<SeasonResponse>("/api/seasons", { method: "POST", body: input });
  },
};
