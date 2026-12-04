"use client";

import React, { useState } from "react";
import { StaffShell } from "@/components/staff/StaffShell";
import { AdminNavigation } from "@/components/staff/AdminNavigation";
import { demoAdminWorkspace } from "@/lib/services/adminWorkspaceService";
import { LeagueRule } from "@/types";
import { IconEdit } from "@/components/staff/icons";

export default function RulesPage() {
  const [rules, setRules] = useState<LeagueRule[]>(demoAdminWorkspace.rules);
  const [editingRule, setEditingRule] = useState<LeagueRule | null>(null);
  const [editValue, setEditValue] = useState<number>(0);

  const openEditModal = (rule: LeagueRule) => {
    setEditingRule(rule);
    setEditValue(rule.value);
  };

  const closeEditModal = () => setEditingRule(null);

  const handleSave = () => {
    if (!editingRule) return;
    setRules((prev) =>
      prev.map((r) => (r.id === editingRule.id ? { ...r, value: editValue } : r))
    );
    setEditingRule(null);
  };

  return (
    <StaffShell
      pageTitle="League rules"
      eyebrow="FFMS federation admin"
      roleLabel="Federation admin"
      userName="Jean Claude Niyonzima"
      userRole="Federation admin"
      userInitials="JN"
      navigation={<AdminNavigation />}
    >
      <div className="mb-5">
        <h2 className="text-base font-semibold text-slate-800">League rules</h2>
        <p className="mt-1 max-w-2xl text-xs text-slate-500">
          These apply to every club and every match once saved. Changing one asks you to confirm first.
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
              <span className="font-mono text-sm font-bold text-emerald-600">
                {r.label.toLowerCase().includes("fee") ? `${r.value.toLocaleString()} RWF` : r.value}
              </span>
              <button
                type="button"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 text-slate-400 transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-sky-600"
                onClick={() => openEditModal(r)}
                title={`Edit ${r.label}`}
                aria-label={`Edit ${r.label}`}
              >
                <IconEdit size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Rule Modal */}
      {editingRule && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={closeEditModal}
        >
          <div
            className="w-full max-w-sm rounded-xl bg-white p-6 shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="rule-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="rule-modal-title" className="text-sm font-semibold text-slate-800">
              Change this rule?
            </h3>
            <p className="mt-1 text-xs font-semibold text-slate-700">{editingRule.label}</p>
            <p className="mt-1 text-[11px] text-slate-500">{editingRule.help}</p>

            <label htmlFor="ruleValue" className="mb-1 mt-4 block text-xs font-medium text-slate-700">
              New value
            </label>
            <input
              id="ruleValue"
              type="number"
              min={0}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-400"
              value={editValue}
              onChange={(e) => setEditValue(Number(e.target.value))}
            />
            <p className="mt-2 text-[11px] text-slate-400">
              This applies to future matches and decisions, not ones already approved.
            </p>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
                onClick={closeEditModal}
              >
                Cancel
              </button>
              <button
                type="button"
                className="rounded-md bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700"
                onClick={handleSave}
              >
                Save change
              </button>
            </div>
          </div>
        </div>
      )}
    </StaffShell>
  );
}
