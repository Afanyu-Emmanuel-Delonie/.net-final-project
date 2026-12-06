import { apiFetch } from "@/lib/api/client";

export interface ClubProfile {
  id: string;
  code: string;
  name: string;
  city: string | null;
  stadium: string | null;
  founded: number | null;
  crestUrl: string | null;
}

interface BackendClubResponse {
  id: string;
  code: string;
  name: string;
  city: string | null;
  stadium: string | null;
  founded: number | null;
  crestUrl: string | null;
  createdAt: string;
}

function toClubProfile(dto: BackendClubResponse): ClubProfile {
  return {
    id: dto.id,
    code: dto.code,
    name: dto.name,
    city: dto.city,
    stadium: dto.stadium,
    founded: dto.founded,
    crestUrl: dto.crestUrl,
  };
}

export const ClubsApi = {
  async list(): Promise<ClubProfile[]> {
    const data = await apiFetch<BackendClubResponse[]>("/api/clubs");
    return data.map(toClubProfile);
  },

  async get(id: string): Promise<ClubProfile> {
    const dto = await apiFetch<BackendClubResponse>(`/api/clubs/${id}`);
    return toClubProfile(dto);
  },

  async update(id: string, input: { name: string; city?: string | null; stadium?: string | null; founded?: number | null; crestUrl?: string | null }): Promise<ClubProfile> {
    const dto = await apiFetch<BackendClubResponse>(`/api/clubs/${id}`, {
      method: "PUT",
      body: input,
    });
    return toClubProfile(dto);
  },
};
