import React from "react";
import { StaffShell } from "@/components/staff/StaffShell";
import { AdminNavigation } from "@/components/staff/AdminNavigation";
import { LeagueRule } from "@/types";

const rules: LeagueRule[] = [
  { id: "r1", label: "Foreign players on the pitch", help: "Maximum number of foreign-registered players a club may field at once.", value: 8 },
  { id: "r2", label: "Minimum under-21 players per match", help: "Every matchday squad must include at least this many under-21 players.", value: 3 },
  { id: "r3", label: "Maximum loans per club", help: "A club may have at most this many players out on loan at once.", value: 6 },
  { id: "r4", label: "Maximum loans from the same club", help: "At most this many of those loans may come from a single club.", value: 3 },
  { id: "r5", label: "Maximum loan duration (months)", help: "A loan may not run longer than this many months.", value: 12 },
  { id: "r6", label: "Foreign-player registration fee (RWF)", help: "Charged once when a foreign player is registered.", value: 150000 },
];

export default function RulesPage() {
  return (
    <StaffShell
      requiredRoles={["Admin"]}
      pageTitle="League rules"
      eyebrow="FFMS federation admin"
      roleLabel="Federation admin"
      navigation={<AdminNavigation />}
    >
      <div className="mb-5">
        <h2 className="text-base font-semibold text-slate-800">League rules</h2>
        <p className="mt-1 max-w-2xl text-xs text-slate-500">
          Reference values for federation policy. <strong>Not yet wired to the backend</strong> — there is no
          storage or enforcement for these thresholds today, so they are shown read-only until that lands.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        {rules.map((r, i) => (
          <div
            key={r.id}
            className={`flex items-center justify-between gap-4 px-4 py-3 ${
              i > 0 ? "border-t border-slate-100" : ""
            }`}
          >
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-800">{r.label}</p>
              <p className="mt-0.5 text-[11px] leading-snug text-slate-500">{r.help}</p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <span className="font-mono text-sm font-bold text-slate-500">
                {r.label.toLowerCase().includes("fee") ? `${r.value.toLocaleString()} RWF` : r.value}
              </span>
            </div>
          </div>
        ))}
      </div>
    </StaffShell>
  );
}
