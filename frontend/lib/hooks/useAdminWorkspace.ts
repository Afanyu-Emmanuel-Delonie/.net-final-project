import { useCallback, useEffect, useState } from "react";
import { AdminWorkspaceService } from "@/lib/services/adminWorkspaceService";
import { ApiError } from "@/lib/api/client";
import { AdminWorkspace } from "@/types";

const EMPTY_WORKSPACE: AdminWorkspace = {
  summary: {
    pendingRegistrations: 0,
    oldestRegistrationWait: 0,
    pendingTransfers: 0,
    oldestTransferWait: 0,
    pendingLicenses: 0,
    oldestLicenseWait: 0,
    licensedClubs: 0,
    totalClubs: 0,
  },
  registrations: [],
  transfers: [],
  licenses: [],
  windows: [],
  users: [],
  suspendedPlayers: [],
};

export function useAdminWorkspace() {
  const [workspace, setWorkspace] = useState<AdminWorkspace>(EMPTY_WORKSPACE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(() => {
    setLoading(true);
    setError(null);
    return AdminWorkspaceService.getWorkspace()
      .then(setWorkspace)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Could not load admin data."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { workspace, loading, error, reload };
}
