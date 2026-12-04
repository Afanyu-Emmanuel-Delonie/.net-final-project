"use client";

import React, { useState } from "react";
import { StaffShell } from "@/components/staff/StaffShell";
import { AdminNavigation } from "@/components/staff/AdminNavigation";
import { demoAdminWorkspace } from "@/lib/services/adminWorkspaceService";
import { ClubLicense } from "@/types";
import { IconCheck, IconX } from "@/components/staff/icons";

export default function LicensingPage() {
  const [licenses, setLicenses] = useState<ClubLicense[]>(demoAdminWorkspace.licenses);

  const handleGrant = (id: string) => {
    setLicenses((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: "Licensed", fineRwf: null } : c))
    );
  };

  const handleGrantWithFine = (id: string) => {
    setLicenses((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: "Licensed with fine", fineRwf: 500000 } : c))
    );
  };

  const handleReject = (id: string) => {
    setLicenses((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: "Rejected" } : c))
    );
  };

  return (
    <StaffShell
      pageTitle="Club licensing"
      eyebrow="FFMS federation admin"
      roleLabel="Federation admin"
      userName="Jean Claude Niyonzima"
      userRole="Federation admin"
      userInitials="JN"
      navigation={<AdminNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>Club licensing</h2>
          <p>Review club infrastructure, financial guarantees, and annual league eligibility.</p>
        </div>
      </div>

      <section className="staff-card">
        <div className="staff-table-wrap">
          <table className="table staff-table">
            <thead>
              <tr>
                <th scope="col">Club</th>
                <th scope="col">Season</th>
                <th scope="col">Submitted</th>
                <th scope="col">Ground Cert</th>
                <th scope="col">Financials</th>
                <th scope="col">Insurance</th>
                <th scope="col">Inspection</th>
                <th scope="col">Status</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {licenses.map((lic) => {
                const statusClass =
                  lic.status === "Licensed"
                    ? "staff-status--approved"
                    : lic.status === "Licensed with fine"
                    ? "staff-status--warn"
                    : lic.status === "Rejected"
                    ? "staff-status--rejected"
                    : "staff-status--pending";

                return (
                  <tr key={lic.id}>
                    <th scope="row">
                      <strong>{lic.club}</strong>
                      {lic.fineRwf && (
                        <small className="d-block text-warning font-monospace">
                          Fine: {lic.fineRwf.toLocaleString()} RWF
                        </small>
                      )}
                    </th>
                    <td>{lic.season}</td>
                    <td>{lic.submitted}</td>
                    <td>
                      <span className={`d-inline-flex align-items-center gap-1 ${lic.hasGroundCert ? "text-success" : "text-danger"}`}>
                        {lic.hasGroundCert ? <IconCheck size={14} /> : <IconX size={14} />}
                        {lic.hasGroundCert ? "Verified" : "Missing"}
                      </span>
                    </td>
                    <td>
                      <span className={`d-inline-flex align-items-center gap-1 ${lic.hasFinancials ? "text-success" : "text-danger"}`}>
                        {lic.hasFinancials ? <IconCheck size={14} /> : <IconX size={14} />}
                        {lic.hasFinancials ? "Verified" : "Missing"}
                      </span>
                    </td>
                    <td>
                      <span className={`d-inline-flex align-items-center gap-1 ${lic.hasInsurance ? "text-success" : "text-danger"}`}>
                        {lic.hasInsurance ? <IconCheck size={14} /> : <IconX size={14} />}
                        {lic.hasInsurance ? "Verified" : "Missing"}
                      </span>
                    </td>
                    <td>
                      <span className={`d-inline-flex align-items-center gap-1 ${lic.hasInspection ? "text-success" : "text-danger"}`}>
                        {lic.hasInspection ? <IconCheck size={14} /> : <IconX size={14} />}
                        {lic.hasInspection ? "Passed" : "Failed"}
                      </span>
                    </td>
                    <td>
                      <span className={`staff-status ${statusClass}`}>{lic.status}</span>
                    </td>
                    <td>
                      <div className="d-flex flex-wrap gap-1">
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          onClick={() => handleGrant(lic.id)}
                        >
                          License
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-warning"
                          onClick={() => handleGrantWithFine(lic.id)}
                        >
                          With Fine
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleReject(lic.id)}
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </StaffShell>
  );
}
