import { apiFetch } from "@/lib/api/client";
import { ClubLicense } from "@/types";

type BackendLicenseStatus = "Pending" | "Licensed" | "LicensedWithFine" | "Rejected";

interface BackendLicenseResponse {
  id: string;
  clubId: string;
  clubName: string;
  season: string;
  status: BackendLicenseStatus;
  fineRwf: number | null;
  rejectionReason: string | null;
  hasGroundCert: boolean;
  hasFinancials: boolean;
  hasInsurance: boolean;
  hasInspection: boolean;
  submittedAt: string;
  decidedAt: string | null;
  decidedBy: string | null;
}

function statusToFrontend(status: BackendLicenseStatus): ClubLicense["status"] {
  switch (status) {
    case "LicensedWithFine":
      return "Licensed with fine";
    case "Licensed":
      return "Licensed";
    case "Rejected":
      return "Rejected";
    default:
      return "Pending";
  }
}

function statusToBackend(status: "Licensed" | "Licensed with fine" | "Rejected"): BackendLicenseStatus {
  if (status === "Licensed with fine") return "LicensedWithFine";
  return status;
}

function toClubLicense(dto: BackendLicenseResponse): ClubLicense {
  return {
    id: dto.id,
    club: dto.clubName,
    season: dto.season,
    submitted: new Date(dto.submittedAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    status: statusToFrontend(dto.status),
    fineRwf: dto.fineRwf,
    rejectionReason: dto.rejectionReason,
    hasGroundCert: dto.hasGroundCert,
    hasFinancials: dto.hasFinancials,
    hasInsurance: dto.hasInsurance,
    hasInspection: dto.hasInspection,
  };
}

export const LicensesApi = {
  async list(): Promise<ClubLicense[]> {
    const data = await apiFetch<BackendLicenseResponse[]>("/api/licenses");
    return data.map(toClubLicense);
  },

  async submit(input: {
    season: string;
    hasGroundCert: boolean;
    hasFinancials: boolean;
    hasInsurance: boolean;
    hasInspection: boolean;
  }): Promise<ClubLicense> {
    const dto = await apiFetch<BackendLicenseResponse>("/api/licenses", {
      method: "POST",
      body: input,
    });
    return toClubLicense(dto);
  },

  async decide(
    id: string,
    status: "Licensed" | "Licensed with fine" | "Rejected",
    fineRwf?: number,
    rejectionReason?: string,
  ): Promise<ClubLicense> {
    const dto = await apiFetch<BackendLicenseResponse>(`/api/licenses/${id}/decision`, {
      method: "PATCH",
      body: { status: statusToBackend(status), fineRwf, rejectionReason },
    });
    return toClubLicense(dto);
  },
};
