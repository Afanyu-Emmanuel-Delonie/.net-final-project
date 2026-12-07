"use client";

import React, { useEffect, useState } from "react";
import { StaffShell } from "@/components/staff/StaffShell";
import { AdminNavigation } from "@/components/staff/AdminNavigation";
import { RulesApi, RuleResponse } from "@/lib/api/rules";
import { ApiError } from "@/lib/api/client";
import { IconEdit, IconTrash } from "@/components/staff/icons";

export default function RulesPage() {
  const [rules, setRules] = useState<RuleResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [editingRule, setEditingRule] = useState<RuleResponse | null>(null);
  const [editValue, setEditValue] = useState(0);
  const [saving, setSaving] = useState(false);

  const [showAdd, setShowAdd] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [newHelp, setNewHelp] = useState("");
  const [newValue, setNewValue] = useState(0);

  const reload = () =>
    RulesApi.list()
      .then(setRules)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Could not load rules."))
      .finally(() => setLoading(false));

  useEffect(() => {
    reload();
  }, []);

  const openEditModal = (rule: RuleResponse) => {
    setEditingRule(rule);
    setEditValue(rule.value);
  };

  const handleSave = async () => {
    if (!editingRule) return;
    setSaving(true);
    setActionError(null);
    try {
      const updated = await RulesApi.update(editingRule.id, editValue);
      setRules((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      setEditingRule(null);
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Could not update this rule.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setActionError(null);
    try {
      await RulesApi.remove(id);
      setRules((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Could not delete this rule.");
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim()) return;
    setSaving(true);
    setActionError(null);
    try {
      const created = await RulesApi.create({ label: newLabel.trim(), helpText: newHelp.trim() || undefined, value: newValue });
      setRules((prev) => [...prev, created].sort((a, b) => a.label.localeCompare(b.label)));
      setShowAdd(false);
      setNewLabel("");
      setNewHelp("");
      setNewValue(0);
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Could not add this rule.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <StaffShell
      requiredRoles={["Admin"]}
      pageTitle="League rules"
      eyebrow="FFMS federation admin"
      roleLabel="Federation admin"
      navigation={<AdminNavigation />}
    >
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-800">League rules</h2>
          <p className="mt-1 max-w-2xl text-xs text-slate-500">
            Reference values for federation policy. <strong>Not yet enforced by the backend</strong> — registrations,
            transfers and loans still accept whatever a club submits; these thresholds are stored for reference
            until that enforcement is built.
          </p>
        </div>
        <button
          type="button"
          className="shrink-0 rounded-md bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700"
          onClick={() => setShowAdd(true)}
        >
          + Add rule
        </button>
      </div>

      {actionError && (
        <div className="mb-3 rounded-md bg-red-50 px-3 py-2 text-xs text-red-600">{actionError}</div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading && <p className="px-4 py-6 text-center text-sm text-slate-400">Loading rules…</p>}
        {!loading && error && <p className="px-4 py-6 text-center text-sm text-red-500">{error}</p>}
        {!loading && !error && rules.length === 0 && (
          <p className="px-4 py-6 text-center text-sm text-slate-400">No rules yet.</p>
        )}
        {!loading && !error && rules.map((r, i) => (
          <div
            key={r.id}
            className={`flex items-center justify-between gap-4 px-4 py-3 ${
              i > 0 ? "border-t border-slate-100" : ""
            }`}
          >
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-800">{r.label}</p>
              {r.helpText && <p className="mt-0.5 text-[11px] leading-snug text-slate-500">{r.helpText}</p>}
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <span className="font-mono text-sm font-bold text-emerald-600">
                {r.label.toLowerCase().includes("fee") || r.label.toLowerCase().includes("rwf") ? `${r.value.toLocaleString()} RWF` : r.value}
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
              <button
                type="button"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 text-slate-400 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                onClick={() => handleDelete(r.id)}
                title={`Delete ${r.label}`}
                aria-label={`Delete ${r.label}`}
              >
                <IconTrash size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Rule Modal */}
      {editingRule && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => !saving && setEditingRule(null)}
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
            {editingRule.helpText && <p className="mt-1 text-[11px] text-slate-500">{editingRule.helpText}</p>}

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

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
                onClick={() => setEditingRule(null)}
                disabled={saving}
              >
                Cancel
              </button>
              <button
                type="button"
                className="rounded-md bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? "Saving…" : "Save change"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Rule Modal */}
      {showAdd && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => !saving && setShowAdd(false)}
        >
          <form
            className="w-full max-w-sm rounded-xl bg-white p-6 shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-rule-title"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleAdd}
          >
            <h3 id="add-rule-title" className="text-sm font-semibold text-slate-800">
              Add a new rule
            </h3>

            <label htmlFor="newRuleLabel" className="mb-1 mt-4 block text-xs font-medium text-slate-700">
              Label *
            </label>
            <input
              id="newRuleLabel"
              type="text"
              required
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-400"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              placeholder="e.g. Maximum substitutes per match"
            />

            <label htmlFor="newRuleHelp" className="mb-1 mt-3 block text-xs font-medium text-slate-700">
              Description
            </label>
            <textarea
              id="newRuleHelp"
              rows={2}
              className="w-full resize-y rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-400"
              value={newHelp}
              onChange={(e) => setNewHelp(e.target.value)}
            />

            <label htmlFor="newRuleValue" className="mb-1 mt-3 block text-xs font-medium text-slate-700">
              Value *
            </label>
            <input
              id="newRuleValue"
              type="number"
              min={0}
              required
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-400"
              value={newValue}
              onChange={(e) => setNewValue(Number(e.target.value))}
            />

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
                onClick={() => setShowAdd(false)}
                disabled={saving}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-md bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                disabled={saving}
              >
                {saving ? "Adding…" : "Add rule"}
              </button>
            </div>
          </form>
        </div>
      )}
    </StaffShell>
  );
}
