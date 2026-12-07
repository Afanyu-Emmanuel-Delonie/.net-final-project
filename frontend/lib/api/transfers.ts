import { apiFetch } from "@/lib/api/client";

export type BackendTransferStatus = "Pending" | "Approved" | "Rejected";

export interface BackendTransferResponse {
  id: string;
  playerId: string;
  playerName: string;
  fromClubId: string;
  fromClubName: string;
  toClubId: string;
  toClubName: string;
  registrationWindowId: string;
  contractStartDate: string;
  contractEndDate: string;
  transferFeeRwf: number | null;
  status: BackendTransferStatus;
  submittedAt: string;
  submittedBy: string;
  reviewedAt: string | null;
  reviewedBy: string | null;
  remarks: string | null;
}

export interface SubmitTransferInput {
  playerId: string;
  registrationWindowId: string;
  contractStartDate: string;
  contractEndDate: string;
  transferFeeRwf?: number;
  /** Required when a Staff user submits on a club's behalf; ignored for a Club user. */
  toClubId?: string;
}

export interface TransferApprovalRow {
  id: string;
  playerName: string;
  fromClub: string;
  toClub: string;
  contractStart: string;
  contractEnd: string;
  transferFeeRwf: number | null;
  submitted: string;
  status: BackendTransferStatus;
  rejectionReason: string | null;
}

export const TransfersApi = {
  async list(): Promise<BackendTransferResponse[]> {
    return apiFetch<BackendTransferResponse[]>("/api/transfers");
  },

  /** Admin approval-queue view. */
  async listForApprovals(): Promise<TransferApprovalRow[]> {
    const data = await apiFetch<BackendTransferResponse[]>("/api/transfers");
    return data.map((t) => ({
      id: t.id,
      playerName: t.playerName,
      fromClub: t.fromClubName,
      toClub: t.toClubName,
      contractStart: new Date(t.contractStartDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      contractEnd: new Date(t.contractEndDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      transferFeeRwf: t.transferFeeRwf,
      submitted: new Date(t.submittedAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      status: t.status,
      rejectionReason: t.remarks,
    }));
  },

  async submit(input: SubmitTransferInput): Promise<BackendTransferResponse> {
    return apiFetch<BackendTransferResponse>("/api/transfers", { method: "POST", body: input });
  },

  async decide(id: string, status: "Approved" | "Rejected", remarks?: string): Promise<BackendTransferResponse> {
    return apiFetch<BackendTransferResponse>(`/api/transfers/${id}/decision`, {
      method: "PATCH",
      body: { status, remarks },
    });
  },
};
