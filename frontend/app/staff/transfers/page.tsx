"use client";

import React, { useState } from "react";
import { StaffShell } from "@/components/staff/StaffShell";
import { StaffNavigation } from "@/components/staff/StaffNavigation";

interface TransferItem {
  id: string;
  player: string;
  from: string;
  to: string;
  date: string;
  status: "Pending" | "Approved" | "Rejected";
}

const initialTransfers: TransferItem[] = [
  { id: "1", player: "Claude Bizimana", from: "Rayon Sports", to: "Police FC", date: "24 Nov 2026", status: "Pending" },
  { id: "2", player: "Samuel Tuyisenge", from: "APR FC", to: "Marines FC", date: "23 Nov 2026", status: "Pending" },
  { id: "3", player: "Eric Ndayishimiye", from: "Mukura VS", to: "AS Kigali", date: "21 Nov 2026", status: "Approved" },
  { id: "4", player: "Patrick Habimana", from: "Marines FC", to: "APR FC", date: "20 Nov 2026", status: "Approved" },
];

export default function StaffTransfersPage() {
  const [transfers, setTransfers] = useState<TransferItem[]>(initialTransfers);

  const handleApprove = (id: string) => {
    setTransfers((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: "Approved" } : t))
    );
  };

  const handleReject = (id: string) => {
    setTransfers((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: "Rejected" } : t))
    );
  };

  return (
    <StaffShell
      pageTitle="Transfers"
      eyebrow="FFMS operations staff"
      roleLabel="Operations staff"
      userName="Operations Team"
      userRole="Operations Staff"
      userInitials="OP"
      navigation={<StaffNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>Transfers</h2>
          <p>Review player movements between registered clubs and record the next action.</p>
        </div>
      </div>

      <section className="staff-card">
        <div className="staff-card__header">
          <h3>
            Transfer requests <span className="staff-help">({transfers.length})</span>
          </h3>
          <div className="d-flex flex-wrap gap-2">
            <span className="staff-status staff-status--pending">Pending</span>
            <span className="staff-status staff-status--approved">Approved</span>
          </div>
        </div>
        <div className="staff-table-wrap">
          <table className="table staff-table">
            <thead>
              <tr>
                <th scope="col">Player</th>
                <th scope="col">From</th>
                <th scope="col">To</th>
                <th scope="col">Requested</th>
                <th scope="col">Status</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {transfers.map((t) => (
                <tr key={t.id}>
                  <th scope="row">
                    <strong>{t.player}</strong>
                  </th>
                  <td>{t.from}</td>
                  <td>{t.to}</td>
                  <td>{t.date}</td>
                  <td>
                    <span
                      className={`staff-status ${
                        t.status === "Approved"
                          ? "staff-status--approved"
                          : t.status === "Rejected"
                          ? "staff-status--rejected"
                          : "staff-status--pending"
                      }`}
                    >
                      {t.status}
                    </span>
                  </td>
                  <td>
                    {t.status === "Pending" ? (
                      <div className="d-flex gap-2">
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          onClick={() => handleApprove(t.id)}
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleReject(t.id)}
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className="text-muted small">Processed</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </StaffShell>
  );
}
