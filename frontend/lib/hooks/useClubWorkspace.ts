import { useCallback, useEffect, useState } from "react";
import { ClubWorkspaceService } from "@/lib/services/clubWorkspaceService";
import { ApiError } from "@/lib/api/client";
import { useAuth } from "@/lib/auth/AuthContext";
import { ClubWorkspace } from "@/types";

const EMPTY_WORKSPACE: ClubWorkspace = {
  profile: { code: "—", name: "—", city: "—", stadium: "—", founded: 0 },
  licenseStatus: "No application",
  licenseFineNote: null,
  documents: [],
  players: [],
  transfers: [],
  actionItems: [],
  nextOpponentCode: null,
  nextMatchDate: null,
  nextMatchKickoff: null,
  nextMatchStadium: null,
  leaguePosition: null,
  leaguePositionTotal: 0,
  leaguePoints: 0,
  matchesPlayed: 0,
  formGuide: "",
  recentResults: [],
  pendingTransfers: 0,
  registrationWindowName: "—",
  registrationWindowCloses: "—",
};

export function useClubWorkspace() {
  const { user } = useAuth();
  const [workspace, setWorkspace] = useState<ClubWorkspace>(EMPTY_WORKSPACE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(() => {
    if (!user?.clubId) return Promise.resolve();
    setLoading(true);
    setError(null);
    return ClubWorkspaceService.getWorkspace(user.clubId)
      .then(setWorkspace)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Could not load club data."))
      .finally(() => setLoading(false));
  }, [user?.clubId]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { workspace, loading, error, reload };
}
