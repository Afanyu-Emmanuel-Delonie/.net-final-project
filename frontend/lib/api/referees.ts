import { apiFetch } from "@/lib/api/client";

export type RefereeLicenseLevel = "Local" | "Regional" | "National";
export type RefereeStatus = "Active" | "Inactive" | "Suspended";

export interface RefereeResponse {
  id: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  licenseLevel: RefereeLicenseLevel;
  status: RefereeStatus;
  createdAt: string;
}

export interface CreateRefereeInput {
  firstName: string;
  lastName: string;
  phone?: string | null;
  licenseLevel: RefereeLicenseLevel;
}

export const RefereesApi = {
  async list(): Promise<RefereeResponse[]> {
    return apiFetch<RefereeResponse[]>("/api/referees");
  },

  async get(id: string): Promise<RefereeResponse> {
    return apiFetch<RefereeResponse>(`/api/referees/${id}`);
  },

  async create(input: CreateRefereeInput): Promise<RefereeResponse> {
    return apiFetch<RefereeResponse>("/api/referees", { method: "POST", body: input });
  },

  async setStatus(id: string, status: RefereeStatus): Promise<RefereeResponse> {
    return apiFetch<RefereeResponse>(`/api/referees/${id}/status`, { method: "PATCH", body: { status } });
  },
};
