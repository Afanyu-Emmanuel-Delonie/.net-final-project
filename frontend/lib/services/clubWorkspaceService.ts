import { ClubWorkspace, LicenseDocument, PlayerRecord, ClubTransferRequest, ActionItem, ResultEntry } from "@/types";

const initialDocuments: LicenseDocument[] = [
  { name: "Club statutes & registration", status: "Approved", note: "Approved 12 Aug 2026" },
  { name: "Proof of stadium ownership or lease", status: "Approved", note: "Approved 12 Aug 2026" },
  { name: "Stadium floodlight certificate", status: "Rejected", note: "Expired — fine applied, re-upload to clear it" },
  { name: "Financial guarantee", status: "Approved", note: "Approved 15 Aug 2026" },
  { name: "Medical staff & ambulance contract", status: "Pending", note: "Under review since 20 Nov 2026" },
];

const initialPlayers: PlayerRecord[] = [
  { id: "p1", name: "Haruna Niyonzima", position: "Goalkeeper", nationality: "Rwandan", foreign: false, u21: false, status: "Active", contractEnd: "2027-06-30", appearances: 8, goals: 0, yellowCards: 0, redCards: 0, licenseNumber: "FRW-2026-0101", registeredOn: "2026-08-28" },
  { id: "p2", name: "Elvis Kamanzi", position: "Goalkeeper", nationality: "Rwandan", foreign: false, u21: false, status: "Active", contractEnd: "2026-12-31", appearances: 0, goals: 0, yellowCards: 0, redCards: 0, licenseNumber: "FRW-2026-0102", registeredOn: "2026-08-28" },
  { id: "p3", name: "Jean-Paul Mugisha", position: "Centre-back", nationality: "Rwandan", foreign: false, u21: true, status: "Active", contractEnd: "2028-06-30", appearances: 8, goals: 1, yellowCards: 2, redCards: 0, licenseNumber: "FRW-2026-0147", registeredOn: "2026-08-28" },
  { id: "p4", name: "Moise Iradukunda", position: "Centre-back", nationality: "Rwandan", foreign: false, u21: false, status: "Injured", contractEnd: "2027-06-30", appearances: 6, goals: 0, yellowCards: 1, redCards: 0, licenseNumber: "FRW-2026-0105", registeredOn: "2026-08-28" },
  { id: "p5", name: "Boubacar Diallo", position: "Centre-back", nationality: "Malian", foreign: true, u21: false, status: "Active", contractEnd: "2027-06-30", appearances: 7, goals: 0, yellowCards: 3, redCards: 0, licenseNumber: "FRW-2026-0106", registeredOn: "2026-08-28" },
  { id: "p6", name: "Eric Ndayishimiye", position: "Full-back", nationality: "Rwandan", foreign: false, u21: true, status: "Active", contractEnd: "2029-06-30", appearances: 7, goals: 0, yellowCards: 1, redCards: 0, licenseNumber: "FRW-2026-0109", registeredOn: "2026-08-28" },
  { id: "p7", name: "Yannick Bizimana", position: "Full-back", nationality: "Rwandan", foreign: false, u21: false, status: "Suspended", contractEnd: "2026-06-30", appearances: 5, goals: 0, yellowCards: 4, redCards: 1, licenseNumber: "FRW-2026-0110", registeredOn: "2026-08-28" },
  { id: "p8", name: "Patrick Habimana", position: "Midfielder", nationality: "Rwandan", foreign: false, u21: false, status: "Active", contractEnd: "2027-06-30", appearances: 8, goals: 2, yellowCards: 2, redCards: 0, licenseNumber: "FRW-2026-0112", registeredOn: "2026-08-28" },
  { id: "p9", name: "Christian Mugabo", position: "Midfielder", nationality: "Rwandan", foreign: false, u21: true, status: "Active", contractEnd: "2028-06-30", appearances: 7, goals: 1, yellowCards: 1, redCards: 0, licenseNumber: "FRW-2026-0115", registeredOn: "2026-08-28" },
  { id: "p10", name: "Amadou Traore", position: "Midfielder", nationality: "Burkinabe", foreign: true, u21: false, status: "Active", contractEnd: "2026-12-20", appearances: 8, goals: 3, yellowCards: 1, redCards: 0, licenseNumber: "FRW-2026-0118", registeredOn: "2026-08-28" },
  { id: "p11", name: "Divin Ishimwe", position: "Winger", nationality: "Rwandan", foreign: false, u21: false, status: "Active", contractEnd: "2027-06-30", appearances: 8, goals: 2, yellowCards: 0, redCards: 0, licenseNumber: "FRW-2026-0121", registeredOn: "2026-08-28" },
  { id: "p12", name: "Samuel Niyomugabo", position: "Winger", nationality: "Rwandan", foreign: false, u21: true, status: "Active", contractEnd: "2029-06-30", appearances: 6, goals: 1, yellowCards: 0, redCards: 0, licenseNumber: "FRW-2026-0124", registeredOn: "2026-08-28" },
  { id: "p13", name: "Kelvin Mushimiyimana", position: "Striker", nationality: "Rwandan", foreign: false, u21: false, status: "Active", contractEnd: "2027-06-30", appearances: 8, goals: 4, yellowCards: 1, redCards: 0, licenseNumber: "FRW-2026-0127", registeredOn: "2026-08-28" },
  { id: "p14", name: "Mohamed Keita", position: "Striker", nationality: "Guinean", foreign: true, u21: false, status: "Active", contractEnd: "2027-06-30", appearances: 8, goals: 5, yellowCards: 0, redCards: 0, licenseNumber: "FRW-2026-0130", registeredOn: "2026-08-28" },
];

const initialTransfers: ClubTransferRequest[] = [
  { id: "t1", playerName: "Ange Niyibizi",      movement: "Transfer in",      otherClub: "Free agent",  status: "Pending FERWAFA",       direction: "Incoming" },
  { id: "t2", playerName: "Yannick Bizimana",   movement: "Loan out",         otherClub: "Gicumbi FC",  status: "Awaiting their response", direction: "Outgoing" },
  { id: "t3", playerName: "Christian Mugabo",   movement: "Loan in request",  otherClub: "APR FC",      status: "Action needed",          direction: "Incoming" },
  { id: "t4", playerName: "Kelvin Mushimiyimana", movement: "Transfer out",   otherClub: "Police FC",   status: "Approved",               direction: "Outgoing" },
  { id: "t5", playerName: "Mohamed Keita",      movement: "Transfer in",      otherClub: "AS Kigali",   status: "Approved",               direction: "Incoming" },
  { id: "t6", playerName: "Divin Ishimwe",       movement: "Loan out",        otherClub: "Musanze FC",  status: "Rejected",               direction: "Outgoing" },
];

const initialActionItems: ActionItem[] = [
  { title: "Didier Uwimana — registration", detail: "Submitted 3 days ago, awaiting FERWAFA review", badgeText: "Pending", badgeClass: "staff-status--pending" },
  { title: "Loan request from APR FC", detail: "They want Christian Mugabo on loan — respond by Fri 27 Nov", badgeText: "Action needed", badgeClass: "staff-status--pending" },
  { title: "FERWAFA requested a document", detail: "Updated proof of insurance for foreign players — due in 4 days", badgeText: "Requested", badgeClass: "staff-status--warn" },
  { title: "Mid-season registration window", detail: "Closes in 6 days — last chance to register new signings", badgeText: "6 days left", badgeClass: "staff-status--scheduled" },
];

const initialRecentResults: ResultEntry[] = [
  { opponentCode: "POL", score: "2–1", home: true, matchday: "Matchday 8" },
  { opponentCode: "GOR", score: "3–1", home: false, matchday: "Matchday 7" },
  { opponentCode: "APR", score: "1–1", home: true, matchday: "Matchday 6" },
];

export const demoClubWorkspace: ClubWorkspace = {
  profile: {
    code: "RAY",
    name: "Rayon Sports FC",
    city: "Kigali",
    stadium: "Kigali Pelé Stadium",
    founded: 1968,
  },
  licenseStatus: "Licensed, with fine",
  licenseFineNote: "A fine of 500,000 RWF applies — stadium floodlight certificate expired",
  documents: initialDocuments,
  players: initialPlayers,
  transfers: initialTransfers,
  actionItems: initialActionItems,
  nextOpponentCode: "APR",
  nextMatchDate: "2026-11-29",
  nextMatchKickoff: "16:00",
  nextMatchStadium: "Kigali Pelé Stadium",
  squadDeadline: "2026-11-28T16:00:00",
  leaguePosition: 3,
  leaguePositionTotal: 8,
  leaguePoints: 15,
  matchesPlayed: 8,
  formGuide: "DWWDW",
  recentResults: initialRecentResults,
  loanPlayersOut: 2,
  loanLimit: 6,
  sameClubLoanName: "Gicumbi FC",
  sameClubLoanCount: 1,
  sameClubLoanLimit: 3,
  registrationWindowName: "Mid-season registration window",
  registrationWindowCloses: "2026-11-30",
};

export const ClubWorkspaceService = {
  async getWorkspace(): Promise<ClubWorkspace> {
    return Promise.resolve(demoClubWorkspace);
  },
};
