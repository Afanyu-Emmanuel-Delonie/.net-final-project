import { AdminWorkspace, PlayerRegistration, TransferRequest, ClubLicense, RegistrationWindow, LeagueRule, AdminUser } from "@/types";

const initialRegistrations: PlayerRegistration[] = [
  { id: "p1", playerName: "Eric Mugisha", club: "APR FC", window: "Men's professional", submitted: "19 Nov 2026", waiting: "3 days", status: "Pending", dateOfBirth: "14 Mar 2001", position: "Midfielder", isForeign: false, hasContract: true, hasMedical: true, hasInsurance: true, feePaid: null },
  { id: "p2", playerName: "Divine Uwamahoro", club: "Mukura VS", window: "Women's professional", submitted: "21 Nov 2026", waiting: "1 day", status: "Pending", dateOfBirth: "2 Jul 2003", position: "Forward", isForeign: false, hasContract: true, hasMedical: true, hasInsurance: false, feePaid: null },
  { id: "p3", playerName: "Didier Ouedraogo", club: "Rayon Sports", window: "Men's professional", submitted: "18 Nov 2026", waiting: "4 days", status: "Pending", dateOfBirth: "9 Jan 1999", position: "Striker", isForeign: true, hasContract: true, hasMedical: true, hasInsurance: true, feePaid: false },
  { id: "p4", playerName: "Claude Bizimana", club: "Police FC", window: "Men's professional", submitted: "20 Nov 2026", waiting: "2 days", status: "Pending", dateOfBirth: "30 Oct 2002", position: "Defender", isForeign: false, hasContract: true, hasMedical: false, hasInsurance: true, feePaid: null },
  { id: "p5", playerName: "Aline Umutoni", club: "Kiyovu SC", window: "Women's professional", submitted: "17 Nov 2026", waiting: "5 days", status: "Pending", dateOfBirth: "5 Feb 2004", position: "Goalkeeper", isForeign: false, hasContract: true, hasMedical: true, hasInsurance: true, feePaid: null },
  { id: "p6", playerName: "Jonas Nshimiyimana", club: "Marines FC", window: "Amateur", submitted: "22 Nov 2026", waiting: "0 days", status: "Pending", dateOfBirth: "11 Nov 2000", position: "Midfielder", isForeign: false, hasContract: false, hasMedical: true, hasInsurance: true, feePaid: null },
];

const initialTransfers: TransferRequest[] = [
  { id: "t1", playerName: "Samuel Nkurunziza", fromClub: "Gicumbi FC", toClub: "Kiyovu SC", kind: "Transfer", submitted: "20 Nov 2026", status: "Pending", releaseAccepted: true, clubLoanCount: 4, sameClubLoanCount: 1, loanMonths: null },
  { id: "t2", playerName: "Patrick Habimana", fromClub: "Marines FC", toClub: "APR FC", kind: "Loan, 8 months", submitted: "21 Nov 2026", status: "Pending", releaseAccepted: true, clubLoanCount: 6, sameClubLoanCount: 2, loanMonths: 8 },
  { id: "t3", playerName: "Eric Twagirayezu", fromClub: "Police FC", toClub: "Rayon Sports", kind: "Loan, 14 months", submitted: "20 Nov 2026", status: "Pending", releaseAccepted: false, clubLoanCount: 2, sameClubLoanCount: 1, loanMonths: 14 },
];

const initialLicenses: ClubLicense[] = [
  { id: "c1", club: "Marines FC", season: "2026/27", submitted: "10 Nov 2026", status: "Licensed", fineRwf: null, rejectionReason: null, hasGroundCert: true, hasFinancials: true, hasInsurance: true, hasInspection: true },
  { id: "c2", club: "Etincelles FC", season: "2026/27", submitted: "17 Nov 2026", status: "Pending", fineRwf: null, rejectionReason: null, hasGroundCert: true, hasFinancials: true, hasInsurance: false, hasInspection: true },
  { id: "c3", club: "APR FC", season: "2026/27", submitted: "8 Nov 2026", status: "Licensed", fineRwf: null, rejectionReason: null, hasGroundCert: true, hasFinancials: true, hasInsurance: true, hasInspection: true },
  { id: "c4", club: "Kiyovu SC", season: "2026/27", submitted: "12 Nov 2026", status: "Licensed with fine", fineRwf: 500000, rejectionReason: null, hasGroundCert: true, hasFinancials: true, hasInsurance: true, hasInspection: false },
  { id: "c5", club: "Mukura VS", season: "2026/27", submitted: "19 Nov 2026", status: "Pending", fineRwf: null, rejectionReason: null, hasGroundCert: true, hasFinancials: false, hasInsurance: true, hasInspection: true },
];

const initialWindows: RegistrationWindow[] = [
  { id: "w1", category: "Men's professional", opens: "1 Oct 2026", closes: "15 Dec 2026", status: "Open" },
  { id: "w2", category: "Women's professional", opens: "1 Oct 2026", closes: "20 Dec 2026", status: "Open" },
  { id: "w3", category: "Amateur", opens: "1 Sep 2026", closes: "1 Nov 2026", status: "Closed" },
];

const initialRules: LeagueRule[] = [
  { id: "r1", label: "Foreign players on the pitch", help: "Maximum number of foreign-registered players a club may field at once.", value: 8 },
  { id: "r2", label: "Minimum under-21 players per match", help: "Every matchday squad must include at least this many under-21 players.", value: 3 },
  { id: "r3", label: "Maximum loans per club", help: "A club may have at most this many players out on loan at once.", value: 6 },
  { id: "r4", label: "Maximum loans from the same club", help: "At most this many of those loans may come from a single club.", value: 3 },
  { id: "r5", label: "Maximum loan duration (months)", help: "A loan may not run longer than this many months.", value: 12 },
  { id: "r6", label: "Foreign-player registration fee (RWF)", help: "Charged once when a foreign player is registered.", value: 150000 },
];

const initialUsers: AdminUser[] = [
  { id: "u1", name: "Jean Claude Niyonzima", email: "jc.niyonzima@ferwafa.rw", role: "Federation admin", club: null, status: "Active" },
  { id: "u2", name: "Alice Uwase", email: "alice.uwase@rpl.rw", role: "League manager", club: null, status: "Active" },
  { id: "u3", name: "Eric Habyarimana", email: "eric.h@aprfc.rw", role: "Club manager", club: "APR FC", status: "Active" },
  { id: "u4", name: "Solange Mukamana", email: "solange.m@rayonsports.rw", role: "Club manager", club: "Rayon Sports", status: "Invited" },
  { id: "u5", name: "Patrick Ndayishimiye", email: "patrick.n@ferwafa.rw", role: "Referee", club: null, status: "Active" },
];

export const demoAdminWorkspace: AdminWorkspace = {
  summary: {
    pendingRegistrations: initialRegistrations.filter((r) => r.status === "Pending").length,
    oldestRegistrationWait: 3,
    pendingTransfers: initialTransfers.filter((t) => t.status === "Pending").length,
    oldestTransferWait: 2,
    pendingLicenses: initialLicenses.filter((c) => c.status === "Pending").length,
    oldestLicenseWait: 5,
    licensedClubs: initialLicenses.filter((c) => c.status === "Licensed" || c.status === "Licensed with fine").length,
    totalClubs: 18,
  },
  registrations: initialRegistrations,
  transfers: initialTransfers,
  licenses: initialLicenses,
  windows: initialWindows,
  rules: initialRules,
  users: initialUsers,
};

export const AdminWorkspaceService = {
  async getWorkspace(): Promise<AdminWorkspace> {
    return Promise.resolve(demoAdminWorkspace);
  },
};
