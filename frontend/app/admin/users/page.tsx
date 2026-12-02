"use client";

import React, { useState } from "react";
import { StaffShell } from "@/components/staff/StaffShell";
import { AdminNavigation } from "@/components/staff/AdminNavigation";
import { demoAdminWorkspace } from "@/lib/services/adminWorkspaceService";
import { AdminUser } from "@/types";

export default function UsersPage() {
  const [users, setUsers] = useState<AdminUser[]>(demoAdminWorkspace.users);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Club manager");
  const [club, setClub] = useState("");

  const handleToggleStatus = (id: string) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id
          ? { ...u, status: u.status === "Active" ? "Inactive" : "Active" }
          : u
      )
    );
  };

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;
    const newUser: AdminUser = {
      id: `u-${Date.now()}`,
      name,
      email,
      role,
      club: role === "Club manager" ? club : null,
      status: "Invited",
    };
    setUsers((prev) => [...prev, newUser]);
    setInviteModalOpen(false);
    setName("");
    setEmail("");
    setClub("");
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
      <div className="staff-page-header">
        <div>
          <h2>Users and roles</h2>
          <p>Control who has access to administer the federation, league, clubs and referee assignments.</p>
        </div>
        <button
          className="btn-ffms btn-ffms-green"
          type="button"
          onClick={() => setInviteModalOpen(true)}
        >
          Invite user
        </button>
      </div>

      <section className="staff-card">
        <div className="staff-table-wrap">
          <table className="table staff-table">
            <thead>
              <tr>
                <th scope="col">User</th>
                <th scope="col">Email</th>
                <th scope="col">Role</th>
                <th scope="col">Club</th>
                <th scope="col">Status</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <th scope="row">
                    <strong>{u.name}</strong>
                  </th>
                  <td>{u.email}</td>
                  <td>
                    <span className="badge bg-light text-dark border">{u.role}</span>
                  </td>
                  <td>{u.club ?? "—"}</td>
                  <td>
                    <span
                      className={`staff-status ${
                        u.status === "Active"
                          ? "staff-status--approved"
                          : u.status === "Invited"
                          ? "staff-status--pending"
                          : "staff-status--rejected"
                      }`}
                    >
                      {u.status}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() => handleToggleStatus(u.id)}
                    >
                      {u.status === "Active" ? "Deactivate" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Invite Modal */}
      {inviteModalOpen && (
        <div
          className="modal fade show d-block"
          tabIndex={-1}
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <form onSubmit={handleAddUser}>
                <div className="modal-header">
                  <h2 className="modal-title fs-5">Invite a new user</h2>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setInviteModalOpen(false)}
                  />
                </div>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label" htmlFor="user-name">
                      Full name
                    </label>
                    <input
                      className="form-control"
                      id="user-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label" htmlFor="user-email">
                      Email address
                    </label>
                    <input
                      className="form-control"
                      id="user-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label" htmlFor="user-role">
                      Role
                    </label>
                    <select
                      className="form-select"
                      id="user-role"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                    >
                      <option value="Federation admin">Federation admin</option>
                      <option value="League manager">League manager</option>
                      <option value="Club manager">Club manager</option>
                      <option value="Referee">Referee</option>
                    </select>
                  </div>
                  {role === "Club manager" && (
                    <div className="mb-3">
                      <label className="form-label" htmlFor="user-club">
                        Assigned club
                      </label>
                      <input
                        className="form-control"
                        id="user-club"
                        type="text"
                        placeholder="e.g. Rayon Sports"
                        value={club}
                        onChange={(e) => setClub(e.target.value)}
                        required
                      />
                    </div>
                  )}
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setInviteModalOpen(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Send invitation
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </StaffShell>
  );
}
