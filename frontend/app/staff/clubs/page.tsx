"use client";

import React, { useState } from "react";
import { StaffShell } from "@/components/staff/StaffShell";
import { StaffNavigation } from "@/components/staff/StaffNavigation";
import { Crest } from "@/components/Crest";

interface ClubItem {
  code: string;
  name: string;
  city: string;
  stadium: string;
  capacity: number;
  founded: number;
  status: "Licensed" | "Pending" | "Rejected";
  contact: string;
}

const initialClubs: ClubItem[] = [
  { code: "APR", name: "APR FC",         city: "Kigali",  stadium: "Amahoro Stadium",      capacity: 25000, founded: 1967, status: "Licensed", contact: "admin@aprfc.rw" },
  { code: "RAY", name: "Rayon Sports",   city: "Kigali",  stadium: "Kigali Pelé Stadium",  capacity: 10000, founded: 1968, status: "Licensed", contact: "info@rayonsports.rw" },
  { code: "POL", name: "Police FC",      city: "Kigali",  stadium: "Kigali Pelé Stadium",  capacity: 10000, founded: 2002, status: "Pending",  contact: "police.fc@rw.gov" },
  { code: "MUK", name: "Mukura VS",      city: "Huye",    stadium: "Huye Stadium",         capacity: 8000,  founded: 1950, status: "Licensed", contact: "mukura@ferwafa.rw" },
  { code: "MAR", name: "Marines FC",     city: "Rubavu",  stadium: "Umuganda Stadium",     capacity: 6000,  founded: 1975, status: "Licensed", contact: "marines@ferwafa.rw" },
  { code: "KIY", name: "Kiyovu SC",      city: "Kigali",  stadium: "Mumena Stadium",       capacity: 5000,  founded: 1964, status: "Licensed", contact: "kiyovu@ferwafa.rw" },
  { code: "ETI", name: "Etincelles FC",  city: "Rubavu",  stadium: "Umuganda Stadium",     capacity: 6000,  founded: 1978, status: "Pending",  contact: "etincelles@ferwafa.rw" },
  { code: "GIC", name: "Gicumbi FC",     city: "Byumba",  stadium: "Gicumbi Stadium",      capacity: 4000,  founded: 1990, status: "Rejected", contact: "gicumbi@ferwafa.rw" },
  { code: "BUG", name: "Bugesera FC",    city: "Nyamata", stadium: "Bugesera Stadium",     capacity: 5000,  founded: 2005, status: "Licensed", contact: "bugesera@ferwafa.rw" },
  { code: "ASK", name: "AS Kigali",      city: "Kigali",  stadium: "Kigali Pelé Stadium",  capacity: 10000, founded: 1998, status: "Pending",  contact: "askigali@ferwafa.rw" },
];

const STATUS_LABELS = ["All", "Licensed", "Pending", "Rejected"] as const;
type StatusFilter = (typeof STATUS_LABELS)[number];

export default function StaffClubsPage() {
  const [clubs, setClubs] = useState<ClubItem[]>(initialClubs);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ code: "", name: "", city: "", stadium: "", capacity: "", founded: "", contact: "" });

  const filtered = clubs.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.city.toLowerCase().includes(search.toLowerCase()) ||
      c.stadium.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "All" || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const counts = {
    total: clubs.length,
    licensed: clubs.filter((c) => c.status === "Licensed").length,
    pending: clubs.filter((c) => c.status === "Pending").length,
    rejected: clubs.filter((c) => c.status === "Rejected").length,
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code || !form.name) return;
    setClubs((prev) => [
      ...prev,
      {
        code: form.code.toUpperCase(),
        name: form.name,
        city: form.city,
        stadium: form.stadium,
        capacity: parseInt(form.capacity) || 0,
        founded: parseInt(form.founded) || 0,
        contact: form.contact,
        status: "Pending",
      },
    ]);
    setModalOpen(false);
    setForm({ code: "", name: "", city: "", stadium: "", capacity: "", founded: "", contact: "" });
  };

  const statusClass = (s: ClubItem["status"]) =>
    s === "Licensed" ? "staff-status--approved" : s === "Pending" ? "staff-status--pending" : "staff-status--rejected";

  return (
    <StaffShell
      pageTitle="Clubs"
      eyebrow="FFMS operations staff"
      roleLabel="Operations staff"
      userName="Operations Team"
      userRole="Operations Staff"
      userInitials="OP"
      navigation={<StaffNavigation />}
    >
      {/* Page header */}
      <div className="staff-page-header">
        <div>
          <h2>Clubs</h2>
          <p>Manage club profiles, home stadiums, contacts, and annual licensing status.</p>
        </div>
        <button className="btn-ffms btn-ffms-green" type="button" onClick={() => setModalOpen(true)}>
          + Add club
        </button>
      </div>

      {/* Summary stats */}
      <div className="row g-3 mb-4">
        {[
          { label: "Total clubs",    value: counts.total,    accent: "var(--ffms-green)" },
          { label: "Licensed",       value: counts.licensed, accent: "var(--ffms-green)" },
          { label: "Pending review", value: counts.pending,  accent: "#D97706" },
          { label: "Rejected",       value: counts.rejected, accent: "var(--bs-danger)" },
        ].map(({ label, value, accent }) => (
          <div className="col-6 col-md-3" key={label}>
            <div className="staff-card staff-stat">
              <p className="staff-stat__label">{label}</p>
              <p className="staff-stat__value" style={{ color: accent }}>{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filter bar + table */}
      <section className="staff-card" aria-labelledby="clubs-table-title">
        <div className="staff-card__header">
          <h3 id="clubs-table-title">
            Registered clubs <span className="staff-help">({filtered.length})</span>
          </h3>
          <div className="d-flex align-items-center gap-2 flex-wrap">
            {/* Status pill tabs */}
            <div className="pill-tabs">
              {STATUS_LABELS.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={statusFilter === s ? "is-active" : ""}
                  onClick={() => setStatusFilter(s)}
                >
                  {s}
                </button>
              ))}
            </div>
            {/* Search */}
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
        </div>

        <div className="staff-table-wrap">
          <table className="table staff-table">
            <thead>
              <tr>
                <th scope="col">Club</th>
                <th scope="col">City</th>
                <th scope="col">Stadium</th>
                <th scope="col">Capacity</th>
                <th scope="col">Founded</th>
                <th scope="col">Contact</th>
                <th scope="col">License</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="staff-empty">
                    <strong>No clubs found</strong>
                    Try adjusting your search or filter.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr key={c.code}>
                    <th scope="row">
                      <span className="staff-table__club">
                        <Crest code={c.code} />
                        <span className="staff-table__name">
                          <span className="staff-table__name-primary">{c.name}</span>
                          <small style={{ color: "var(--ffms-muted)", fontSize: ".72rem" }}>{c.code}</small>
                        </span>
                      </span>
                    </th>
                    <td>{c.city}</td>
                    <td>{c.stadium}</td>
                    <td style={{ fontVariantNumeric: "tabular-nums" }}>
                      {c.capacity > 0 ? c.capacity.toLocaleString() : "—"}
                    </td>
                    <td>{c.founded > 0 ? c.founded : "—"}</td>
                    <td>
                      <a href={`mailto:${c.contact}`} style={{ color: "var(--ffms-sky-ink)", fontSize: ".8rem" }}>
                        {c.contact}
                      </a>
                    </td>
                    <td>
                      <span className={`staff-status ${statusClass(c.status)}`}>{c.status}</span>
                    </td>
                    <td>
                      <div className="staff-action-group">
                        <button type="button" className="btn btn-sm btn-outline-primary">
                          View
                        </button>
                        <button type="button" className="btn btn-sm btn-outline-secondary">
                          Edit
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer count */}
        <div className="staff-pagination">
          <span className="staff-pagination__info">
            Showing {filtered.length} of {clubs.length} clubs
          </span>
        </div>
      </section>

      {/* Add club modal */}
      {modalOpen && (
        <div
          className="staff-modal-backdrop"
          onClick={(e) => e.target === e.currentTarget && setModalOpen(false)}
        >
          <div className="staff-modal" style={{ maxWidth: 480 }} role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <form onSubmit={handleAdd}>
              <div className="d-flex align-items-center justify-content-between mb-3">
                <h3 id="modal-title" style={{ margin: 0 }}>Add new club</h3>
                <button type="button" className="btn-close" aria-label="Close" onClick={() => setModalOpen(false)} />
              </div>

              <div className="row g-3">
                <div className="col-4">
                  <label className="form-label">Short code</label>
                  <input className="form-control" type="text" maxLength={4} placeholder="e.g. VIS" required
                    value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
                </div>
                <div className="col-8">
                  <label className="form-label">Club name</label>
                  <input className="form-control" type="text" placeholder="e.g. Vision Generation FC" required
                    value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div className="col-6">
                  <label className="form-label">City</label>
                  <input className="form-control" type="text" placeholder="e.g. Kigali" required
                    value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
                </div>
                <div className="col-6">
                  <label className="form-label">Founded</label>
                  <input className="form-control" type="number" placeholder="e.g. 1995"
                    value={form.founded} onChange={(e) => setForm({ ...form, founded: e.target.value })} />
                </div>
                <div className="col-8">
                  <label className="form-label">Home stadium</label>
                  <input className="form-control" type="text" placeholder="e.g. Mumena Stadium" required
                    value={form.stadium} onChange={(e) => setForm({ ...form, stadium: e.target.value })} />
                </div>
                <div className="col-4">
                  <label className="form-label">Capacity</label>
                  <input className="form-control" type="number" placeholder="e.g. 5000"
                    value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
                </div>
                <div className="col-12">
                  <label className="form-label">Contact email</label>
                  <input className="form-control" type="email" placeholder="e.g. club@example.rw"
                    value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} />
                </div>
              </div>

              <div className="staff-modal__actions mt-3">
                <button type="button" className="btn btn-outline-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Create club
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </StaffShell>
  );
}
