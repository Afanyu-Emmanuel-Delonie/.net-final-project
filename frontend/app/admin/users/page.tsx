"use client";

import React, { useState } from "react";
import { StaffShell } from "@/components/staff/StaffShell";
import { AdminNavigation } from "@/components/staff/AdminNavigation";
import { demoAdminWorkspace } from "@/lib/services/adminWorkspaceService";
import { AdminUser } from "@/types";
import { IconUserPlus } from "@/components/staff/icons";

const ROLE_META: Record<string, { accent: string; label: string }> = {
  "Federation admin": { accent: "#6D28D9", label: "Fed. Admin" },
  "League manager":   { accent: "var(--ffms-sky-ink)", label: "League" },
  "Club manager":     { accent: "#92600A", label: "Club" },
  "Referee":          { accent: "var(--ffms-muted)", label: "Referee" },
};

function initials(name: string) {
  return name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();
}

function StatusPill({ status }: { status: AdminUser["status"] }) {
  const map = {
    Active:   "staff-status--approved",
    Invited:  "staff-status--pending",
    Inactive: "staff-status--rejected",
  };
  return <span className={`staff-status ${map[status]}`}>{status}</span>;
}

function UserRow({ user, onToggle }: { user: AdminUser; onToggle: (id: string) => void }) {
  const meta = ROLE_META[user.role] ?? ROLE_META["Referee"];

  return (
    <div className="staff-list__item" style={{ alignItems: "center" }}>
      {/* avatar */}
      <div
        className="person-avatar person-avatar--lg"
        style={{ background: meta.accent, flexShrink: 0 }}
        aria-hidden="true"
      >
        {initials(user.name)}
      </div>

      {/* identity */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: ".5rem", flexWrap: "wrap" }}>
          <strong style={{ fontSize: "var(--ffms-text-sm)", color: "var(--ffms-ink)" }}>
            {user.name}
          </strong>
          <StatusPill status={user.status} />
        </div>
        <p style={{ margin: ".15rem 0 0", fontSize: "var(--ffms-text-xs)", color: "var(--ffms-muted)" }}>
          {user.email}
        </p>
        <div style={{ display: "flex", alignItems: "center", gap: ".5rem", marginTop: ".35rem", flexWrap: "wrap" }}>
          <span
            className="chip"
            style={{
              background: `color-mix(in srgb, ${meta.accent} 12%, white)`,
              color: meta.accent,
              fontWeight: 700,
            }}
          >
            {user.role}
          </span>
          {user.club && (
            <span style={{ fontSize: "var(--ffms-text-xs)", color: "var(--ffms-muted)" }}>
              · {user.club}
            </span>
          )}
        </div>
      </div>

      {/* action */}
      <button
        type="button"
        onClick={() => onToggle(user.id)}
        className={`btn-ffms ${user.status === "Active" ? "btn-ffms-outline-danger" : "btn-ffms-outline"}`}
        style={{ minHeight: 38, fontSize: ".82rem", padding: "0 1rem", flexShrink: 0 }}
      >
        {user.status === "Active" ? "Deactivate" : "Activate"}
      </button>
    </div>
  );
}

const ROLES = ["Federation admin", "League manager", "Club manager", "Referee"] as const;

export default function UsersPage() {
  const [users, setUsers] = useState<AdminUser[]>(demoAdminWorkspace.users);
  const [name, setName]   = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole]   = useState<string>("Club manager");
  const [club, setClub]   = useState("");
  const nameRef = React.useRef<HTMLInputElement>(null);

  const focusForm = () => {
    nameRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    nameRef.current?.focus({ preventScroll: true });
  };

  const handleToggle = (id: string) =>
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id ? { ...u, status: u.status === "Active" ? "Inactive" : "Active" } : u
      )
    );

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;
    setUsers((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, name, email, role, club: role === "Club manager" ? club : null, status: "Invited" },
    ]);
    setName(""); setEmail(""); setClub(""); setRole("Club manager");
  };

  const counts = {
    active:   users.filter((u) => u.status === "Active").length,
    invited:  users.filter((u) => u.status === "Invited").length,
    inactive: users.filter((u) => u.status === "Inactive").length,
  };

  return (
    <StaffShell
      pageTitle="Users and roles"
      eyebrow="FFMS federation admin"
      roleLabel="Federation admin"
      userName="Jean Claude Niyonzima"
      userRole="Federation admin"
      userInitials="JN"
      navigation={<AdminNavigation />}
    >
      {/* ── Page header ── */}
      <div className="staff-page-header">
        <div>
          <h2>Users &amp; roles</h2>
          <p>Control who can administer the federation, league, clubs and referee assignments.</p>
        </div>
        <button
          type="button"
          className="btn-ffms btn-ffms-green"
          style={{ minHeight: 38, fontSize: ".82rem", padding: "0 1rem", gap: ".5rem" }}
          onClick={focusForm}
        >
          <IconUserPlus size={16} />
          Invite user
        </button>
      </div>

      {/* ── Summary strip ── */}
      <div className="row g-3 mb-4">
        {([
          { label: "Active users",  value: counts.active,   color: "#0B6E4F",              sub: "Currently active" },
          { label: "Invited",       value: counts.invited,  color: "#92600A",              sub: "Awaiting sign-in" },
          { label: "Inactive",      value: counts.inactive, color: "var(--ffms-red)",      sub: "Deactivated" },
          { label: "Total users",   value: users.length,    color: "var(--ffms-ink)",      sub: "All roles" },
        ] as const).map(({ label, value, color, sub }) => (
          <div key={label} className="col-6 col-xl-3">
            <article className="staff-card staff-stat">
              <p className="staff-stat__label">{label}</p>
              <p className="staff-stat__value" style={{ color }}>{value}</p>
              <span className="staff-help">{sub}</span>
            </article>
          </div>
        ))}
      </div>

      {/* ── Role legend ── */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: ".5rem", marginBottom: "var(--ffms-space-3)" }}>
        {Object.entries(ROLE_META).map(([r, m]) => (
          <span
            key={r}
            className="chip"
            style={{
              background: `color-mix(in srgb, ${m.accent} 12%, white)`,
              color: m.accent,
              fontWeight: 700,
              fontSize: "var(--ffms-text-xs)",
            }}
          >
            {r}
          </span>
        ))}
      </div>

      {/* ── Main layout: list + inline form ── */}
      <div className="row g-4 align-items-start">
        <div className="col-xl-8">
          <article className="staff-card">
            <div className="staff-card__header">
              <h3>All users</h3>
            </div>
            <div className="staff-card__body">
              <ul className="staff-list">
                {users.map((u) => (
                  <UserRow key={u.id} user={u} onToggle={handleToggle} />
                ))}
              </ul>
            </div>
          </article>
        </div>

        <div className="col-xl-4">
          <article className="staff-card" style={{ position: "sticky", top: "calc(var(--staff-topbar-height) + var(--ffms-space-2))" }}>
            <div className="staff-card__header">
              <h3>Invite a new user</h3>
            </div>
            <div className="staff-card__body">
              <p style={{ margin: "0 0 var(--ffms-space-2)", fontSize: "var(--ffms-text-xs)", color: "var(--ffms-muted)" }}>
                They will receive an email with a sign-in link.
              </p>
              <form onSubmit={handleInvite} style={{ display: "grid", gap: "var(--ffms-space-2)" }}>
                <div className="form-field">
                  <label htmlFor="inv-name">Full name</label>
                  <input ref={nameRef} id="inv-name" type="text" placeholder="e.g. Alice Uwase" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                <div className="form-field">
                  <label htmlFor="inv-email">Email address</label>
                  <input id="inv-email" type="email" placeholder="alice@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
                <div className="form-field">
                  <label htmlFor="inv-role">Role</label>
                  <select id="inv-role" value={role} onChange={(e) => setRole(e.target.value)}>
                    {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                {role === "Club manager" && (
                  <div className="form-field">
                    <label htmlFor="inv-club">Assigned club</label>
                    <input id="inv-club" type="text" placeholder="e.g. Rayon Sports" value={club} onChange={(e) => setClub(e.target.value)} required />
                  </div>
                )}
                <button
                  type="submit"
                  className="btn-ffms btn-ffms-green"
                  style={{ minHeight: 38, fontSize: ".82rem", padding: "0 1rem", width: "100%" }}
                >
                  Send invitation
                </button>
              </form>
            </div>
          </article>
        </div>
      </div>
    </StaffShell>
  );
}
