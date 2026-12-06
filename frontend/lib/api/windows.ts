import { apiFetch } from "@/lib/api/client";
import { RegistrationWindow } from "@/types";

interface BackendWindowResponse {
  id: string;
  name: string;
  opensAt: string;
  closesAt: string;
  isOpen: boolean;
}

function toRegistrationWindow(dto: BackendWindowResponse): RegistrationWindow {
  return {
    id: dto.id,
    category: dto.name,
    opens: new Date(dto.opensAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    closes: new Date(dto.closesAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    status: dto.isOpen ? "Open" : "Closed",
  };
}

export const WindowsApi = {
  async list(): Promise<RegistrationWindow[]> {
    const data = await apiFetch<BackendWindowResponse[]>("/api/windows");
    return data.map(toRegistrationWindow);
  },

  async listRaw(): Promise<BackendWindowResponse[]> {
    return apiFetch<BackendWindowResponse[]>("/api/windows");
  },

  async create(input: { name: string; opensAt: string; closesAt: string }): Promise<RegistrationWindow> {
    const dto = await apiFetch<BackendWindowResponse>("/api/windows", { method: "POST", body: input });
    return toRegistrationWindow(dto);
  },
};
