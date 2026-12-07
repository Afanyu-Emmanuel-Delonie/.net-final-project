import { BackendMatchResponse } from "@/lib/api/matches";

export function dateKey(iso: string): string {
  return new Date(iso).toDateString();
}

export function formatDisplayTime(iso: string): string {
  const d = new Date(iso);
  const date = d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false });
  return `${date}, ${time}`;
}

/** Groups matches by calendar date (no round/matchday field exists on the backend) and assigns sequential numbers. */
export function buildMatchdayIndex(matches: BackendMatchResponse[]): Map<string, number> {
  const sortedDateKeys = Array.from(new Set(matches.map((m) => dateKey(m.kickoffAt)))).sort(
    (a, b) => new Date(a).getTime() - new Date(b).getTime(),
  );
  const index = new Map<string, number>();
  sortedDateKeys.forEach((key, i) => index.set(key, i + 1));
  return index;
}
