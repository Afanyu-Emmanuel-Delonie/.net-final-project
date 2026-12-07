"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AuthVisual } from "@/components/AuthVisual";
import { CLUB_NAMES } from "@/lib/brand";
import { PasswordInput } from "@/components/PasswordInput";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [club, setClub] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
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
                  onChange={(e) => setRole(e.target.value)}
                  required
                >
                  <option value="">Select a role</option>
                  <option value="federation">FERWAFA staff</option>
                  <option value="league">Rwanda Premier League staff</option>
                  <option value="club">Club staff</option>
                  <option value="referee">Referee</option>
                </select>
              </div>

              {role === "club" && (
                <div className="form-field">
                  <label htmlFor="reg-club">Club</label>
                  <select
                    id="reg-club"
                    value={club}
                    onChange={(e) => setClub(e.target.value)}
                    required
                  >
                    <option value="">Select a club</option>
                    {Object.values(CLUB_NAMES).map((clubName) => (
                      <option key={clubName} value={clubName}>
                        {clubName}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="form-field">
                <label htmlFor="reg-pass">Password</label>
                <PasswordInput
                  id="reg-pass"
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="reg-pass2">Confirm password</label>
                <PasswordInput
                  id="reg-pass2"
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  value={passwordConfirm}
                  onChange={(e) => setPasswordConfirm(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn-ffms btn-ffms-green auth-submit">
                Create account
              </button>
            </form>
          )}

          <p className="auth-note">
            Your account needs approval from FERWAFA before you can sign in. This usually takes one working day.
          </p>
          <p className="auth-switch">
            Already have an account? <Link href="/account/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
