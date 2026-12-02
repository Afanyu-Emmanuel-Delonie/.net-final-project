"use client";

import React, { useState } from "react";
import Link from "next/link";
import { StaffShell } from "@/components/staff/StaffShell";
import { ClubNavigation } from "@/components/staff/ClubNavigation";

export default function RegisterPlayerPage() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [nationality, setNationality] = useState("Rwandan");
  const [nationalId, setNationalId] = useState("");
  const [phone, setPhone] = useState("");
  const [position, setPosition] = useState("Midfielder");
  const [contractEnd, setContractEnd] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <StaffShell
      pageTitle="Register a player"
      eyebrow="FFMS club manager"
      roleLabel="Club manager"
      userName="Diane Uwimana"
      userRole="Club manager, Rayon Sports"
      userInitials="DU"
      navigation={<ClubNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>Register a player</h2>
          <p>Capture player details and supporting documents for FERWAFA approval.</p>
        </div>
        <Link className="btn-ffms btn-ffms-outline" href="/club/dashboard">
          Back to dashboard
        </Link>
      </div>

      <section className="staff-card">
        <div className="staff-card__header">
          <h3>Player registration details</h3>
          <span className="staff-help">* Required fields</span>
        </div>
        <div className="staff-card__body">
          {submitted ? (
            <div className="alert alert-success" role="alert">
              <strong>Registration submitted!</strong>
              <p className="mb-0 mt-2">
                {firstName} {lastName}&apos;s application has been sent to FERWAFA for review. Status is marked as Pending.
              </p>
              <div className="mt-3">
                <Link className="btn btn-primary btn-sm" href="/club/squad">
                  View Squad
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="staff-form-section mb-4">
                <h4 className="fs-5 mb-3">Personal details</h4>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="firstName">
                      First name *
                    </label>
                    <input
                      className="form-control"
                      id="firstName"
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="lastName">
                      Last name *
                    </label>
                    <input
                      className="form-control"
                      id="lastName"
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="dateOfBirth">
                      Date of birth *
                    </label>
                    <input
                      className="form-control"
                      id="dateOfBirth"
                      type="date"
                      value={dateOfBirth}
                      onChange={(e) => setDateOfBirth(e.target.value)}
                      required
                    />
                    <small className="staff-help">Use date from player passport/ID.</small>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="nationality">
                      Nationality *
                    </label>
                    <select
                      className="form-select"
                      id="nationality"
                      value={nationality}
                      onChange={(e) => setNationality(e.target.value)}
                      required
                    >
                      <option value="Rwandan">Rwandan</option>
                      <option value="Ugandan">Ugandan</option>
                      <option value="Burundian">Burundian</option>
                      <option value="Malian">Malian</option>
                      <option value="Guinean">Guinean</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="nationalId">
                      National ID or passport number *
                    </label>
                    <input
                      className="form-control"
                      id="nationalId"
                      type="text"
                      value={nationalId}
                      onChange={(e) => setNationalId(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="phone">
                      Phone number
                    </label>
                    <input
                      className="form-control"
                      id="phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="staff-form-section mb-4 border-top pt-3">
                <h4 className="fs-5 mb-3">Football &amp; contract details</h4>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="position">
                      Position *
                    </label>
                    <select
                      className="form-select"
                      id="position"
                      value={position}
                      onChange={(e) => setPosition(e.target.value)}
                      required
                    >
                      <option value="Goalkeeper">Goalkeeper</option>
                      <option value="Centre-back">Centre-back</option>
                      <option value="Full-back">Full-back</option>
                      <option value="Midfielder">Midfielder</option>
                      <option value="Winger">Winger</option>
                      <option value="Striker">Striker</option>
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="contractEnd">
                      Contract expiry date *
                    </label>
                    <input
                      className="form-control"
                      id="contractEnd"
                      type="date"
                      value={contractEnd}
                      onChange={(e) => setContractEnd(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="staff-form-section mb-4 border-top pt-3">
                <h4 className="fs-5 mb-3">Documents</h4>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="docContract">
                      Signed contract copy (PDF) *
                    </label>
                    <input className="form-control" id="docContract" type="file" accept=".pdf" />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="docMedical">
                      Medical clearance report (PDF) *
                    </label>
                    <input className="form-control" id="docMedical" type="file" accept=".pdf" />
                  </div>
                </div>
              </div>

              <div className="d-flex justify-content-end gap-2 border-top pt-3">
                <Link className="btn btn-outline-secondary" href="/club/dashboard">
                  Cancel
                </Link>
                <button type="submit" className="btn-ffms btn-ffms-green">
                  Submit registration
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </StaffShell>
  );
}
