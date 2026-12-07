"use client";

import React, { useEffect, useState } from "react";
import { StaffShell } from "@/components/staff/StaffShell";
import { AdminNavigation } from "@/components/staff/AdminNavigation";
import { useAdminWorkspace } from "@/lib/hooks/useAdminWorkspace";
import { UsersApi } from "@/lib/api/users";
import { ClubsApi, ClubProfile } from "@/lib/api/clubs";
import { AccessRequestsApi, AccessRequestResponse } from "@/lib/api/accessRequests";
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
  const [showInvite, setShowInvite] = useState(false);
  const [name, setName]             = useState("");
  const [email, setEmail]           = useState("");
  const [role, setRole]             = useState<string>("Club");
  const [clubId, setClubId]         = useState("");
  const [clubs, setClubs]           = useState<ClubProfile[]>([]);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [inviting, setInviting]     = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);
  const [deleting, setDeleting]     = useState(false);

  const [accessRequests, setAccessRequests] = useState<AccessRequestResponse[]>([]);
  const [requestsError, setRequestsError] = useState<string | null>(null);
  const [decidingId, setDecidingId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<AccessRequestResponse | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const loadAccessRequests = async () => {
    try {
      setAccessRequests(await AccessRequestsApi.list());
    } catch (err) {
      setRequestsError(err instanceof ApiError ? err.message : "Could not load access requests.");
    }
  };

  useEffect(() => {
    loadAccessRequests();
  }, []);

  const handleApproveRequest = async (id: string) => {
    setDecidingId(id);
    setRequestsError(null);
    try {
      await AccessRequestsApi.decide(id, "Approved");
      await Promise.all([loadAccessRequests(), reload()]);
    } catch (err) {
      setRequestsError(err instanceof ApiError ? err.message : "Could not approve this request.");
    } finally {
      setDecidingId(null);
    }
  };

  const confirmRejectRequest = async () => {
    if (!rejectTarget || !rejectReason.trim()) return;
    setDecidingId(rejectTarget.id);
    setRequestsError(null);
    try {
      await AccessRequestsApi.decide(rejectTarget.id, "Rejected", rejectReason.trim());
      await loadAccessRequests();
      setRejectTarget(null);
      setRejectReason("");
    } catch (err) {
      setRequestsError(err instanceof ApiError ? err.message : "Could not reject this request.");
    } finally {
      setDecidingId(null);
    }
  };

  const pendingRequests = accessRequests.filter((r) => r.status === "Pending");

  useEffect(() => {
    if (loading || error) return;
    if (role === "Club" && clubs.length === 0) {
      ClubsApi.list().then((list) => {
        setClubs(list);
        setClubId((prev) => prev || list[0]?.id || "");
      });
    }
  }, [role, clubs.length, loading, error]);

  const handleToggle = async (id: string, nowActive: boolean) => {
    await UsersApi.setActive(id, !nowActive);
    await reload();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await UsersApi.delete(deleteTarget.id);
      setDeleteTarget(null);
      await reload();
    } finally {
      setDeleting(false);
    }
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
      setShowInvite(false);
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
        <button type="button" className="btn-ffms btn-ffms-green" onClick={() => setShowInvite(true)}>
          <IconUserPlus size={16} /> Invite user
        </button>
      </div>

      {/* Stats */}
      <div className="row g-3 mb-4">
        {([
          { label: "Active",   value: active,       cls: "text-success" },
          { label: "Invited",  value: invited,      cls: "text-warning" },
          { label: "Inactive", value: inactive,     cls: "text-danger"  },
          { label: "Total",    value: users.length, cls: ""             },
        ]).map(({ label, value, cls }) => (
          <div key={label} className="col-6 col-xl-3">
            <div className="staff-card staff-stat">
              <p className="staff-stat__label">{label}</p>
              <p className={`staff-stat__value ${cls}`}>{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Pending access requests */}
      <section className="staff-card mb-4">
        <div className="staff-card__header">
          <h3>Access requests</h3>
          <span className="staff-help">{pendingRequests.length} pending</span>
        </div>
        {requestsError && <div className="alert alert-danger py-2 small m-3 mb-0">{requestsError}</div>}
        <div className="staff-table-wrap">
          <table className="table staff-table">
            <thead>
              <tr>
                <th scope="col">Requester</th>
                <th scope="col">Requested role</th>
                <th scope="col">Submitted</th>
                <th scope="col"></th>
              </tr>
            </thead>
            <tbody>
              {pendingRequests.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-4 text-muted">
                    No pending access requests.
                  </td>
                </tr>
              ) : (
                pendingRequests.map((r) => (
                  <tr key={r.id}>
                    <th scope="row">
                      <span className="club-cell">
                        <span className="person-avatar" aria-hidden="true">{initials(r.fullName)}</span>
                        <span>
                          <span style={{ display: "block", fontWeight: 600 }}>{r.fullName}</span>
                          <span style={{ display: "block", fontSize: "var(--ffms-text-xs)", color: "var(--ffms-muted)", fontWeight: 400 }}>{r.email}</span>
                        </span>
                      </span>
                    </th>
                    <td>
                      {ROLE_META[r.requestedRole]?.label ?? r.requestedRole}
                      {r.clubName ? ` · ${r.clubName}` : ""}
                      {r.message && (
                        <div className="text-muted small" title={r.message}>
                          {r.message}
                        </div>
                      )}
                    </td>
                    <td>{new Date(r.submittedAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</td>
                    <td>
                      <div style={{ display: "flex", gap: ".5rem" }}>
                        <button
                          type="button"
                          className="btn-ffms btn-ffms-green"
                          style={{ minHeight: 34, fontSize: ".8rem", padding: "0 .85rem" }}
                          disabled={decidingId === r.id}
                          onClick={() => handleApproveRequest(r.id)}
                        >
                          {decidingId === r.id ? "Approving…" : "Approve"}
                        </button>
                        <button
                          type="button"
                          className="btn-ffms btn-ffms-outline"
                          style={{ minHeight: 34, fontSize: ".8rem", padding: "0 .85rem" }}
                          disabled={decidingId === r.id}
                          onClick={() => {
                            setRejectTarget(r);
                            setRejectReason("");
                          }}
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Full-width users table */}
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
                      <span className="person-avatar" aria-hidden="true">{initials(u.name)}</span>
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
                    <div className="inline-flex items-center" style={{ display: "flex", gap: ".5rem" }}>
                      <button
                        type="button"
                        className={`btn-ffms ${u.status !== "Inactive" ? "btn-ffms-danger" : "btn-ffms-outline"}`}
                        style={{ minHeight: 34, fontSize: ".8rem", padding: "0 .85rem" }}
                        onClick={() => handleToggle(u.id, u.status !== "Inactive")}
                      >
                        {u.status !== "Inactive" ? "Deactivate" : "Activate"}
                      </button>
                      {u.status === "Inactive" && (
                        <button
                          type="button"
                          className="btn-ffms btn-ffms-danger"
                          style={{ minHeight: 34, fontSize: ".8rem", padding: "0 .85rem" }}
                          onClick={() => setDeleteTarget(u)}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Reject access-request modal */}
      {rejectTarget && (
        <div className="staff-modal-backdrop" onClick={() => setRejectTarget(null)}>
          <div
            className="staff-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reject-request-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="reject-request-title">Reject {rejectTarget.fullName}&apos;s request</h3>
            <p className="text-muted small">Enter a reason for this rejection. It will be emailed to the requester.</p>
            <textarea
              className="form-control"
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. Could not verify your affiliation with this club"
              autoFocus
            />
            <div className="staff-modal__actions">
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setRejectTarget(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-sm btn-danger"
                disabled={!rejectReason.trim() || decidingId === rejectTarget.id}
                onClick={confirmRejectRequest}
              >
                Reject
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Invite modal */}
      {showInvite && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          style={{ position: "fixed", inset: 0, zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(15,23,42,.55)", padding: "1rem" }}
          onClick={() => setShowInvite(false)}
        >
          <div
            style={{ width: "100%", maxWidth: 440, borderRadius: "var(--ffms-radius)", background: "var(--ffms-white)", boxShadow: "0 24px 48px rgba(15,23,42,.2)" }}
            role="dialog" aria-modal="true" aria-labelledby="invite-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="staff-card__header" style={{ borderRadius: "var(--ffms-radius) var(--ffms-radius) 0 0" }}>
              <h3 id="invite-modal-title">Invite a new user</h3>
              <button type="button" className="btn-link" onClick={() => setShowInvite(false)} aria-label="Close">✕</button>
            </div>
            <div style={{ padding: "1.25rem" }}>
              <p className="text-muted small mb-3">They will receive an email with a verification code and a temporary password.</p>
              {inviteError && <div className="alert alert-danger py-2 small">{inviteError}</div>}
              <form onSubmit={handleInvite}>
                <div className="form-field">
                  <label htmlFor="inv-name">Full name</label>
                  <input id="inv-name" type="text" placeholder="e.g. Alice Uwase" value={name} onChange={(e) => setName(e.target.value)} required autoFocus />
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
                <div style={{ display: "flex", gap: ".75rem", marginTop: "var(--ffms-space-3)" }}>
                  <button type="button" className="btn-ffms btn-ffms-outline" style={{ flex: 1 }} onClick={() => setShowInvite(false)}>Cancel</button>
                  <button type="submit" className="btn-ffms btn-ffms-green" style={{ flex: 1 }} disabled={inviting}>
                    {inviting ? "Sending…" : "Send invitation"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {deleteTarget && (
        <div
          style={{ position: "fixed", inset: 0, zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(15,23,42,.55)", padding: "1rem" }}
          onClick={() => setDeleteTarget(null)}
        >
          <div
            style={{ width: "100%", maxWidth: 400, borderRadius: "var(--ffms-radius)", background: "var(--ffms-white)", boxShadow: "0 24px 48px rgba(15,23,42,.2)", padding: "1.5rem" }}
            role="dialog" aria-modal="true" aria-labelledby="delete-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="delete-modal-title" style={{ margin: "0 0 .4rem", fontSize: "1rem", fontWeight: 700 }}>Delete {deleteTarget.name}?</h3>
            <p className="text-muted small" style={{ margin: "0 0 1.25rem" }}>This is permanent and cannot be undone. The user will lose all access immediately.</p>
            <div style={{ display: "flex", gap: ".75rem", justifyContent: "flex-end" }}>
              <button type="button" className="btn-ffms btn-ffms-outline" onClick={() => setDeleteTarget(null)}>Cancel</button>
              <button type="button" className="btn-ffms btn-ffms-danger" onClick={handleDelete} disabled={deleting}>
                {deleting ? "Deleting…" : "Delete user"}
              </button>
            </div>
          </div>
        </div>
      )}
    </StaffShell>
  );
}
