import React from "react";
import Link from "next/link";
import { StaffShell } from "@/components/staff/StaffShell";
import { LeagueNavigation } from "@/components/staff/LeagueNavigation";
import { Crest } from "@/components/Crest";
import { demoLeagueWorkspace } from "@/lib/services/leagueWorkspaceService";
import { ClubBrand } from "@/lib/brand";

export default function LeagueDashboardPage() {
  const w = demoLeagueWorkspace;

  const resultPending = w.matches.filter((m) => m.status === "Result pending");
  const squadsMissing = w.matches.filter((m) => !m.squadHome || !m.squadAway);
  const inPlay        = w.matches.filter((m) => m.status === "In play");

  const standings = w.standings;
  const topZoneSize = Math.min(3, standings.length);
  const relegationZoneSize = standings.length > topZoneSize ? Math.min(3, standings.length - topZoneSize) : 0;
  const relegationStart = standings.length - relegationZoneSize;

  const stats = [
    { label: "Current matchday",  value: w.matchdayPlayed,      sub: `of ${w.totalMatchdays} matchdays`,  href: "/league/matchday",  accent: "text-emerald-600" },
    { label: "Live now",          value: inPlay.length,         sub: "matches in play",                   href: "/league/matchday",  accent: "text-sky-600" },
    { label: "Results pending",   value: resultPending.length,  sub: "awaiting referee report",           href: "/league/matchday",  accent: "text-amber-600" },
    { label: "Squads missing",    value: squadsMissing.length,  sub: "clubs yet to submit",               href: "/league/matchday",  accent: "text-red-600" },
  ];

  return (
    <StaffShell
      pageTitle="Dashboard"
      eyebrow="FFMS league manager"
      roleLabel="League manager"
      userName="Alice Uwase"
      userRole="League manager"
      userInitials="AU"
      navigation={<LeagueNavigation />}
    >
      {/* header */}
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-slate-800">Good morning, Alice</h2>
          <p className="mt-1 text-xs text-slate-500">
            Rwanda Premier League {w.seasonName} &middot; Matchday {w.matchdayPlayed} of {w.totalMatchdays}.
          </p>
        </div>
        <Link
          href="/league/matchday"
          className="shrink-0 rounded-md bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
        >
          Open matchday control
        </Link>
      </div>

      {/* stat cards */}
      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((st) => (
          <Link key={st.label} href={st.href} className="block">
            <article className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition-colors hover:border-slate-300">
              <p className="truncate text-[11px] text-slate-500">{st.label}</p>
              <p className={`mt-1 text-xl font-bold ${st.accent}`}>{st.value}</p>
              <p className="mt-0.5 truncate text-[10px] text-slate-400">{st.sub}</p>
            </article>
          </Link>
        ))}
      </div>

      {/* league table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
          <h3 className="text-sm font-semibold text-slate-800">League standings</h3>
          <Link href="/league/standings" className="shrink-0 text-xs font-semibold text-emerald-600 hover:underline">
            Full table
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-xs">
            <thead>
              <tr className="text-left text-[10px] uppercase tracking-wide text-slate-400">
                <th className="w-8 px-4 py-2 font-medium">#</th>
                <th className="px-2 py-2 font-medium">Club</th>
                <th className="w-8 px-2 py-2 text-center font-medium">P</th>
                <th className="hidden w-8 px-2 py-2 text-center font-medium sm:table-cell">W</th>
                <th className="hidden w-8 px-2 py-2 text-center font-medium sm:table-cell">D</th>
                <th className="hidden w-8 px-2 py-2 text-center font-medium sm:table-cell">L</th>
                <th className="w-10 px-2 py-2 text-center font-medium">GD</th>
                <th className="w-10 px-4 py-2 text-right font-medium">Pts</th>
              </tr>
            </thead>
            <tbody>
              {standings.map((row, i) => {
                const isTop = i < topZoneSize;
                const isRel = relegationZoneSize > 0 && i >= relegationStart;
                return (
                  <tr
                    key={row.code}
                    className={`border-t border-slate-100 ${
                      isTop ? "border-l-2 border-l-emerald-500" : isRel ? "border-l-2 border-l-red-400" : ""
                    }`}
                  >
                    <td className="px-4 py-2 font-semibold text-slate-500">{row.position}</td>
                    <td className="min-w-0 px-2 py-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <Crest code={row.code} size="sm" />
                        <span className="truncate font-medium text-slate-800">{ClubBrand.nameFor(row.code)}</span>
                      </div>
                    </td>
                    <td className="px-2 py-2 text-center text-slate-600">{row.played}</td>
                    <td className="hidden px-2 py-2 text-center text-slate-600 sm:table-cell">{row.won}</td>
                    <td className="hidden px-2 py-2 text-center text-slate-600 sm:table-cell">{row.drawn}</td>
                    <td className="hidden px-2 py-2 text-center text-slate-600 sm:table-cell">{row.lost}</td>
                    <td
                      className={`px-2 py-2 text-center font-medium ${
                        row.goalDifference > 0 ? "text-emerald-600" : row.goalDifference < 0 ? "text-red-500" : "text-slate-500"
                      }`}
                    >
                      {row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}
                    </td>
                    <td className="px-4 py-2 text-right font-bold text-slate-800">{row.points}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </StaffShell>
  );
}
