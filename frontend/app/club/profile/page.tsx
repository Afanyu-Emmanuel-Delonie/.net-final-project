import React from "react";
import { StaffShell } from "@/components/staff/StaffShell";
import { ClubNavigation } from "@/components/staff/ClubNavigation";
import { demoClubWorkspace } from "@/lib/services/clubWorkspaceService";

export default function ClubProfilePage() {
  const w = demoClubWorkspace;

  return (
    <StaffShell
      pageTitle="Club profile & licensing"
      eyebrow="FFMS club manager"
      roleLabel="Club manager"
      userName="Diane Uwimana"
      userRole="Club manager, Rayon Sports"
      userInitials="DU"
      navigation={<ClubNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>{w.profile.name}</h2>
          <p>Official club registration and annual licensing documentation.</p>
        </div>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-lg-6">
          <section className="staff-card">
            <div className="staff-card__header">
              <h3>Club details</h3>
            </div>
            <div className="staff-card__body">
              <ul className="staff-list">
                <li className="staff-list__item">
                  <span>Official club name</span>
                  <strong>{w.profile.name}</strong>
                </li>
                <li className="staff-list__item">
                  <span>Home city</span>
                  <strong>{w.profile.city}</strong>
                </li>
                <li className="staff-list__item">
                  <span>Primary stadium</span>
                  <strong>{w.profile.stadium}</strong>
                </li>
                <li className="staff-list__item">
                  <span>Founded</span>
                  <strong>{w.profile.founded}</strong>
                </li>
                <li className="staff-list__item">
                  <span>License status</span>
                  <span className="staff-status staff-status--warn">{w.licenseStatus}</span>
                </li>
              </ul>
            </div>
          </section>
        </div>

        <div className="col-lg-6">
          <section className="staff-card">
            <div className="staff-card__header">
              <h3>Licensing notices</h3>
            </div>
            <div className="staff-card__body">
              {w.licenseFineNote ? (
                <div className="alert alert-warning mb-0">
                  <p className="fw-semibold mb-1">Fine issued: 500,000 RWF</p>
                  <p className="mb-0 small">{w.licenseFineNote}</p>
                </div>
              ) : (
                <p className="text-success mb-0">All licensing requirements are satisfied.</p>
              )}
            </div>
          </section>
        </div>
      </div>

      <section className="staff-card">
        <div className="staff-card__header">
          <h3>Submitted licensing documents</h3>
        </div>
        <div className="staff-table-wrap">
          <table className="table staff-table">
            <thead>
              <tr>
                <th scope="col">Document</th>
                <th scope="col">Status</th>
                <th scope="col">Notes</th>
                <th scope="col">Action</th>
              </tr>
            </thead>
            <tbody>
              {w.documents.map((doc, idx) => (
                <tr key={idx}>
                  <th scope="row">
                    <strong>{doc.name}</strong>
                  </th>
                  <td>
                    <span
                      className={`staff-status ${
                        doc.status === "Approved"
                          ? "staff-status--approved"
                          : doc.status === "Rejected"
                          ? "staff-status--rejected"
                          : "staff-status--pending"
                      }`}
                    >
                      {doc.status}
                    </span>
                  </td>
                  <td>
                    <span className="small text-muted">{doc.note}</span>
                  </td>
                  <td>
                    <button type="button" className="btn btn-sm btn-outline-primary">
                      {doc.status === "Rejected" ? "Re-upload" : "View"}
                    </button>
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
