"use client";

import React, { useState } from "react";
import { StaffShell } from "@/components/staff/StaffShell";
import { LeagueNavigation } from "@/components/staff/LeagueNavigation";
import { useLeagueWorkspace } from "@/lib/hooks/useLeagueWorkspace";
import { Crest } from "@/components/Crest";
import { ClubBrand } from "@/lib/brand";
import { SeasonsApi } from "@/lib/api/seasons";
import { ApiError } from "@/lib/api/client";

export default function SeasonSetupPage() {
  const { workspace: w, loading, error, reload } = useLeagueWorkspace();
  const licensedCount = w.seasonClubs.filter((c) => c.licensed).length;

  const [showNewSeason, setShowNewSeason] = useState(false);
  const [name, setName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [makeActive, setMakeActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleCreateSeason = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !startDate || !endDate) return;
    setSaving(true);
    setFormError(null);
    try {
      await SeasonsApi.create({ name: name.trim(), startDate, endDate, isActive: makeActive });
      setShowNewSeason(false);
      setName(""); setStartDate(""); setEndDate(""); setMakeActive(true);
      await reload();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Could not create the season.");
    } finally {
      setSaving(false);
    }
  };

  if (loading || error) {
    return (
      <StaffShell requiredRoles={["League"]} pageTitle="Season setup" eyebrow="FFMS league manager" roleLabel="League manager" navigation={<LeagueNavigation />}>
        <div className="staff-empty"><strong>{error ?? "Loading season setup…"}</strong></div>
      </StaffShell>
    );
  }

  return (
    <StaffShell
      requiredRoles={["League"]}
      pageTitle="Season setup"
      eyebrow="FFMS league manager"
      roleLabel="League manager"
      navigation={<LeagueNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>Season setup &amp; validation</h2>
          <p>
            Rwanda Premier League {w.seasonName} · {licensedCount} of {w.seasonClubs.length} clubs eligible.
          </p>
        </div>
        <button type="button" className="btn-ffms btn-ffms-green" onClick={() => setShowNewSeason(true)}>
          + New season
        </button>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-md-4">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Eligible clubs</p>
            <p className="staff-stat__value text-success">{licensedCount}</p>
            <span className="staff-help">Fully licensed by FERWAFA</span>
          </div>
        </div>
        <div className="col-md-4">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Pending / Ineligible</p>
            <p className="staff-stat__value text-danger">{w.seasonClubs.length - licensedCount}</p>
            <span className="staff-help">Action required before kickoff</span>
          </div>
        </div>
        <div className="col-md-4">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Total matchdays</p>
            <p className="staff-stat__value">{w.totalMatchdays}</p>
            <span className="staff-help">Round 1 &amp; Round 2</span>
          </div>
        </div>
      </div>

      <section className="staff-card">
        <div className="staff-card__header">
          <h3>Participating club license status</h3>
        </div>
        <div className="staff-table-wrap">
          <table className="table staff-table">
            <thead>
              <tr>
                <th scope="col">Club</th>
                <th scope="col">Eligibility</th>
                <th scope="col">Notes / Reason</th>
              </tr>
            </thead>
            <tbody>
              {w.seasonClubs.map((club) => (
                <tr key={club.code}>
                  <th scope="row">
                    <span className="club-cell">
                      <Crest code={club.code} />
                      {ClubBrand.nameFor(club.code)}
                    </span>
                  </th>
                  <td>
                    <span
                      className={`staff-status ${
                        club.licensed ? "staff-status--approved" : "staff-status--rejected"
                      }`}
                    >
                      {club.licensed ? "Eligible" : "Ineligible"}
                    </span>
                  </td>
                  <td>
                    {club.reason ? (
                      <span className="text-danger small">{club.reason}</span>
                    ) : (
                      <span className="text-muted small">License valid for {w.seasonName}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {showNewSeason && (
        <div
          style={{ position: "fixed", inset: 0, zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(15,23,42,.55)", padding: "1rem" }}
          onClick={() => !saving && setShowNewSeason(false)}
        >
          <form
            style={{ width: "100%", maxWidth: 420, borderRadius: "var(--ffms-radius)", background: "var(--ffms-white)", boxShadow: "0 24px 48px rgba(15,23,42,.2)", padding: "1.5rem" }}
            role="dialog" aria-modal="true" aria-labelledby="new-season-title"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCreateSeason}
          >
            <h3 id="new-season-title" style={{ margin: "0 0 .75rem", fontSize: "1rem", fontWeight: 700 }}>
              Create a new season
            </h3>
            {formError && <div className="alert alert-danger py-2 small">{formError}</div>}
            <div className="form-field">
              <label htmlFor="season-name">Name</label>
              <input
                id="season-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. 2027/2028"
                required
                autoFocus
              />
            </div>
            <div className="form-field">
              <label htmlFor="season-start">Start date</label>
              <input id="season-start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
            </div>
            <div className="form-field">
              <label htmlFor="season-end">End date</label>
              <input id="season-end" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
            </div>
            <div className="form-field" style={{ display: "flex", alignItems: "center", gap: ".5rem" }}>
              <input id="season-active" type="checkbox" checked={makeActive} onChange={(e) => setMakeActive(e.target.checked)} style={{ width: "auto" }} />
              <label htmlFor="season-active" style={{ margin: 0 }}>Make this the active season</label>
            </div>
            {makeActive && (
              <p className="text-muted small" style={{ margin: ".25rem 0 0" }}>
                This will deactivate the current active season ({w.seasonName}).
              </p>
            )}
            <div style={{ display: "flex", gap: ".75rem", justifyContent: "flex-end", marginTop: "1.25rem" }}>
              <button type="button" className="btn-ffms btn-ffms-outline" onClick={() => setShowNewSeason(false)} disabled={saving}>Cancel</button>
              <button type="submit" className="btn-ffms btn-ffms-green" disabled={saving}>
                {saving ? "Creating…" : "Create season"}
              </button>
            </div>
          </form>
        </div>
      )}
    </StaffShell>
  );
}
