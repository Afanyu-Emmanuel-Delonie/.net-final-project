import { apiFetch } from "@/lib/api/client";

export interface UserResponse {
  id: string;
  email: string;
  displayName: string;
  role: string;
  clubId: string | null;
  refereeId: string | null;
  isActive: boolean;
  emailConfirmed: boolean;
  mustChangePassword: boolean;
  createdAt: string;
}

export interface CreateUserInput {
  email: string;
  displayName: string;
  role: string;
  clubId?: string | null;
  refereeId?: string | null;
}

export const UsersApi = {
  async list(): Promise<UserResponse[]> {
    return apiFetch<UserResponse[]>("/api/users");
  },

  async get(id: string): Promise<UserResponse> {
    return apiFetch<UserResponse>(`/api/users/${id}`);
  },

  async create(input: CreateUserInput): Promise<UserResponse> {
    return apiFetch<UserResponse>("/api/users", { method: "POST", body: input });
  },

  async setActive(id: string, isActive: boolean): Promise<void> {
    return apiFetch<void>(`/api/users/${id}/active`, { method: "PATCH", body: { isActive } });
  },

  async delete(id: string): Promise<void> {
    return apiFetch<void>(`/api/users/${id}`, { method: "DELETE" });
  },
};
