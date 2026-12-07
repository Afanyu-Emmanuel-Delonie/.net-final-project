import { apiFetch } from "@/lib/api/client";

export type AccessRequestStatus = "Pending" | "Approved" | "Rejected";
export type SelfRequestableRole = "League" | "Club" | "RefereeManager" | "Staff";

export interface AccessRequestResponse {
  id: string;
  fullName: string;
  email: string;
  requestedRole: string;
  clubId: string | null;
  clubName: string | null;
  message: string | null;
  status: AccessRequestStatus;
  rejectionReason: string | null;
  submittedAt: string;
  decidedAt: string | null;
}

export const AccessRequestsApi = {
  async submit(input: {
    fullName: string;
    email: string;
    requestedRole: SelfRequestableRole;
    clubId?: string | null;
    message?: string;
  }): Promise<AccessRequestResponse> {
    return apiFetch<AccessRequestResponse>("/api/access-requests", {
      method: "POST",
      body: input,
      auth: false,
    });
  },

  async list(): Promise<AccessRequestResponse[]> {
    return apiFetch<AccessRequestResponse[]>("/api/access-requests");
  },

  async decide(id: string, status: "Approved" | "Rejected", rejectionReason?: string): Promise<AccessRequestResponse> {
    return apiFetch<AccessRequestResponse>(`/api/access-requests/${id}/decision`, {
      method: "PATCH",
      body: { status, rejectionReason },
    });
  },
};
