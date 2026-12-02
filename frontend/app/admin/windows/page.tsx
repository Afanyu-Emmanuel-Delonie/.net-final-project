"use client";

import React, { useState } from "react";
import { StaffShell } from "@/components/staff/StaffShell";
import { AdminNavigation } from "@/components/staff/AdminNavigation";
import { demoAdminWorkspace } from "@/lib/services/adminWorkspaceService";
import { RegistrationWindow } from "@/types";

export default function WindowsPage() {
  const [windows, setWindows] = useState<RegistrationWindow[]>(demoAdminWorkspace.windows);
  const [newCategory, setNewCategory] = useState("");
  const [newOpens, setNewOpens] = useState("");
  const [newCloses, setNewCloses] = useState("");

  const toggleStatus = (id: string) => {
    setWindows((prev) =>
      prev.map((w) =>
        w.id === id ? { ...w, status: w.status === "Open" ? "Closed" : "Open" } : w
      )
    );
  };

  const handleAddWindow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategory || !newOpens || !newCloses) return;
    const newWin: RegistrationWindow = {
      id: `w-${Date.now()}`,
      category: newCategory,
      opens: newOpens,
      closes: newCloses,
      status: "Open",
    };
    setWindows((prev) => [...prev, newWin]);
    setNewCategory("");
    setNewOpens("");
    setNewCloses("");
  };

  return (
    <StaffShell
      pageTitle="Registration windows"
      eyebrow="FFMS federation admin"
      roleLabel="Federation admin"
      userName="Jean Claude Niyonzima"
      userRole="Federation admin"
      userInitials="JN"
      navigation={<AdminNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>Registration windows</h2>
          <p>Control when clubs may register new players and submit transfers.</p>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          <section className="staff-card">
            <div className="staff-table-wrap">
              <table className="table staff-table">
                <thead>
                  <tr>
                    <th scope="col">Category</th>
                    <th scope="col">Opens</th>
                    <th scope="col">Closes</th>
                    <th scope="col">Status</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {windows.map((win) => (
                    <tr key={win.id}>
                      <th scope="row">
                        <strong>{win.category}</strong>
                      </th>
                      <td>{win.opens}</td>
                      <td>{win.closes}</td>
                      <td>
                        <span
                          className={`staff-status ${
                            win.status === "Open" ? "staff-status--approved" : "staff-status--completed"
                          }`}
                        >
                          {win.status}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => toggleStatus(win.id)}
                        >
                          {win.status === "Open" ? "Close window" : "Re-open window"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <div className="col-lg-4">
          <section className="staff-card">
            <div className="staff-card__header">
              <h3>Create new window</h3>
            </div>
            <div className="staff-card__body">
              <form onSubmit={handleAddWindow}>
                <div className="form-field mb-3">
                  <label htmlFor="category">Category</label>
                  <input
                    id="category"
                    type="text"
                    className="form-control"
                    placeholder="e.g. Mid-season transfer window"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    required
                  />
                </div>
                <div className="form-field mb-3">
                  <label htmlFor="opens">Opens on</label>
                  <input
                    id="opens"
                    type="text"
                    className="form-control"
                    placeholder="e.g. 1 Jan 2027"
                    value={newOpens}
                    onChange={(e) => setNewOpens(e.target.value)}
                    required
                  />
                </div>
                <div className="form-field mb-3">
                  <label htmlFor="closes">Closes on</label>
                  <input
                    id="closes"
                    type="text"
                    className="form-control"
                    placeholder="e.g. 31 Jan 2027"
                    value={newCloses}
                    onChange={(e) => setNewCloses(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn-ffms btn-ffms-green w-100">
                  Save window
                </button>
              </form>
            </div>
          </section>
        </div>
      </div>
    </StaffShell>
  );
}
