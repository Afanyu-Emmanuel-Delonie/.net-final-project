"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AuthVisual } from "@/components/AuthVisual";
import { AccessRequestsApi, SelfRequestableRole } from "@/lib/api/accessRequests";
import { ClubsApi, ClubProfile } from "@/lib/api/clubs";
import { ApiError } from "@/lib/api/client";

const ROLE_OPTIONS: { value: SelfRequestableRole; label: string }[] = [
  { value: "League", label: "Rwanda Premier League staff" },
  { value: "Club", label: "Club staff" },
  { value: "RefereeManager", label: "Referee manager" },
  { value: "Staff", label: "FERWAFA operations staff" },
];

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<SelfRequestableRole | "">("");
  const [clubId, setClubId] = useState("");
  const [clubs, setClubs] = useState<ClubProfile[]>([]);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (role === "Club" && clubs.length === 0) {
      ClubsApi.list().then(setClubs).catch(() => setClubs([]));
    }
  }, [role, clubs.length]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!role) return;
    setSubmitting(true);
    setError(null);
    try {
      await AccessRequestsApi.submit({
        fullName: name,
        email,
        requestedRole: role,
        clubId: role === "Club" ? clubId : null,
        message: message.trim() || undefined,
      });
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not submit your request. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <AuthVisual quote="Each role signs in and sees only its own work." />
      <div className="auth-form-panel">
        <div className="auth-card">
          <Link className="auth-back" href="/account/login">
            ← Back to sign in
          </Link>
          <h1>Request staff access</h1>
          <p className="auth-card__subtitle">
            Tell us who you are. FERWAFA reviews every request before it&apos;s approved.
          </p>

          {submitted ? (
            <div style={{ marginTop: "1.5rem" }}>
              <div
                style={{
                  padding: ".85rem 1rem",
                  borderRadius: "var(--ffms-radius)",
                  border: "1px solid color-mix(in srgb, var(--ffms-green) 30%, transparent)",
                  background: "color-mix(in srgb, var(--ffms-green) 10%, transparent)",
                  color: "var(--ffms-green-dark)",
                  marginBottom: "1rem",
                }}
                role="alert"
              >
                <strong style={{ display: "block", marginBottom: ".3rem" }}>Request submitted!</strong>
                Your request has been forwarded to FERWAFA for review. You&apos;ll receive an email once approved.
              </div>
              <Link href="/account/login" className="btn-ffms btn-ffms-green auth-submit">
                Return to sign in
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              {error && (
                <div className="alert alert-danger py-2 small" role="alert">
                  {error}
                </div>
              )}

              <div className="form-field">
                <label htmlFor="reg-name">Full name</label>
                <input
                  id="reg-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Jean Claude Niyonzima"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="reg-email">Email address</label>
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@club.rw"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="reg-role">Role</label>
                <select
                  id="reg-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as SelfRequestableRole)}
                  required
                >
                  <option value="">Select a role</option>
                  {ROLE_OPTIONS.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              {role === "Club" && (
                <div className="form-field">
                  <label htmlFor="reg-club">Club</label>
                  <select
                    id="reg-club"
                    value={clubId}
                    onChange={(e) => setClubId(e.target.value)}
                    required
                  >
                    <option value="">Select a club</option>
                    {clubs.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="form-field">
                <label htmlFor="reg-message">Anything else? (optional)</label>
                <textarea
                  id="reg-message"
                  rows={3}
                  placeholder="e.g. which club or department you work with"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>

              <button type="submit" className="btn-ffms btn-ffms-green auth-submit" disabled={submitting}>
                {submitting ? "Submitting…" : "Submit request"}
              </button>
            </form>
          )}

          <p className="auth-note">
            Your account needs approval from FERWAFA before you can sign in. This usually takes one working day.
            Once approved, you&apos;ll receive a temporary password by email.
          </p>
          <p className="auth-switch">
            Already have an account? <Link href="/account/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
