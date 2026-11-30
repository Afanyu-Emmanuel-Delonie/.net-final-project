"use client";

import React, { useState } from "react";
import Link from "next/link";
import { StaffShell } from "@/components/staff/StaffShell";
import { RefereeNavigation } from "@/components/staff/RefereeNavigation";

export default function RegisterRefereePage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [dob, setDob] = useState("");
  const [cert, setCert] = useState<"FIFA-listed" | "National" | "Regional">("Regional");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <StaffShell
      pageTitle="Register a referee"
      eyebrow="FFMS referee manager"
      roleLabel="Referee manager"
      userName="Patrick Sendegeya"
      userRole="Referee manager"
      userInitials="PS"
      navigation={<RefereeNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>Register a referee</h2>
          <p>Add a certified match official to the FERWAFA pool.</p>
        </div>
        <Link className="btn-ffms btn-ffms-outline" href="/referee-manager/roster">
          Back to roster
        </Link>
      </div>

      <section className="staff-card">
        <div className="staff-card__header">
          <h3>Referee profile &amp; credentials</h3>
          <span className="staff-help">* Required fields</span>
        </div>
        <div className="staff-card__body">
          {submitted ? (
            <div className="alert alert-success" role="alert">
              <strong>Application submitted!</strong>
              <p className="mb-0 mt-2">
                {name}&apos;s documents have been submitted to the referee committee for licensing review.
              </p>
              <div className="mt-3">
                <Link className="btn btn-primary btn-sm" href="/referee-manager/roster">
                  Return to roster
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="staff-form-section mb-4">
                <h4 className="fs-5 mb-3">Official details</h4>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="ref-name">
                      Full name *
                    </label>
                    <input
                      className="form-control"
                      id="ref-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="ref-email">
                      Email address *
                    </label>
                    <input
                      className="form-control"
                      id="ref-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="ref-phone">
                      Phone number *
                    </label>
                    <input
                      className="form-control"
                      id="ref-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="ref-dob">
                      Date of birth *
                    </label>
                    <input
                      className="form-control"
                      id="ref-dob"
                      type="date"
                      value={dob}
                      onChange={(e) => setDob(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="ref-cert">
                      Certification level *
                    </label>
                    <select
                      className="form-select"
                      id="ref-cert"
                      value={cert}
                      onChange={(e) => setCert(e.target.value as "FIFA-listed" | "National" | "Regional")}
                      required
                    >
                      <option value="FIFA-listed">FIFA-listed</option>
                      <option value="National">National</option>
                      <option value="Regional">Regional</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="staff-form-section mb-4 border-top pt-3">
                <h4 className="fs-5 mb-3">Supporting certifications</h4>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Annual medical clearance (PDF) *</label>
                    <input className="form-control" type="file" accept=".pdf" />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">FIFA/FERWAFA fitness test certificate *</label>
                    <input className="form-control" type="file" accept=".pdf" />
                  </div>
                </div>
              </div>

              <div className="d-flex justify-content-end gap-2 border-top pt-3">
                <Link className="btn btn-outline-secondary" href="/referee-manager/roster">
                  Cancel
                </Link>
                <button type="submit" className="btn-ffms btn-ffms-green">
                  Register referee
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </StaffShell>
  );
}
