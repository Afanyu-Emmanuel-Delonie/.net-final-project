import { ClubWorkspace, LicenseDocument, ClubTransferRequest, ActionItem, ResultEntry } from "@/types";
import { SeasonsApi } from "@/lib/api/seasons";
import { MatchesApi, BackendMatchResponse } from "@/lib/api/matches";
import { CompetitionApi } from "@/lib/api/competition";
import { ClubsApi } from "@/lib/api/clubs";
import { LicensesApi } from "@/lib/api/licenses";
import { PlayersApi } from "@/lib/api/players";
import { TransfersApi } from "@/lib/api/transfers";
import { RegistrationsApi } from "@/lib/api/registrations";
import { WindowsApi } from "@/lib/api/windows";
import { dateKey, buildMatchdayIndex } from "@/lib/services/matchSchedule";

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

function licenseChecks(hasGroundCert: boolean, hasFinancials: boolean, hasInsurance: boolean, hasInspection: boolean): LicenseDocument[] {
  return [
    { name: "Ground certificate", status: hasGroundCert ? "Approved" : "Pending", note: hasGroundCert ? "Submitted" : "Not yet submitted" },
    { name: "Financial guarantee", status: hasFinancials ? "Approved" : "Pending", note: hasFinancials ? "Submitted" : "Not yet submitted" },
    { name: "Insurance cover", status: hasInsurance ? "Approved" : "Pending", note: hasInsurance ? "Submitted" : "Not yet submitted" },
    { name: "Stadium inspection", status: hasInspection ? "Approved" : "Pending", note: hasInspection ? "Submitted" : "Not yet submitted" },
  ];
}

export const ClubWorkspaceService = {
  async getWorkspace(clubId: string): Promise<ClubWorkspace> {
    const seasons = await SeasonsApi.list();
    const season = seasons.find((s) => s.isActive) ?? seasons[0];
    if (!season) return EMPTY_WORKSPACE;

    const [club, allClubs, rawMatches, standingRows, licenses, players, transfersRaw, registrations, windows] = await Promise.all([
      ClubsApi.get(clubId),
      ClubsApi.list(),
      MatchesApi.list(season.id),
      CompetitionApi.standings(season.id),
      LicensesApi.list(),
      PlayersApi.list(),
      TransfersApi.list(),
      RegistrationsApi.listForApprovals(),
      WindowsApi.list(),
    ]);

    const codeByClubId = new Map(allClubs.map((c) => [c.id, c.code]));
    const codeFor = (id: string, fallback: string) => codeByClubId.get(id) ?? fallback;

    const license = licenses[0] ?? null;
    const licenseStatus = license?.status ?? "No application";
    const licenseFineNote = license?.fineRwf ? `A fine of ${license.fineRwf.toLocaleString()} RWF applies to this season's license.` : null;
    const documents = license ? licenseChecks(license.hasGroundCert, license.hasFinancials, license.hasInsurance, license.hasInspection) : [];

    const transfers: ClubTransferRequest[] = transfersRaw.map((t) => {
      const direction: "Incoming" | "Outgoing" = t.toClubId === clubId ? "Incoming" : "Outgoing";
      return {
        id: t.id,
        playerName: t.playerName,
        movement: direction === "Incoming" ? "Transfer in" : "Transfer out",
        otherClub: direction === "Incoming" ? t.fromClubName : t.toClubName,
        status: t.status,
        direction,
      };
    });

    const pendingRegistrations = registrations.filter((r) => r.status === "Pending");
    const pendingTransfersList = transfersRaw.filter((t) => t.status === "Pending");
    const openWindow = windows.find((w) => w.status === "Open") ?? null;

    const actionItems: ActionItem[] = [
      ...pendingRegistrations.slice(0, 2).map((r): ActionItem => ({
        title: `${r.playerName} — registration`,
        detail: `Submitted ${r.submitted}, awaiting FERWAFA review`,
        badgeText: "Pending",
        badgeClass: "staff-status--pending",
      })),
      ...pendingTransfersList.slice(0, 2).map((t): ActionItem => ({
        title: `${t.playerName} transfer`,
        detail: `${t.fromClubName} → ${t.toClubName} · awaiting decision`,
        badgeText: "Pending",
        badgeClass: "staff-status--pending",
      })),
      ...(license?.status === "Pending"
        ? [{ title: "Club license", detail: "Application under FERWAFA review", badgeText: "Pending", badgeClass: "staff-status--pending" }]
        : []),
      ...(openWindow
        ? [{ title: openWindow.category, detail: `Closes ${openWindow.closes}`, badgeText: "Open", badgeClass: "staff-status--scheduled" }]
        : []),
    ];

    const now = Date.now();
    const nextMatch = rawMatches
      .filter((m) => m.status === "Scheduled" && new Date(m.kickoffAt).getTime() >= now)
      .sort((a, b) => new Date(a.kickoffAt).getTime() - new Date(b.kickoffAt).getTime())[0] ?? null;
    const opponentFor = (m: BackendMatchResponse) => (m.homeClubId === clubId
      ? { code: codeFor(m.awayClubId, m.awayClubName), home: true }
      : { code: codeFor(m.homeClubId, m.homeClubName), home: false });

    const standingIndex = standingRows.findIndex((r) => r.clubId === clubId);
    const standing = standingIndex >= 0 ? standingRows[standingIndex] : null;

    const playedMatches = rawMatches
      .filter((m) => m.status === "Played" && (m.homeClubId === clubId || m.awayClubId === clubId))
      .sort((a, b) => new Date(a.kickoffAt).getTime() - new Date(b.kickoffAt).getTime());

    const formGuide = playedMatches
      .slice(-5)
      .map((m) => {
        const isHome = m.homeClubId === clubId;
        const own = isHome ? m.homeScore! : m.awayScore!;
        const opp = isHome ? m.awayScore! : m.homeScore!;
        return own > opp ? "W" : own < opp ? "L" : "D";
      })
      .join("");

    const matchdayIndex = buildMatchdayIndex(rawMatches);
    const recentResults: ResultEntry[] = playedMatches
      .slice(-3)
      .reverse()
      .map((m) => {
        const { code, home } = opponentFor(m);
        return {
          opponentCode: code,
          score: `${m.homeScore}–${m.awayScore}`,
          home,
          matchday: `Matchday ${matchdayIndex.get(dateKey(m.kickoffAt)) ?? "—"}`,
        };
      });

    return {
      profile: {
        code: club.code,
        name: club.name,
        city: club.city ?? "—",
        stadium: club.stadium ?? "—",
        founded: club.founded ?? 0,
      },
      licenseStatus,
      licenseFineNote,
      documents,
      players,
      transfers,
      actionItems,
      nextOpponentCode: nextMatch ? opponentFor(nextMatch).code : null,
      nextMatchDate: nextMatch ? nextMatch.kickoffAt.slice(0, 10) : null,
      nextMatchKickoff: nextMatch ? new Date(nextMatch.kickoffAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false }) : null,
      nextMatchStadium: nextMatch?.venue ?? null,
      leaguePosition: standingIndex >= 0 ? standingIndex + 1 : null,
      leaguePositionTotal: standingRows.length,
      leaguePoints: standing?.points ?? 0,
      matchesPlayed: standing?.played ?? 0,
      formGuide,
      recentResults,
      pendingTransfers: pendingTransfersList.length,
      registrationWindowName: openWindow?.category ?? "—",
      registrationWindowCloses: openWindow?.closes ?? "—",
    };
  },
};
