"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AuthVisual } from "@/components/AuthVisual";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSent(true);
    }
  };

  return (
    <div className="auth-shell">
      <AuthVisual quote="The table updates itself." />
      <div className="auth-form-panel">
        <div className="auth-card">
          <Link className="auth-back" href="/account/login">
            ← Back to sign in
          </Link>
          <h1>Reset your password</h1>
          <p className="auth-card__subtitle">Enter your email and we&apos;ll send a link to reset it.</p>

          {sent ? (
            <div className="alert alert-success mt-3" role="alert">
              Check your email for a link to reset your password.
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="form-field">
                <label htmlFor="reset-email">Email address</label>
                <input
                  id="reset-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@ferwafa.rw"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn-ffms btn-ffms-green auth-submit">
                Send reset link
              </button>
            </form>
          )}

          <p className="auth-switch">
            Remembered it? <Link href="/account/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
