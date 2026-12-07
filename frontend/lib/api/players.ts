import { apiFetch } from "@/lib/api/client";
import { PlayerRecord } from "@/types";

export type BackendPlayerPosition = "Goalkeeper" | "Defender" | "Midfielder" | "Forward";
export type BackendPlayerStatus = "Active" | "Injured" | "Suspended";

export interface BackendPlayerResponse {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  nationality: string;
  nationalIdOrPassport: string;
  position: BackendPlayerPosition;
  isForeign: boolean;
  status: BackendPlayerStatus;
  licenseNumber: string | null;
  clubId: string | null;
  createdAt: string;
}

export interface TransferSearchResult {
  id: string;
  firstName: string;
  lastName: string;
  position: BackendPlayerPosition;
  clubId: string;
  clubName: string;
}

function isUnder21(dateOfBirth: string): boolean {
  const dob = new Date(dateOfBirth);
  const age = (Date.now() - dob.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
  return age < 21;
}

function toPlayerRecord(dto: BackendPlayerResponse, contractEnd: string | null): PlayerRecord {
  return {
    id: dto.id,
    name: `${dto.firstName} ${dto.lastName}`,
    position: dto.position,
    nationality: dto.nationality,
    foreign: dto.isForeign,
    u21: isUnder21(dto.dateOfBirth),
    status: dto.status,
    contractEnd: contractEnd ?? "—",
    appearances: 0,
    goals: 0,
    yellowCards: 0,
    redCards: 0,
    licenseNumber: dto.licenseNumber,
    registeredOn: new Date(dto.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
  };
}

interface BackendRegistrationSummary {
  playerId: string;
  contractEndDate: string;
  status: "Pending" | "Approved" | "Rejected";
  submittedAt: string;
}

export const PlayersApi = {
  async list(): Promise<PlayerRecord[]> {
    const [players, registrations] = await Promise.all([
      apiFetch<BackendPlayerResponse[]>("/api/players"),
      apiFetch<BackendRegistrationSummary[]>("/api/registrations"),
    ]);

    const latestSubmittedAtByPlayer = new Map<string, string>();
    const latestContractEndByPlayer = new Map<string, string>();
    for (const reg of registrations) {
      if (reg.status !== "Approved") continue;
      const existing = latestSubmittedAtByPlayer.get(reg.playerId);
      if (!existing || new Date(reg.submittedAt) > new Date(existing)) {
        latestSubmittedAtByPlayer.set(reg.playerId, reg.submittedAt);
        latestContractEndByPlayer.set(reg.playerId, reg.contractEndDate);
      }
    }

    return players.map((p) =>
      toPlayerRecord(
        p,
        latestContractEndByPlayer.has(p.id)
          ? new Date(latestContractEndByPlayer.get(p.id)!).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
          : null,
      ),
    );
  },

  async listRaw(): Promise<BackendPlayerResponse[]> {
    return apiFetch<BackendPlayerResponse[]>("/api/players");
  },

  /** Players at other clubs matching `q`, for a Club user picking a transfer target by name. */
  async search(q: string): Promise<TransferSearchResult[]> {
    return apiFetch<TransferSearchResult[]>(`/api/players/search?q=${encodeURIComponent(q)}`);
  },

  /** Admin-only override, e.g. lifting a disciplinary suspension set automatically on a red/3rd-yellow card. */
  async setStatus(id: string, status: BackendPlayerStatus): Promise<BackendPlayerResponse> {
    return apiFetch<BackendPlayerResponse>(`/api/players/${id}/status`, { method: "PATCH", body: { status } });
  },
};
