"use client";

import React, { useState } from "react";
import Link from "next/link";
import { StaffShell } from "@/components/staff/StaffShell";
import { RefereeNavigation } from "@/components/staff/RefereeNavigation";
import { RefereesApi, RefereeLicenseLevel } from "@/lib/api/referees";
import { ApiError } from "@/lib/api/client";

export default function RegisterRefereePage() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [licenseLevel, setLicenseLevel] = useState<RefereeLicenseLevel>("Regional");
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await RefereesApi.create({ firstName, lastName, phone: phone || null, licenseLevel });
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not register this referee.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <StaffShell
      requiredRoles={["RefereeManager"]}
      pageTitle="Register a referee"
      eyebrow="FFMS referee manager"
      roleLabel="Referee manager"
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
              <strong>Referee registered!</strong>
              <p className="mb-0 mt-2">
                {firstName} {lastName} has been added to the active referee pool.
              </p>
              <div className="mt-3">
                <Link className="btn btn-primary btn-sm" href="/referee-manager/roster">
                  Return to roster
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              {error && <div className="alert alert-danger">{error}</div>}
              <div className="staff-form-section mb-4">
                <h4 className="fs-5 mb-3">Official details</h4>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="ref-first-name">
                      First name *
                    </label>
                    <input
                      className="form-control"
                      id="ref-first-name"
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="ref-last-name">
                      Last name *
                    </label>
                    <input
                      className="form-control"
                      id="ref-last-name"
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="ref-phone">
                      Phone number
                    </label>
                    <input
                      className="form-control"
                      id="ref-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="ref-cert">
                      License level *
                    </label>
                    <select
                      className="form-select"
                      id="ref-cert"
                      value={licenseLevel}
                      onChange={(e) => setLicenseLevel(e.target.value as RefereeLicenseLevel)}
                      required
                    >
                      <option value="National">National</option>
                      <option value="Regional">Regional</option>
                      <option value="Local">Local</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="d-flex justify-content-end gap-2 border-top pt-3">
                <Link className="btn btn-outline-secondary" href="/referee-manager/roster">
                  Cancel
                </Link>
                <button type="submit" className="btn-ffms btn-ffms-green" disabled={saving}>
                  {saving ? "Registering…" : "Register referee"}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </StaffShell>
  );
}
