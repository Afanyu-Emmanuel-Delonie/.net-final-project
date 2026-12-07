"use client";

import React, { useEffect, useState } from "react";
import { StaffShell } from "@/components/staff/StaffShell";
import { AdminNavigation } from "@/components/staff/AdminNavigation";
import { WindowsApi } from "@/lib/api/windows";
import { ApiError } from "@/lib/api/client";
import { RegistrationWindow } from "@/types";

function StatusPill({ status }: { status: string }) {
  const isOpen = status === "Open";
  return (
    <span className={`staff-status ${isOpen ? "staff-status--approved" : "staff-status--neutral"}`}>
      {status}
    </span>
  );
}

function parseIso(val: string): Date | null {
  const d = new Date(val);
  return isNaN(d.getTime()) ? null : d;
}

function windowProgress(win: RegistrationWindow): number | null {
  const opens = parseIso(win.opens);
  const closes = parseIso(win.closes);
  if (!opens || !closes) return null;
  const total = closes.getTime() - opens.getTime();
  if (total <= 0) return null;
  const elapsed = Date.now() - opens.getTime();
  return Math.min(100, Math.max(0, (elapsed / total) * 100));
}

function fmt(val: string): string {
  const d = parseIso(val);
  if (!d) return val;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default function WindowsPage() {
  const [windows, setWindows] = useState<RegistrationWindow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newCategory, setNewCategory] = useState("");
  const [newOpens, setNewOpens] = useState("");
  const [newCloses, setNewCloses] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        setWindows(await WindowsApi.list());
      } catch (err) {
        setError(err instanceof ApiError ? err.message : "Could not load registration windows.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleAddWindow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategory || !newOpens || !newCloses) return;
    setSaving(true);
    setSaveError(null);
    try {
      const created = await WindowsApi.create({
        name: newCategory,
        opensAt: new Date(newOpens).toISOString(),
        closesAt: new Date(newCloses).toISOString(),
      });
      setWindows((prev) => [created, ...prev]);
      setNewCategory("");
      setNewOpens("");
      setNewCloses("");
    } catch (err) {
      setSaveError(err instanceof ApiError ? err.message : "Could not create the window.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <StaffShell
      requiredRoles={["Admin"]}
      pageTitle="Registration windows"
      eyebrow="FFMS federation admin"
      roleLabel="Federation admin"
      navigation={<AdminNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>Registration windows</h2>
          <p>Control when clubs may register new players and submit transfers.</p>
        </div>
      </div>

      <div className="row g-4 align-items-start">
        {/* Windows table */}
        <div className="col-lg-8">
          <section className="staff-card">
            <div className="staff-card__header">
              <h3>Active &amp; upcoming windows</h3>
            </div>
            <div className="staff-table-wrap">
              <table className="table staff-table">
                <thead>
                  <tr>
                    <th scope="col">Name</th>
                    <th scope="col">Opens</th>
                    <th scope="col">Closes</th>
                    <th scope="col">Status</th>
                    <th scope="col">Progress</th>
                  </tr>
                </thead>
                <tbody>
                  {loading && (
                    <tr>
                      <td colSpan={5} className="text-center text-muted py-4">Loading windows…</td>
                    </tr>
                  )}
                  {!loading && error && (
                    <tr>
                      <td colSpan={5} className="text-center text-danger py-4">{error}</td>
                    </tr>
                  )}
                  {!loading && !error && windows.length === 0 && (
                    <tr>
                      <td colSpan={5} className="text-center text-muted py-4">No registration windows yet.</td>
                    </tr>
                  )}
                  {!loading && !error && windows.map((win) => {
                    const progress = win.status === "Open" ? windowProgress(win) : null;
                    return (
                      <tr key={win.id}>
                        <th scope="row">{win.category}</th>
                        <td>{fmt(win.opens)}</td>
                        <td>{fmt(win.closes)}</td>
                        <td><StatusPill status={win.status} /></td>
                        <td style={{ minWidth: "8rem" }}>
                          {progress !== null ? (
                            <div style={{ display: "flex", alignItems: "center", gap: ".5rem" }}>
                              <div style={{ flex: 1, height: "6px", borderRadius: "999px", background: "var(--ffms-line)", overflow: "hidden" }}>
                                <div style={{ height: "100%", width: `${progress}%`, borderRadius: "999px", background: "var(--ffms-green)" }} />
                              </div>
                              <span className="text-muted small">{Math.round(progress)}%</span>
                            </div>
                          ) : (
                            <span className="text-muted small">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Create form */}
        <div className="col-lg-4">
          <section className="staff-card">
            <div className="staff-card__header">
              <h3>Create window</h3>
            </div>
            <form onSubmit={handleAddWindow} style={{ padding: "1rem" }}>
              <div className="form-field">
                <label htmlFor="win-category">Name</label>
                <input
                  id="win-category"
                  type="text"
                  placeholder="e.g. Mid-season transfer window"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  required
                />
              </div>
              <div className="form-field">
                <label htmlFor="win-opens">Opens on</label>
                <input
                  id="win-opens"
                  type="date"
                  value={newOpens}
                  onChange={(e) => setNewOpens(e.target.value)}
                  required
                />
              </div>
              <div className="form-field">
                <label htmlFor="win-closes">Closes on</label>
                <input
                  id="win-closes"
                  type="date"
                  value={newCloses}
                  onChange={(e) => setNewCloses(e.target.value)}
                  required
                />
              </div>
              {saveError && <p className="text-danger small mb-2">{saveError}</p>}
              <button type="submit" className="btn-ffms btn-ffms-green auth-submit" disabled={saving}>
                {saving ? "Saving…" : "Save window"}
              </button>
            </form>
          </section>
        </div>
      </div>
    </StaffShell>
  );
}
