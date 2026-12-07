import { apiFetch } from "@/lib/api/client";
import { BackendPlayerPosition } from "@/lib/api/players";
import { WindowsApi } from "@/lib/api/windows";
import { PlayerRegistration } from "@/types";

export type BackendRegistrationType = "New" | "Renewal";
export type BackendRegistrationStatus = "Pending" | "Approved" | "Rejected";
export type BackendDocumentType = "Contract" | "MedicalReport" | "Insurance";

export interface BackendDocumentResponse {
  id: string;
  type: BackendDocumentType;
  storedPath: string;
  contentType: string | null;
  sizeBytes: number | null;
  createdAt: string;
}

export interface BackendRegistrationResponse {
  id: string;
  playerId: string;
  playerName: string;
  clubId: string;
  clubName: string;
  registrationWindowId: string;
  registrationType: BackendRegistrationType;
  contractStartDate: string;
  contractEndDate: string;
  foreignFeeRwf: number | null;
  feePaidAt: string | null;
  status: BackendRegistrationStatus;
  submittedAt: string;
  submittedBy: string;
  reviewedAt: string | null;
  reviewedBy: string | null;
  remarks: string | null;
  documents: BackendDocumentResponse[];
}

export interface SubmitRegistrationInput {
  registrationType: BackendRegistrationType;
  registrationWindowId: string;
  contractStartDate: string;
  contractEndDate: string;
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string;
  nationality?: string;
  nationalIdOrPassport?: string;
  position?: BackendPlayerPosition;
  isForeign: boolean;
  foreignFeeRwf?: number;
  playerId?: string;
  documents?: { type: BackendDocumentType; storedPath: string; contentType?: string; sizeBytes?: number }[];
}

function daysAgo(dateIso: string): number {
  return Math.max(0, Math.floor((Date.now() - new Date(dateIso).getTime()) / (1000 * 60 * 60 * 24)));
}

export const RegistrationsApi = {
  async list(): Promise<BackendRegistrationResponse[]> {
    return apiFetch<BackendRegistrationResponse[]>("/api/registrations");
  },

  /** Admin approval-queue view: joins in the window name, player bio fields, and document-presence flags. */
  async listForApprovals(): Promise<PlayerRegistration[]> {
    const [registrations, windows, players] = await Promise.all([
      apiFetch<BackendRegistrationResponse[]>("/api/registrations"),
      WindowsApi.listRaw(),
      apiFetch<{ id: string; dateOfBirth: string; position: string }[]>("/api/players"),
    ]);
    const windowNameById = new Map(windows.map((w) => [w.id, w.name]));
    const playerById = new Map(players.map((p) => [p.id, p]));

    return registrations.map((r) => {
      const player = playerById.get(r.playerId);
      return {
        id: r.id,
        playerName: r.playerName,
        club: r.clubName,
        window: windowNameById.get(r.registrationWindowId) ?? "—",
        submitted: new Date(r.submittedAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
        waiting: r.status === "Pending" ? String(daysAgo(r.submittedAt)) : "0",
        status: r.status,
        dateOfBirth: player ? new Date(player.dateOfBirth).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—",
        position: player?.position ?? "—",
        isForeign: r.foreignFeeRwf !== null,
        hasContract: r.documents.some((d) => d.type === "Contract"),
        hasMedical: r.documents.some((d) => d.type === "MedicalReport"),
        hasInsurance: r.documents.some((d) => d.type === "Insurance"),
        contractDocumentId: r.documents.find((d) => d.type === "Contract")?.id ?? null,
        medicalDocumentId: r.documents.find((d) => d.type === "MedicalReport")?.id ?? null,
        insuranceDocumentId: r.documents.find((d) => d.type === "Insurance")?.id ?? null,
        feePaid: r.foreignFeeRwf !== null ? r.feePaidAt !== null : null,
        rejectionReason: r.remarks,
      };
    });
  },

  async submit(input: SubmitRegistrationInput): Promise<BackendRegistrationResponse> {
    return apiFetch<BackendRegistrationResponse>("/api/registrations", { method: "POST", body: input });
  },

  async decide(id: string, status: "Approved" | "Rejected", remarks?: string): Promise<BackendRegistrationResponse> {
    return apiFetch<BackendRegistrationResponse>(`/api/registrations/${id}/decision`, {
      method: "PATCH",
      body: { status, remarks },
    });
  },

  async markFeePaid(id: string): Promise<void> {
    await apiFetch<void>(`/api/registrations/${id}/mark-fee-paid`, { method: "PATCH" });
  },
};
