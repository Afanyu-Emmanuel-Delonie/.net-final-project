import { useCallback, useEffect, useState } from "react";
import { RefereeWorkspaceService } from "@/lib/services/refereeWorkspaceService";
import { ApiError } from "@/lib/api/client";
import { RefereeManagerWorkspace } from "@/types";

const EMPTY_WORKSPACE: RefereeManagerWorkspace = {
  seasonId: null,
  referees: [],
  actionItems: [],
  availability: [],
  matchdayLabels: [],
  unassignedMatchLabel: null,
  nextMatchdayFixtures: [],
};

export function useRefereeWorkspace() {
  const [workspace, setWorkspace] = useState<RefereeManagerWorkspace>(EMPTY_WORKSPACE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(() => {
    setLoading(true);
    setError(null);
    return RefereeWorkspaceService.getWorkspace()
      .then(setWorkspace)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Could not load referee data."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { workspace, loading, error, reload };
}
