"use client";

import React, { useEffect, useState } from "react";
import { StaffShell } from "@/components/staff/StaffShell";
import { StaffNavigation } from "@/components/staff/StaffNavigation";
import { Crest } from "@/components/Crest";
import { ClubsApi, ClubProfile } from "@/lib/api/clubs";
import { ApiError } from "@/lib/api/client";

export default function StaffClubsPage() {
  const [clubs, setClubs] = useState<ClubProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    ClubsApi.list()
      .then(setClubs)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Could not load clubs."))
      .finally(() => setLoading(false));
  }, []);

  const filtered = clubs.filter((c) => {
    const q = search.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      (c.city ?? "").toLowerCase().includes(q) ||
      (c.stadium ?? "").toLowerCase().includes(q)
    );
  });

  if (loading || error) {
    return (
      <StaffShell requiredRoles={["Staff"]} pageTitle="Clubs" eyebrow="FFMS operations staff" roleLabel="Operations staff" navigation={<StaffNavigation />}>
        <div className="staff-empty"><strong>{error ?? "Loading clubs…"}</strong></div>
      </StaffShell>
    );
  }

  return (
    <StaffShell
      requiredRoles={["Staff"]}
      pageTitle="Clubs"
      eyebrow="FFMS operations staff"
      roleLabel="Operations staff"
      navigation={<StaffNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>Clubs</h2>
          <p>Directory of every club registered in the league.</p>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Total clubs</p>
            <p className="staff-stat__value" style={{ color: "var(--ffms-green)" }}>{clubs.length}</p>
          </div>
        </div>
      </div>

      <section className="staff-card" aria-labelledby="clubs-table-title">
        <div className="staff-card__header">
          <h3 id="clubs-table-title">
            Registered clubs <span className="staff-help">({filtered.length})</span>
          </h3>
          <div className="staff-filter-bar__search" style={{ maxWidth: 220 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
            </svg>
            <input
              type="search"
              placeholder="Search clubs…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search clubs"
            />
          </div>
        </div>

        <div className="staff-table-wrap">
          <table className="table staff-table">
            <thead>
              <tr>
                <th scope="col">Club</th>
                <th scope="col">City</th>
                <th scope="col">Stadium</th>
                <th scope="col">Founded</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="staff-empty">
                    <strong>No clubs found</strong>
                    Try adjusting your search.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr key={c.id}>
                    <th scope="row">
                      <span className="staff-table__club">
                        <Crest code={c.code} />
                        <span className="staff-table__name">
                          <span className="staff-table__name-primary">{c.name}</span>
                          <small style={{ color: "var(--ffms-muted)", fontSize: ".72rem" }}>{c.code}</small>
                        </span>
                      </span>
                    </th>
                    <td>{c.city ?? "—"}</td>
                    <td>{c.stadium ?? "—"}</td>
                    <td>{c.founded ?? "—"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="staff-pagination">
          <span className="staff-pagination__info">
            Showing {filtered.length} of {clubs.length} clubs
          </span>
        </div>
      </section>
    </StaffShell>
  );
}
