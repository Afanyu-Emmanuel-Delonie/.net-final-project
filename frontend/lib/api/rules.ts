import { apiFetch } from "@/lib/api/client";

export interface RuleResponse {
  id: string;
  label: string;
  helpText: string;
  value: number;
  updatedAt: string;
}

export interface CreateRuleInput {
  label: string;
  helpText?: string;
  value: number;
}

export const RulesApi = {
  async list(): Promise<RuleResponse[]> {
    return apiFetch<RuleResponse[]>("/api/rules");
  },

  async create(input: CreateRuleInput): Promise<RuleResponse> {
    return apiFetch<RuleResponse>("/api/rules", { method: "POST", body: input });
  },

  async update(id: string, value: number): Promise<RuleResponse> {
    return apiFetch<RuleResponse>(`/api/rules/${id}`, { method: "PATCH", body: { value } });
  },

  async remove(id: string): Promise<void> {
    await apiFetch<void>(`/api/rules/${id}`, { method: "DELETE" });
  },
};
