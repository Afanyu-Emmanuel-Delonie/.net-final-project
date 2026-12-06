export interface ClubRef {
  name: string;
  shortCode: string;
}

export interface ResultItem {
  home: ClubRef;
  away: ClubRef;
  homeGoals: number;
  awayGoals: number;
  playedOn: string;
  stadium: string;
}

export interface FixtureItem {
  home: ClubRef;
  away: ClubRef;
  kickOff: string;
  stadium: string;
}

export interface StandingRow {
  position: number;
  club: ClubRef;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
}

export interface LeagueSnapshot {
  seasonName: string;
  matchdayPlayed: number;
  isDemoData: boolean;
  nextMatch: FixtureItem | null;
  latestResults: ResultItem[];
  standings: StandingRow[];
  upcomingFixtures: FixtureItem[];
}

export interface PlayerRegistration {
  id: string;
  playerName: string;
  club: string;
  window: string;
  submitted: string;
  waiting: string;
  status: "Pending" | "Approved" | "Rejected";
  dateOfBirth: string;
  position: string;
  isForeign: boolean;
  hasContract: boolean;
  hasMedical: boolean;
  hasInsurance: boolean;
  feePaid: boolean | null;
  rejectionReason?: string | null;
}

export interface TransferRequest {
  id: string;
  playerName: string;
  fromClub: string;
  toClub: string;
  kind: string;
  submitted: string;
  status: "Pending" | "Approved" | "Rejected";
  releaseAccepted: boolean;
  clubLoanCount: number;
  sameClubLoanCount: number;
  loanMonths: number | null;
  rejectionReason?: string | null;
}

export interface ClubLicense {
  id: string;
  club: string;
  season: string;
  submitted: string;
  status: "Licensed" | "Pending" | "Licensed with fine" | "Rejected";
  fineRwf: number | null;
  rejectionReason: string | null;
  hasGroundCert: boolean;
  hasFinancials: boolean;
  hasInsurance: boolean;
  hasInspection: boolean;
}

export interface RegistrationWindow {
  id: string;
  category: string;
  opens: string;
  closes: string;
  status: "Open" | "Closed";
}

export interface LeagueRule {
  id: string;
  label: string;
  help: string;
  value: number;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  club: string | null;
  status: "Active" | "Invited" | "Inactive";
}

export interface AdminSummary {
  pendingRegistrations: number;
  oldestRegistrationWait: number;
  pendingTransfers: number;
  oldestTransferWait: number;
  pendingLicenses: number;
  oldestLicenseWait: number;
  licensedClubs: number;
  totalClubs: number;
}

export interface AdminWorkspace {
  summary: AdminSummary;
  registrations: PlayerRegistration[];
  transfers: TransferRequest[];
  licenses: ClubLicense[];
  windows: RegistrationWindow[];
  rules: LeagueRule[];
  users: AdminUser[];
}

export interface MatchRecord {
  id: string;
  round: string;
  matchday: number;
  homeCode: string;
  awayCode: string;
  stadium: string;
  date: string | null;
  kickoff: string | null;
  displayTime: string;
  status: "Scheduled" | "In play" | "Finished" | "Result pending" | "Postponed" | "Cancelled";
  score: string | null;
  referee: string | null;
  squadHome: boolean;
  squadAway: boolean;
  postponeReason: string | null;
}

export interface StandingEntry {
  position: number;
  code: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  form: string;
  isGuest: boolean;
  goalDifference: number;
  points: number;
}

export interface SeasonClub {
  code: string;
  licensed: boolean;
  reason: string | null;
}

export interface ScorerEntry {
  playerName: string;
  code: string;
  goals: number;
}

export interface DisciplineEntry {
  playerName: string;
  code: string;
  yellow: number;
  red: number;
  suspended: boolean;
}

export interface LeagueWorkspace {
  seasonId: string | null;
  seasonName: string;
  matchdayPlayed: number;
  totalMatchdays: number;
  matches: MatchRecord[];
  standings: StandingEntry[];
  seasonClubs: SeasonClub[];
  scorers: ScorerEntry[];
  discipline: DisciplineEntry[];
}

export interface ClubProfile {
  code: string;
  name: string;
  city: string;
  stadium: string;
  founded: number;
}

export interface LicenseDocument {
  name: string;
  status: "Approved" | "Pending" | "Rejected";
  note: string;
}

export interface PlayerRecord {
  id: string;
  name: string;
  position: string;
  nationality: string;
  foreign: boolean;
  u21: boolean;
  status: "Active" | "Injured" | "Suspended" | "Pending";
  contractEnd: string;
  appearances: number;
  goals: number;
  yellowCards: number;
  redCards: number;
  licenseNumber: string | null;
  registeredOn: string;
}

export interface ClubTransferRequest {
  id: string;
  playerName: string;
  movement: string;
  otherClub: string;
  status: string;
  direction: "Incoming" | "Outgoing";
}

export interface ActionItem {
  title: string;
  detail: string;
  badgeText: string;
  badgeClass: string;
}

export interface ResultEntry {
  opponentCode: string;
  score: string;
  home: boolean;
  matchday: string;
}

export interface ClubWorkspace {
  profile: ClubProfile;
  licenseStatus: string;
  licenseFineNote: string | null;
  documents: LicenseDocument[];
  players: PlayerRecord[];
  transfers: ClubTransferRequest[];
  actionItems: ActionItem[];
  nextOpponentCode: string;
  nextMatchDate: string;
  nextMatchKickoff: string;
  nextMatchStadium: string;
  squadDeadline: string;
  leaguePosition: number;
  leaguePositionTotal: number;
  leaguePoints: number;
  matchesPlayed: number;
  formGuide: string;
  recentResults: ResultEntry[];
  loanPlayersOut: number;
  loanLimit: number;
  sameClubLoanName: string;
  sameClubLoanCount: number;
  sameClubLoanLimit: number;
  registrationWindowName: string;
  registrationWindowCloses: string;
}

export interface RefereeRecord {
  id: string;
  name: string;
  certification: "FIFA-listed" | "National" | "Regional";
  status: "Active" | "Unavailable" | "Pending";
  matchesThisSeason: number;
  yellowCards: number;
  redCards: number;
  nextMatchday: string;
  licensedSince: string;
  phone: string;
  notes: string;
  recentMatches: string[];
}

export interface AvailabilityRow {
  refereeId: string;
  cells: ("assigned" | "available" | "unavailable")[];
}

export interface RefereeManagerWorkspace {
  referees: RefereeRecord[];
  actionItems: ActionItem[];
  availability: AvailabilityRow[];
  matchdayLabels: string[];
  unassignedMatchLabel: string;
}
