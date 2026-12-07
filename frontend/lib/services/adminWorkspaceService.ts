import { AdminWorkspace, AdminUser, AdminTransferRow, SuspendedPlayer } from "@/types";
import { RegistrationsApi } from "@/lib/api/registrations";
import { TransfersApi } from "@/lib/api/transfers";
import { LicensesApi } from "@/lib/api/licenses";
import { WindowsApi } from "@/lib/api/windows";
import { ClubsApi } from "@/lib/api/clubs";
import { UsersApi, UserResponse } from "@/lib/api/users";
import { PlayersApi } from "@/lib/api/players";

const ROLE_LABELS: Record<string, string> = {
  Admin: "Federation admin",
  League: "League manager",
  Club: "Club manager",
  RefereeManager: "Referee manager",
  Staff: "Operations staff",
};

function daysAgo(dateLike: string): number {
  const t = new Date(dateLike).getTime();
  if (Number.isNaN(t)) return 0;
  return Math.max(0, Math.floor((Date.now() - t) / (1000 * 60 * 60 * 24)));
}

function toAdminUser(u: UserResponse, clubNameById: Map<string, string>): AdminUser {
  return {
    id: u.id,
    name: u.displayName,
    email: u.email,
    role: ROLE_LABELS[u.role] ?? u.role,
    club: u.clubId ? clubNameById.get(u.clubId) ?? null : null,
    status: !u.isActive ? "Inactive" : !u.emailConfirmed ? "Invited" : "Active",
  };
}

export const AdminWorkspaceService = {
  async getWorkspace(): Promise<AdminWorkspace> {
    const [registrations, transfersRaw, licenses, windows, clubs, users, players] = await Promise.all([
      RegistrationsApi.listForApprovals(),
      TransfersApi.list(),
      LicensesApi.list(),
      WindowsApi.list(),
      ClubsApi.list(),
      UsersApi.list(),
      PlayersApi.listRaw(),
    ]);

    const clubNameById = new Map(clubs.map((c) => [c.id, c.name]));

    const suspendedPlayers: SuspendedPlayer[] = players
      .filter((p) => p.status === "Suspended")
      .map((p) => ({
        id: p.id,
        name: `${p.firstName} ${p.lastName}`,
        club: p.clubId ? clubNameById.get(p.clubId) ?? null : null,
      }));

    const pendingRegistrations = registrations.filter((r) => r.status === "Pending");
    const pendingTransfersRaw = transfersRaw.filter((t) => t.status === "Pending");
    const pendingLicenses = licenses.filter((l) => l.status === "Pending");
    const licensedClubs = licenses.filter((l) => l.status === "Licensed" || l.status === "Licensed with fine").length;

    const transfers: AdminTransferRow[] = transfersRaw
      .slice()
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
      .map((t) => ({
        id: t.id,
        playerName: t.playerName,
        fromClub: t.fromClubName,
        toClub: t.toClubName,
        submitted: new Date(t.submittedAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
        status: t.status,
      }));

    return {
      summary: {
        pendingRegistrations: pendingRegistrations.length,
        oldestRegistrationWait: pendingRegistrations.reduce((max, r) => Math.max(max, parseInt(r.waiting, 10) || 0), 0),
        pendingTransfers: pendingTransfersRaw.length,
        oldestTransferWait: pendingTransfersRaw.reduce((max, t) => Math.max(max, daysAgo(t.submittedAt)), 0),
        pendingLicenses: pendingLicenses.length,
        oldestLicenseWait: pendingLicenses.reduce((max, l) => Math.max(max, daysAgo(l.submitted)), 0),
        licensedClubs,
        totalClubs: clubs.length,
      },
      registrations,
      transfers,
      licenses,
      windows,
      users: users.map((u) => toAdminUser(u, clubNameById)),
      suspendedPlayers,
    };
  },
};
