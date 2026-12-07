"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AuthVisual } from "@/components/AuthVisual";
import { PasswordInput } from "@/components/PasswordInput";
import { apiFetch, ApiError } from "@/lib/api/client";

type Step = "email" | "otp" | "password" | "done";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await apiFetch("/api/auth/forgot-password", {
        method: "POST",
        body: { email },
        auth: false,
      });
      // Always advance — backend never reveals whether email exists
      setStep("otp");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    // Verify OTP exists before asking for password — we do a dry-run by just advancing;
    // actual verification happens on reset. For UX, just move to password step.
    setStep("password");
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) { setError("Passwords do not match."); return; }
    setError("");
    setLoading(true);
    try {
      await apiFetch("/api/auth/reset-password", {
        method: "POST",
        body: { email, code: otp, newPassword: password },
        auth: false,
      });
      setStep("done");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <AuthVisual quote="The table updates itself." />
      <div className="auth-form-panel">
        <div className="auth-card">
          <Link className="auth-back" href="/account/login">← Back to sign in</Link>
          <h1>Reset your password</h1>

          {step === "email" && (
            <>
              <p className="auth-card__subtitle">Enter your email and we&apos;ll send a one-time code.</p>
              <form onSubmit={handleEmailSubmit}>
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
                {error && <p className="text-danger small mb-2">{error}</p>}
                <button type="submit" className="btn-ffms btn-ffms-green auth-submit" disabled={loading}>
                  {loading ? "Sending…" : "Send code"}
                </button>
              </form>
            </>
          )}

          {step === "otp" && (
            <>
              <p className="auth-card__subtitle">Enter the 6-digit code sent to <strong>{email}</strong>.</p>
              <form onSubmit={handleOtpSubmit}>
                <div className="form-field">
                  <label htmlFor="reset-otp">One-time code</label>
                  <input
                    id="reset-otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="123456"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn-ffms btn-ffms-green auth-submit">Continue</button>
              </form>
              <p className="auth-note">Didn&apos;t receive a code?{" "}<button className="btn-link" onClick={() => setStep("email")}>Resend</button></p>
            </>
          )}

          {step === "password" && (
            <>
              <p className="auth-card__subtitle">Choose a new password for your account.</p>
              <form onSubmit={handlePasswordSubmit}>
                <div className="form-field">
                  <label htmlFor="reset-password">New password</label>
                  <PasswordInput
                    id="reset-password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="reset-confirm">Confirm password</label>
                  <PasswordInput
                    id="reset-confirm"
                    autoComplete="new-password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    required
                  />
                </div>
                {error && <p className="text-danger small mb-2">{error}</p>}
                <button type="submit" className="btn-ffms btn-ffms-green auth-submit" disabled={loading}>
                  {loading ? "Resetting…" : "Reset password"}
                </button>
              </form>
            </>
          )}

          {step === "done" && (
            <div className="alert alert-success mt-3" role="alert">
              Your password has been reset. <Link href="/account/login">Sign in</Link>
            </div>
          )}

          {step !== "done" && (
            <p className="auth-switch">Remembered it? <Link href="/account/login">Sign in</Link></p>
          )}
        </div>
      </div>
    </div>
  );
}
