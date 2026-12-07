"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthVisual } from "@/components/AuthVisual";
import { roleHomePath, useAuth } from "@/lib/auth/AuthContext";
import { PasswordInput } from "@/components/PasswordInput";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const result = await login(email, password);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error ?? "Sign in failed.");
      return;
    }
    if (result.mfaRequired && result.challengeToken) {
      sessionStorage.setItem("ffms-mfa-challenge", result.challengeToken);
      router.push("/account/mfa");
      return;
    }
    if (result.mfaEnrollmentRequired) {
      router.push("/account/mfa/enroll");
      return;
    }
    router.push(roleHomePath(result.role ?? ""));
  };

  return (
    <div className="auth-shell">
      <AuthVisual quote="Every club, player and match in Rwandan football, in one place." />
      <div className="auth-form-panel">
        <div className="auth-card">
          <Link className="auth-back" href="/">
            ← Back to FFMS
          </Link>
          <h1>Staff sign in</h1>
          <p className="auth-card__subtitle">Sign in to register players, approve transfers and run matchday.</p>

          <form onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@ferwafa.rw"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="form-field">
              <label htmlFor="password">Password</label>
              <PasswordInput
                id="password"
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div className="auth-row-split">
              <span />
              <Link href="/account/forgot-password">Forgot password?</Link>
            </div>
            {error && (
              <p className="auth-error" role="alert" style={{ color: "var(--ffms-danger, #B3261E)", fontSize: ".85rem", margin: "0 0 .75rem" }}>
                {error}
              </p>
            )}
            <button type="submit" className="btn-ffms btn-ffms-green auth-submit" disabled={submitting}>
              {submitting ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="auth-switch">
            Need an account? <Link href="/account/register">Request staff access</Link>
          </p>

          <div className="demo-accounts">
            <p className="demo-accounts__title">Seeded accounts</p>
            <p className="demo-accounts__hint">
              Every account below shares the password <code>ChangeMe123!</code>. Select one to fill in the form.
            </p>

            {[
              { initials: "FA", name: "Admin", role: "Federation admin", email: "admin@ffms.local" },
              { initials: "AU", name: "Alice Uwase", role: "League manager", email: "alice.uwase@ffms.local" },
              { initials: "RS", name: "Rayon Sports Admin", role: "Club manager, Rayon Sports", email: "rayon.admin@ffms.local" },
              { initials: "SM", name: "Solange Mukamurenzi", role: "Referee manager", email: "solange.mukamurenzi@ffms.local" },
              { initials: "ST", name: "Staff Operations", role: "General operations & match reporting", email: "staff.ops@ffms.local" },
            ].map((acct) => (
              <div className="demo-account" key={acct.email}>
                <span className="demo-avatar" aria-hidden="true">{acct.initials}</span>
                <span className="demo-account__body">
                  <strong>{acct.name}</strong>
                  <small>{acct.role}</small>
                </span>
                <button
                  type="button"
                  className="btn-ffms btn-ffms-outline"
                  onClick={() => {
                    setEmail(acct.email);
                    setPassword("ChangeMe123!");
                    setError(null);
                  }}
                >
                  Fill in
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
