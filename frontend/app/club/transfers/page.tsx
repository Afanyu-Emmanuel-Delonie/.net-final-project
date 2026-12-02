"use client";

import React, { useState } from "react";
import { StaffShell } from "@/components/staff/StaffShell";
import { ClubNavigation } from "@/components/staff/ClubNavigation";
import { demoClubWorkspace } from "@/lib/services/clubWorkspaceService";
import { ClubTransferRequest } from "@/types";

export default function ClubTransfersPage() {
  const [transfers, setTransfers] = useState<ClubTransferRequest[]>(demoClubWorkspace.transfers);
  const [modalOpen, setModalOpen] = useState(false);
  const [playerName, setPlayerName] = useState("");
  const [movement, setMovement] = useState("Transfer in");
  const [otherClub, setOtherClub] = useState("");

  const handleCreateTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!playerName || !otherClub) return;
    const newReq: ClubTransferRequest = {
      id: `t-${Date.now()}`,
      playerName,
      movement,
      otherClub,
      status: "Pending FERWAFA",
      direction: movement.includes("in") ? "Incoming" : "Outgoing",
    };
    setTransfers((prev) => [...prev, newReq]);
    setModalOpen(false);
    setPlayerName("");
    setOtherClub("");
  };

  return (
    <StaffShell
      pageTitle="Transfers & loans"
      eyebrow="FFMS club manager"
      roleLabel="Club manager"
      userName="Diane Uwimana"
      userRole="Club manager, Rayon Sports"
      userInitials="DU"
      navigation={<ClubNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>Transfers &amp; loans</h2>
          <p>Manage player movements, loan limits and transfer requests.</p>
        </div>
        <button
          className="btn-ffms btn-ffms-green"
          type="button"
          onClick={() => setModalOpen(true)}
        >
          Submit transfer request
        </button>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Total loans out</p>
            <p className="staff-stat__value">
              {demoClubWorkspace.loanPlayersOut}
              <span className="fs-6 text-muted fw-normal"> of {demoClubWorkspace.loanLimit}</span>
            </p>
            <span className="staff-help">League limit: max 6 loans out</span>
          </div>
        </div>
        <div className="col-md-6">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Loans from single club ({demoClubWorkspace.sameClubLoanName})</p>
            <p className="staff-stat__value">
              {demoClubWorkspace.sameClubLoanCount}
              <span className="fs-6 text-muted fw-normal"> of {demoClubWorkspace.sameClubLoanLimit}</span>
            </p>
            <span className="staff-help">League limit: max 3 from same club</span>
          </div>
        </div>
      </div>

      <section className="staff-card">
        <div className="staff-table-wrap">
          <table className="table staff-table">
            <thead>
              <tr>
                <th scope="col">Player</th>
                <th scope="col">Movement</th>
                <th scope="col">Club</th>
                <th scope="col">Direction</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {transfers.map((t) => (
                <tr key={t.id}>
                  <th scope="row">
                    <strong>{t.playerName}</strong>
                  </th>
                  <td>{t.movement}</td>
                  <td>{t.otherClub}</td>
                  <td>
                    <span
                      className={`badge ${
                        t.direction === "Incoming" ? "bg-primary" : "bg-secondary"
                      }`}
                    >
                      {t.direction}
                    </span>
                  </td>
                  <td>
                    <span className="staff-status staff-status--pending">{t.status}</span>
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
              <form onSubmit={handleCreateTransfer}>
                <div className="modal-header">
                  <h2 className="modal-title fs-5">Submit transfer request</h2>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setModalOpen(false)}
                  />
                </div>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label" htmlFor="trans-player">
                      Player name
                    </label>
                    <input
                      className="form-control"
                      id="trans-player"
                      type="text"
                      value={playerName}
                      onChange={(e) => setPlayerName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label" htmlFor="trans-move">
                      Movement type
                    </label>
                    <select
                      className="form-select"
                      id="trans-move"
                      value={movement}
                      onChange={(e) => setMovement(e.target.value)}
                    >
                      <option value="Transfer in">Transfer in</option>
                      <option value="Transfer out">Transfer out</option>
                      <option value="Loan in">Loan in</option>
                      <option value="Loan out">Loan out</option>
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label" htmlFor="trans-other">
                      Other club / Free agent
                    </label>
                    <input
                      className="form-control"
                      id="trans-other"
                      type="text"
                      placeholder="e.g. Police FC or Free agent"
                      value={otherClub}
                      onChange={(e) => setOtherClub(e.target.value)}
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
                    Submit to FERWAFA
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
