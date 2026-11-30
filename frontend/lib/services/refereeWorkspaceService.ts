import { RefereeManagerWorkspace, RefereeRecord, AvailabilityRow, ActionItem } from "@/types";

const initialReferees: RefereeRecord[] = [
  { id: "r1", name: "Eric Nkusi", certification: "FIFA-listed", status: "Active", matchesThisSeason: 11, yellowCards: 34, redCards: 3, nextMatchday: "Matchday 9 · 29 Nov", licensedSince: "Mar 2019", phone: "+250 788 123 456", notes: "No complaints on file", recentMatches: ["Rayon Sports 2–1 Police FC · Matchday 8", "Gorilla FC 1–3 Rayon Sports · Matchday 7", "Rayon Sports 1–1 APR FC · Matchday 6"] },
  { id: "r2", name: "Marie Uwase", certification: "FIFA-listed", status: "Active", matchesThisSeason: 10, yellowCards: 29, redCards: 1, nextMatchday: "Matchday 9 · 28 Nov", licensedSince: "Jul 2018", phone: "+250 788 234 567", notes: "No complaints on file", recentMatches: ["Mukura VS 1–0 APR FC · Matchday 8", "Etincelles FC 2–2 Marines FC · Matchday 6"] },
  { id: "r3", name: "Jean Bosco", certification: "National", status: "Unavailable", matchesThisSeason: 9, yellowCards: 25, redCards: 2, nextMatchday: "Unavailable until 2 Dec", licensedSince: "Jan 2021", phone: "+250 788 345 678", notes: "No complaints on file", recentMatches: ["Etincelles FC v Marines FC · Matchday 8 (result pending)"] },
  { id: "r4", name: "Divine Ishimwe", certification: "National", status: "Active", matchesThisSeason: 8, yellowCards: 22, redCards: 1, nextMatchday: "Matchday 9 · 28 Nov", licensedSince: "May 2020", phone: "+250 788 456 789", notes: "No complaints on file", recentMatches: ["AS Kigali 1–1 Kiyovu SC · Matchday 8"] },
  { id: "r5", name: "Alice Mukamana", certification: "National", status: "Active", matchesThisSeason: 9, yellowCards: 27, redCards: 0, nextMatchday: "Available", licensedSince: "Sep 2021", phone: "+250 788 567 890", notes: "No complaints on file", recentMatches: ["Bugesera FC 0–0 Gicumbi FC · Matchday 7"] },
  { id: "r6", name: "Fabrice Niyonshuti", certification: "Regional", status: "Active", matchesThisSeason: 4, yellowCards: 11, redCards: 0, nextMatchday: "Available", licensedSince: "Feb 2024", phone: "+250 788 678 901", notes: "New this season", recentMatches: ["Mukura VS 2–0 Heroes FC · Matchday 5"] },
  { id: "r7", name: "Grace Umutoni", certification: "Regional", status: "Pending", matchesThisSeason: 0, yellowCards: 0, redCards: 0, nextMatchday: "Application pending", licensedSince: "Applying", phone: "+250 788 789 012", notes: "Application under review — missing medical clearance", recentMatches: [] },
  { id: "r8", name: "Patrick Byusa", certification: "National", status: "Active", matchesThisSeason: 7, yellowCards: 19, redCards: 1, nextMatchday: "Available", licensedSince: "Nov 2019", phone: "+250 788 890 123", notes: "No complaints on file", recentMatches: ["Vision Generation 1–2 Musanze FC · Matchday 8"] },
  { id: "r9", name: "Olive Mutesi", certification: "Regional", status: "Active", matchesThisSeason: 3, yellowCards: 8, redCards: 0, nextMatchday: "Available", licensedSince: "Jan 2025", phone: "+250 788 901 234", notes: "New this season", recentMatches: ["Heroes FC 0–1 Bugesera FC · Matchday 4"] },
  { id: "r10", name: "Samuel Rwigema", certification: "National", status: "Active", matchesThisSeason: 6, yellowCards: 17, redCards: 0, nextMatchday: "Available", licensedSince: "Jun 2022", phone: "+250 788 012 345", notes: "No complaints on file", recentMatches: ["Vision Generation 0–0 Heroes FC · Matchday 7"] },
];

const initialActionItems: ActionItem[] = [
  { title: "Matchday 9 — APR FC vs Rayon Sports", detail: "Sun 29 Nov, 16:00 · no referee assigned yet", badgeText: "Needs referee", badgeClass: "staff-status--warn" },
  { title: "Theogene Habimana — application", detail: "Submitted 2 days ago · documents complete", badgeText: "Pending", badgeClass: "staff-status--pending" },
  { title: "Grace Umutoni — application", detail: "Submitted yesterday · missing medical clearance", badgeText: "Incomplete", badgeClass: "staff-status--warn" },
  { title: "Jean Bosco — marked unavailable", detail: "Unavailable 28 Nov–2 Dec · travel", badgeText: "Noted", badgeClass: "staff-status--scheduled" },
];

const matchdayLabels = ["Matchday 8 (21–22 Nov)", "Matchday 9 (28–29 Nov)", "Matchday 10 (5–6 Dec)"];

const availability: AvailabilityRow[] = [
  { refereeId: "r1", cells: ["assigned", "assigned", "available"] },
  { refereeId: "r2", cells: ["available", "assigned", "available"] },
  { refereeId: "r3", cells: ["assigned", "unavailable", "unavailable"] },
  { refereeId: "r4", cells: ["available", "assigned", "available"] },
  { refereeId: "r5", cells: ["available", "available", "available"] },
  { refereeId: "r6", cells: ["available", "available", "assigned"] },
  { refereeId: "r8", cells: ["available", "available", "available"] },
  { refereeId: "r9", cells: ["available", "available", "available"] },
  { refereeId: "r10", cells: ["available", "available", "available"] },
];

export const demoRefereeWorkspace: RefereeManagerWorkspace = {
  referees: initialReferees,
  actionItems: initialActionItems,
  availability: availability,
  matchdayLabels: matchdayLabels,
  unassignedMatchLabel: "Matchday 9 — APR FC vs Rayon Sports · Sun 29 Nov, 16:00",
};

export const RefereeWorkspaceService = {
  async getWorkspace(): Promise<RefereeManagerWorkspace> {
    return Promise.resolve(demoRefereeWorkspace);
  },
};
