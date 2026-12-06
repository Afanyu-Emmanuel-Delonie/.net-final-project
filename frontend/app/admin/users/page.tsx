"use client";

import React, { useEffect, useState } from "react";
import { StaffShell } from "@/components/staff/StaffShell";
import { AdminNavigation } from "@/components/staff/AdminNavigation";
import { useAdminWorkspace } from "@/lib/hooks/useAdminWorkspace";
import { UsersApi } from "@/lib/api/users";
import { ClubsApi, ClubProfile } from "@/lib/api/clubs";
import { ApiError } from "@/lib/api/client";
import { AdminUser } from "@/types";
import { IconUserPlus } from "@/components/staff/icons";

const ROLE_META: Record<string, { label: string }> = {
  Admin:          { label: "Federation admin" },
  League:         { label: "League manager" },
  Club:           { label: "Club manager" },
  RefereeManager: { label: "Referee manager" },
  Staff:          { label: "Operations staff" },
};

const ROLES = ["Admin", "League", "Club", "RefereeManager", "Staff"] as const;

function initials(name: string) {
  return name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();
}

function StatusPill({ status }: { status: AdminUser["status"] }) {
  const map: Record<AdminUser["status"], string> = {
    Active:   "staff-status--approved",
    Invited:  "staff-status--pending",
    Inactive: "staff-status--rejected",
  };
  return <span className={`staff-status ${map[status]}`}>{status}</span>;
}

export default function UsersPage() {
  const { workspace: w, loading, error, reload } = useAdminWorkspace();
  const [name, setName]         = useState("");
  const [email, setEmail]       = useState("");
  const [role, setRole]         = useState<string>("Club");
  const [clubId, setClubId]     = useState("");
  const [clubs, setClubs]       = useState<ClubProfile[]>([]);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [inviting, setInviting] = useState(false);
  const nameRef = React.useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (role === "Club" && clubs.length === 0) {
      ClubsApi.list().then((list) => {
        setClubs(list);
        setClubId((prev) => prev || list[0]?.id || "");
      });
    }
  }, [role, clubs.length]);

  const handleToggle = async (id: string, nowActive: boolean) => {
    await UsersApi.setActive(id, !nowActive);
    await reload();
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;
    setInviting(true);
    setInviteError(null);
    try {
      await UsersApi.create({
        email,
        displayName: name,
        role,
        clubId: role === "Club" ? clubId : null,
      });
      setName(""); setEmail(""); setRole("Club"); setClubId("");
      await reload();
    } catch (err) {
      setInviteError(err instanceof ApiError ? err.message : "Could not invite this user.");
    } finally {
      setInviting(false);
    }
  };

  if (loading || error) {
    return (
      <StaffShell requiredRoles={["Admin"]} pageTitle="Users and roles" eyebrow="FFMS federation admin" roleLabel="Federation admin" navigation={<AdminNavigation />}>
        <div className="staff-empty"><strong>{error ?? "Loading users…"}</strong></div>
      </StaffShell>
    );
  }

  const users = w.users;
  const active   = users.filter((u) => u.status === "Active").length;
  const invited  = users.filter((u) => u.status === "Invited").length;
  const inactive = users.filter((u) => u.status === "Inactive").length;

  return (
    <StaffShell
      requiredRoles={["Admin"]}
      pageTitle="Users and roles"
      eyebrow="FFMS federation admin"
      roleLabel="Federation admin"
      navigation={<AdminNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>Users &amp; roles</h2>
          <p>Control who can administer the federation, league, clubs and referee assignments.</p>
        </div>
        <button
          type="button"
          className="btn-ffms btn-ffms-green"
          onClick={() => { nameRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }); nameRef.current?.focus({ preventScroll: true }); }}
        >
          <IconUserPlus size={16} /> Invite user
        </button>
      </div>

      {/* Stats */}
      <div className="row g-3 mb-4">
        {([
          { label: "Active",   value: active,        cls: "text-success" },
          { label: "Invited",  value: invited,       cls: "text-warning" },
          { label: "Inactive", value: inactive,      cls: "text-danger"  },
          { label: "Total",    value: users.length,  cls: ""             },
        ]).map(({ label, value, cls }) => (
          <div key={label} className="col-6 col-xl-3">
            <div className="staff-card staff-stat">
              <p className="staff-stat__label">{label}</p>
              <p className={`staff-stat__value ${cls}`}>{value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4 align-items-start">
        {/* Users table */}
        <div className="col-xl-8">
          <section className="staff-card">
            <div className="staff-card__header">
              <h3>All users</h3>
            </div>
            <div className="staff-table-wrap">
              <table className="table staff-table">
                <thead>
                  <tr>
                    <th scope="col">User</th>
                    <th scope="col">Role</th>
                    <th scope="col">Club</th>
                    <th scope="col">Status</th>
                    <th scope="col"></th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <th scope="row">
                        <span className="club-cell">
                          <span
                            className="person-avatar"
                            aria-hidden="true"
                          >
                            {initials(u.name)}
                          </span>
                          <span>
                            <span style={{ display: "block", fontWeight: 600 }}>{u.name}</span>
                            <span style={{ display: "block", fontSize: "var(--ffms-text-xs)", color: "var(--ffms-muted)", fontWeight: 400 }}>{u.email}</span>
                          </span>
                        </span>
                      </th>
                      <td>{ROLE_META[u.role]?.label ?? u.role}</td>
                      <td>{u.club ?? <span className="text-muted">—</span>}</td>
                      <td><StatusPill status={u.status} /></td>
                      <td>
                        <button
                          type="button"
                          className={`btn-ffms ${u.status !== "Inactive" ? "btn-ffms-danger" : "btn-ffms-outline"}`}
                          style={{ minHeight: 34, fontSize: ".8rem", padding: "0 .85rem" }}
                          onClick={() => handleToggle(u.id, u.status !== "Inactive")}
                        >
                          {u.status !== "Inactive" ? "Deactivate" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Invite form */}
        <div className="col-xl-4">
          <section className="staff-card" style={{ position: "sticky", top: "calc(var(--staff-topbar-height, 64px) + var(--ffms-space-2))" }}>
            <div className="staff-card__header">
              <h3>Invite a new user</h3>
            </div>
            <div className="staff-card__body">
              <p className="text-muted small mb-3">They will receive an email with a verification code and a temporary password.</p>
              {inviteError && <div className="alert alert-danger py-2 small">{inviteError}</div>}
              <form onSubmit={handleInvite}>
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
                    {ROLES.map((r) => <option key={r} value={r}>{ROLE_META[r].label}</option>)}
                  </select>
                </div>
                {role === "Club" && (
                  <div className="form-field">
                    <label htmlFor="inv-club">Assigned club</label>
                    <select id="inv-club" value={clubId} onChange={(e) => setClubId(e.target.value)} required>
                      {clubs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                )}
                <button type="submit" className="btn-ffms btn-ffms-green auth-submit" disabled={inviting}>
                  {inviting ? "Sending…" : "Send invitation"}
                </button>
              </form>
            </div>
          </section>
        </div>
      </div>
    </StaffShell>
  );
}
