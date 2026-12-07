import { useCallback, useEffect, useState } from "react";
import { LeagueWorkspaceService } from "@/lib/services/leagueWorkspaceService";
import { ApiError } from "@/lib/api/client";
import { LeagueWorkspace } from "@/types";

const EMPTY_WORKSPACE: LeagueWorkspace = {
  seasonId: null,
  seasonName: "",
  matchdayPlayed: 0,
  totalMatchdays: 0,
  matches: [],
  standings: [],
  seasonClubs: [],
  scorers: [],
  discipline: [],
};

export function useLeagueWorkspace() {
  const [workspace, setWorkspace] = useState<LeagueWorkspace>(EMPTY_WORKSPACE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(() => {
    setLoading(true);
    setError(null);
    return LeagueWorkspaceService.getWorkspace()
      .then(setWorkspace)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Could not load league data."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { workspace, loading, error, reload };
}
