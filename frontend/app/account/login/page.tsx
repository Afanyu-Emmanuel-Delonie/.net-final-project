"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthVisual } from "@/components/AuthVisual";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In demo mode or if email matched, route to appropriate dashboard:
    if (email.includes("ferwafa") || email.includes("admin")) {
      router.push("/admin/dashboard");
    } else if (email.includes("rpl") || email.includes("league")) {
      router.push("/league/dashboard");
    } else if (email.includes("referee")) {
      router.push("/referee-manager/dashboard");
    } else if (email.includes("rayon") || email.includes("club") || email.includes("apr")) {
      router.push("/club/dashboard");
    } else {
      router.push("/admin/dashboard");
    }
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
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div className="auth-row-split">
              <label className="auth-check">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />{" "}
                Remember me
              </label>
              <Link href="/account/forgot-password">Forgot password?</Link>
            </div>
            <button type="submit" className="btn-ffms btn-ffms-green auth-submit">
              Sign in
            </button>
          </form>

          <p className="auth-switch">
            Need an account? <Link href="/account/register">Request staff access</Link>
          </p>

          <div className="demo-accounts">
            <p className="demo-accounts__title">Demo accounts</p>
            <p className="demo-accounts__hint">
              This prototype has no real sign-in yet — jump straight into a role to see its workspace.
            </p>

            <div className="demo-account">
              <span className="demo-avatar" aria-hidden="true">
                JN
              </span>
              <span className="demo-account__body">
                <strong>Jean Claude Niyonzima</strong>
                <small>Federation admin</small>
              </span>
              <Link className="btn-ffms btn-ffms-outline" href="/admin/dashboard">
                Continue
              </Link>
            </div>

            <div className="demo-account">
              <span className="demo-avatar" aria-hidden="true">
                AU
              </span>
              <span className="demo-account__body">
                <strong>Alice Uwase</strong>
                <small>League manager</small>
              </span>
              <Link className="btn-ffms btn-ffms-outline" href="/league/dashboard">
                Continue
              </Link>
            </div>

            <div className="demo-account">
              <span className="demo-avatar" aria-hidden="true">
                DU
              </span>
              <span className="demo-account__body">
                <strong>Diane Uwimana</strong>
                <small>Club manager, Rayon Sports</small>
              </span>
              <Link className="btn-ffms btn-ffms-outline" href="/club/dashboard">
                Continue
              </Link>
            </div>

            <div className="demo-account">
              <span className="demo-avatar" aria-hidden="true">
                PS
              </span>
              <span className="demo-account__body">
                <strong>Patrick Sendegeya</strong>
                <small>Referee manager</small>
              </span>
              <Link className="btn-ffms btn-ffms-outline" href="/referee-manager/dashboard">
                Continue
              </Link>
            </div>

            <div className="demo-account">
              <span className="demo-avatar" aria-hidden="true">
                ST
              </span>
              <span className="demo-account__body">
                <strong>Operations Staff</strong>
                <small>General operations &amp; match reporting</small>
              </span>
              <Link className="btn-ffms btn-ffms-outline" href="/staff/dashboard">
                Continue
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
