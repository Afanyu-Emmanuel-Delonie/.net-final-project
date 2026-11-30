"use client";

import React, { useState } from "react";
import Link from "next/link";
import { StaffShell } from "@/components/staff/StaffShell";
import { StaffNavigation } from "@/components/staff/StaffNavigation";
import { CLUB_NAMES } from "@/lib/brand";

export default function StaffPlayerRegisterPage() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [club, setClub] = useState("APR FC");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [nationality, setNationality] = useState("Rwandan");
  const [position, setPosition] = useState("Midfielder");
  const [nationalId, setNationalId] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <StaffShell
      pageTitle="Register a player"
      eyebrow="FFMS operations staff"
      roleLabel="Operations staff"
      userName="Operations Team"
      userRole="Operations Staff"
      userInitials="OP"
      navigation={<StaffNavigation />}
    >
      <div className="staff-page-header">
        <div>
          <h2>Register a player</h2>
          <p>Capture player details and supporting documents for federation review.</p>
        </div>
        <Link className="btn-ffms btn-ffms-outline" href="/staff/dashboard">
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
              <strong>Registration created successfully!</strong>
              <p className="mb-0 mt-2">
                Player {firstName} {lastName} has been registered for {club} with status &quot;Pending&quot;.
              </p>
              <div className="mt-3">
                <Link className="btn btn-primary btn-sm" href="/staff/dashboard">
                  Return to dashboard
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="staff-form-section mb-4">
                <h4 className="fs-5 mb-3">Player information</h4>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="sf-first">
                      First name *
                    </label>
                    <input
                      className="form-control"
                      id="sf-first"
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="sf-last">
                      Last name *
                    </label>
                    <input
                      className="form-control"
                      id="sf-last"
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="sf-club">
                      Club *
                    </label>
                    <select
                      className="form-select"
                      id="sf-club"
                      value={club}
                      onChange={(e) => setClub(e.target.value)}
                      required
                    >
                      {Object.values(CLUB_NAMES).map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="sf-dob">
                      Date of birth *
                    </label>
                    <input
                      className="form-control"
                      id="sf-dob"
                      type="date"
                      value={dateOfBirth}
                      onChange={(e) => setDateOfBirth(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="sf-nat">
                      Nationality *
                    </label>
                    <select
                      className="form-select"
                      id="sf-nat"
                      value={nationality}
                      onChange={(e) => setNationality(e.target.value)}
                      required
                    >
                      <option value="Rwandan">Rwandan</option>
                      <option value="Ugandan">Ugandan</option>
                      <option value="Burundian">Burundian</option>
                      <option value="Tanzanian">Tanzanian</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="sf-pos">
                      Position *
                    </label>
                    <select
                      className="form-select"
                      id="sf-pos"
                      value={position}
                      onChange={(e) => setPosition(e.target.value)}
                      required
                    >
                      <option value="Goalkeeper">Goalkeeper</option>
                      <option value="Defender">Defender</option>
                      <option value="Midfielder">Midfielder</option>
                      <option value="Forward">Forward</option>
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="sf-id">
                      National ID or Passport *
                    </label>
                    <input
                      className="form-control"
                      id="sf-id"
                      type="text"
                      value={nationalId}
                      onChange={(e) => setNationalId(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="d-flex justify-content-end gap-2 border-top pt-3">
                <Link className="btn btn-outline-secondary" href="/staff/dashboard">
                  Cancel
                </Link>
                <button type="submit" className="btn-ffms btn-ffms-green">
                  Submit for approval
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </StaffShell>
  );
}
