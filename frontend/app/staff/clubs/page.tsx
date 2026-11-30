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
  status: "Licensed" | "Pending" | "Rejected";
}

const initialClubs: ClubItem[] = [
  { code: "APR", name: "APR FC", city: "Kigali", stadium: "Amahoro Stadium", status: "Licensed" },
  { code: "RAY", name: "Rayon Sports", city: "Nyanza", stadium: "Kigali Pelé Stadium", status: "Licensed" },
  { code: "POL", name: "Police FC", city: "Kigali", stadium: "Kigali Pelé Stadium", status: "Pending" },
  { code: "MUK", name: "Mukura VS", city: "Huye", stadium: "Huye Stadium", status: "Licensed" },
  { code: "MAR", name: "Marines FC", city: "Rubavu", stadium: "Umuganda Stadium", status: "Licensed" },
  { code: "KIY", name: "Kiyovu SC", city: "Kigali", stadium: "Mumena Stadium", status: "Licensed" },
  { code: "ETI", name: "Etincelles FC", city: "Rubavu", stadium: "Umuganda Stadium", status: "Pending" },
  { code: "GIC", name: "Gicumbi FC", city: "Byumba", stadium: "Gicumbi Stadium", status: "Rejected" },
  { code: "BUG", name: "Bugesera FC", city: "Nyamata", stadium: "Bugesera Stadium", status: "Licensed" },
  { code: "ASK", name: "AS Kigali", city: "Kigali", stadium: "Kigali Pelé Stadium", status: "Pending" },
];

export default function StaffClubsPage() {
  const [clubs, setClubs] = useState<ClubItem[]>(initialClubs);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [newCode, setNewCode] = useState("");
  const [newName, setNewName] = useState("");
  const [newCity, setNewCity] = useState("");
  const [newStadium, setNewStadium] = useState("");

  const filtered = clubs.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.city.toLowerCase().includes(search.toLowerCase()) ||
      c.stadium.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddClub = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode || !newName) return;
    const item: ClubItem = {
      code: newCode.toUpperCase(),
      name: newName,
      city: newCity,
      stadium: newStadium,
      status: "Pending",
    };
    setClubs((prev) => [...prev, item]);
    setModalOpen(false);
    setNewCode("");
    setNewName("");
    setNewCity("");
    setNewStadium("");
  };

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
      <div className="staff-page-header">
        <div>
          <h2>Clubs</h2>
          <p>Manage club profiles, contacts, stadiums, and annual licensing status.</p>
        </div>
        <button
          className="btn-ffms btn-ffms-green"
          type="button"
          onClick={() => setModalOpen(true)}
        >
          Add club
        </button>
      </div>

      <section className="staff-card" aria-labelledby="clubs-table-title">
        <div className="staff-card__header">
          <h3 id="clubs-table-title">
            Registered clubs <span className="staff-help">({filtered.length})</span>
          </h3>
          <div className="d-flex gap-2">
            <input
              className="form-control"
              type="search"
              placeholder="Search clubs"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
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
                <th scope="col">License status</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.code}>
                  <th scope="row">
                    <span className="staff-table__club">
                      <Crest code={c.code} />
                      {c.name}
                    </span>
                  </th>
                  <td>{c.city}</td>
                  <td>{c.stadium}</td>
                  <td>
                    <span
                      className={`staff-status ${
                        c.status === "Licensed"
                          ? "staff-status--approved"
                          : c.status === "Pending"
                          ? "staff-status--pending"
                          : "staff-status--rejected"
                      }`}
                    >
                      {c.status}
                    </span>
                  </td>
                  <td>
                    <button type="button" className="btn btn-sm btn-outline-primary">
                      View details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Modal */}
      {modalOpen && (
        <div
          className="modal fade show d-block"
          tabIndex={-1}
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <form onSubmit={handleAddClub}>
                <div className="modal-header">
                  <h2 className="modal-title fs-5">Add new club</h2>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setModalOpen(false)}
                  />
                </div>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Short code (3 letters)</label>
                    <input
                      className="form-control"
                      type="text"
                      maxLength={4}
                      value={newCode}
                      onChange={(e) => setNewCode(e.target.value)}
                      placeholder="e.g. VIS"
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Club name</label>
                    <input
                      className="form-control"
                      type="text"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="e.g. Vision Generation"
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">City</label>
                    <input
                      className="form-control"
                      type="text"
                      value={newCity}
                      onChange={(e) => setNewCity(e.target.value)}
                      placeholder="e.g. Kigali"
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Home stadium</label>
                    <input
                      className="form-control"
                      type="text"
                      value={newStadium}
                      onChange={(e) => setNewStadium(e.target.value)}
                      placeholder="e.g. Mumena Stadium"
                      required
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setModalOpen(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Create club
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
