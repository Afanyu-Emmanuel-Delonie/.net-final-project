"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import { StaffShell } from "@/components/staff/StaffShell";
import { RefereeNavigation } from "@/components/staff/RefereeNavigation";
import { demoRefereeWorkspace } from "@/lib/services/refereeWorkspaceService";
import { RefereeRecord } from "@/types";
import { IconArrowLeft } from "@/components/staff/icons";

export default function RefereeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const refereeId = resolvedParams.id;

  const foundRef =
    demoRefereeWorkspace.referees.find((r) => r.id === refereeId) ||
    demoRefereeWorkspace.referees[0];

  const [referee, setReferee] = useState<RefereeRecord>(foundRef);
  const [assignModal, setAssignModal] = useState(false);
  const [assignedMatch, setAssignedMatch] = useState("APR FC vs Rayon Sports · Sun 29 Nov, 16:00");

  const getInitials = (name: string) => {
    const parts = name.split(" ");
    return parts.length >= 2 ? `${parts[0][0]}${parts[1][0]}` : name.slice(0, 2);
  };

  const handleAssign = () => {
    setReferee((prev) => ({
      ...prev,
      nextMatchday: assignedMatch,
    }));
    setAssignModal(false);
  };

  return (
    <StaffShell
      pageTitle="Referee detail"
      eyebrow="FFMS referee manager"
      roleLabel="Referee manager"
      userName="Patrick Sendegeya"
      userRole="Referee manager"
      userInitials="PS"
      navigation={<RefereeNavigation />}
    >
      <Link className="btn btn-outline-primary btn-sm mb-3 d-inline-flex align-items-center gap-1" href="/referee-manager/roster">
        <IconArrowLeft size={14} />
        Back to roster
      </Link>

      <div className="staff-page-header">
        <div className="d-flex align-items-center gap-3">
          <span className="person-avatar person-avatar--lg" aria-hidden="true">
            {getInitials(referee.name)}
          </span>
          <div>
            <h2>{referee.name}</h2>
            <p className="mb-0 mt-1">
              <span className="badge bg-primary me-2">{referee.certification}</span>
              <span className="text-muted">Licensed since {referee.licensedSince}</span>
            </p>
          </div>
        </div>
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <span
            className={`staff-status ${
              referee.status === "Active"
                ? "staff-status--approved"
                : referee.status === "Unavailable"
                ? "staff-status--rejected"
                : "staff-status--pending"
            }`}
          >
            {referee.status}
          </span>
          <button
            type="button"
            className="btn-ffms btn-ffms-green btn-ffms-sm"
            onClick={() => setAssignModal(true)}
          >
            Assign to a match
          </button>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Matches this season</p>
            <p className="staff-stat__value">{referee.matchesThisSeason}</p>
          </div>
        </div>
        <div className="col-md-4">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Yellow cards issued</p>
            <p className="staff-stat__value text-warning">{referee.yellowCards}</p>
          </div>
        </div>
        <div className="col-md-4">
          <div className="staff-card staff-stat">
            <p className="staff-stat__label">Red cards issued</p>
            <p className="staff-stat__value text-danger">{referee.redCards}</p>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-6">
          <section className="staff-card">
            <div className="staff-card__header">
              <h3>Official record</h3>
            </div>
            <div className="staff-card__body">
              <ul className="staff-list">
                <li className="staff-list__item">
                  <span>Contact phone</span>
                  <strong>{referee.phone}</strong>
                </li>
                <li className="staff-list__item">
                  <span>Current assignment</span>
                  <strong>{referee.nextMatchday}</strong>
                </li>
                <li className="staff-list__item">
                  <span>Performance notes</span>
                  <span className="text-muted">{referee.notes}</span>
                </li>
              </ul>
            </div>
          </section>
        </div>

        <div className="col-lg-6">
          <section className="staff-card">
            <div className="staff-card__header">
              <h3>Recent matches officiated</h3>
            </div>
            <div className="staff-card__body">
              {referee.recentMatches.length === 0 ? (
                <p className="staff-help mb-0">No matches officiated yet this season.</p>
              ) : (
                <ul className="staff-list">
                  {referee.recentMatches.map((m, idx) => (
                    <li key={idx} className="staff-list__item">
                      <div>
                        <strong>{m}</strong>
                      </div>
                      <span className="staff-status staff-status--approved">Completed</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Assign Modal */}
      {assignModal && (
        <div
          className="modal fade show d-block"
          tabIndex={-1}
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h2 className="modal-title fs-5">Assign to match fixture</h2>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setAssignModal(false)}
                />
              </div>
              <div className="modal-body">
                <label className="form-label" htmlFor="match-select">
                  Select available fixture
                </label>
                <select
                  id="match-select"
                  className="form-select"
                  value={assignedMatch}
                  onChange={(e) => setAssignedMatch(e.target.value)}
                >
                  <option value="APR FC vs Rayon Sports · Sun 29 Nov, 16:00">
                    APR FC vs Rayon Sports · Sun 29 Nov, 16:00 (Pelé Stadium)
                  </option>
                  <option value="Mukura VS vs APR FC · Sat 28 Nov, 15:00">
                    Mukura VS vs APR FC · Sat 28 Nov, 15:00 (Huye Stadium)
                  </option>
                  <option value="Etincelles FC vs Marines FC · Sun 29 Nov, 15:00">
                    Etincelles FC vs Marines FC · Sun 29 Nov, 15:00 (Umuganda Stadium)
                  </option>
                </select>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setAssignModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleAssign}
                >
                  Confirm assignment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </StaffShell>
  );
}
