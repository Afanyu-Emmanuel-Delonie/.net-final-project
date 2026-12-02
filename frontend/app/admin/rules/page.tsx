"use client";

import React, { useState } from "react";
import { StaffShell } from "@/components/staff/StaffShell";
import { AdminNavigation } from "@/components/staff/AdminNavigation";
import { demoAdminWorkspace } from "@/lib/services/adminWorkspaceService";
import { LeagueRule } from "@/types";

export default function RulesPage() {
  const [rules, setRules] = useState<LeagueRule[]>(demoAdminWorkspace.rules);
  const [editingRule, setEditingRule] = useState<LeagueRule | null>(null);
  const [editValue, setEditValue] = useState<number>(0);

  const openEditModal = (rule: LeagueRule) => {
    setEditingRule(rule);
    setEditValue(rule.value);
  };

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
      <div className="staff-page-header">
        <div>
          <h2>League rules</h2>
          <p>These apply to every club and every match once saved. Changing one asks you to confirm first.</p>
        </div>
      </div>

      <section className="staff-card">
        <div className="staff-card__body">
          <ul className="staff-list">
            {rules.map((r) => (
              <li key={r.id} className="staff-list__item">
                <div>
                  <strong>{r.label}</strong>
                  <small>{r.help}</small>
                </div>
                <div className="d-flex align-items-center gap-3">
                  <span className="fs-4 fw-bold font-monospace">
                    {r.label.includes("fee") ? `${r.value.toLocaleString()} RWF` : r.value}
                  </span>
                  <button
                    className="btn btn-sm btn-outline-primary"
                    type="button"
                    onClick={() => openEditModal(r)}
                  >
                    Edit
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Edit Rule Modal */}
      {editingRule && (
        <div
          className="modal fade show d-block"
          tabIndex={-1}
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h2 className="modal-title fs-5">Change this rule?</h2>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setEditingRule(null)}
                />
              </div>
              <div className="modal-body">
                <p className="fw-semibold mb-2">{editingRule.label}</p>
                <label className="form-label" htmlFor="ruleValue">
                  New value
                </label>
                <input
                  className="form-control"
                  id="ruleValue"
                  type="number"
                  min="0"
                  value={editValue}
                  onChange={(e) => setEditValue(Number(e.target.value))}
                />
                <p className="staff-help mt-2 mb-0">
                  This applies to future matches and decisions, not ones already approved.
                </p>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setEditingRule(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleSave}
                >
                  Save change
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </StaffShell>
  );
}
