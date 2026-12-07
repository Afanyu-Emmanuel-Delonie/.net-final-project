"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@/lib/api/auth";
import { apiFetch } from "@/lib/api/client";
import { roleHomePath } from "@/lib/auth/AuthContext";
import { tokenStore } from "@/lib/auth/tokenStore";

export default function MfaPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true); setError("");
    const challenge = sessionStorage.getItem("ffms-mfa-challenge");
    if (!challenge) { setError("Sign-in expired. Please log in again."); setBusy(false); return; }
    try {
      const tokens = await authApi.verifyMfa(challenge, code);
      sessionStorage.removeItem("ffms-mfa-challenge");
      tokenStore.setTokens(tokens.accessToken, tokens.accessTokenExpiresAt, tokens.refreshToken);
      const me = await apiFetch<{ role: string }>("/api/auth/me");
      router.push(tokens.mfaEnrollmentRequired ? "/account/mfa/enroll" : roleHomePath(me.role));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not verify the code.");
    } finally { setBusy(false); }
  }

  return <main className="auth-shell"><section className="auth-form-panel"><div className="auth-card">
    <h1>Authenticator code</h1><p>Enter the current six-digit code from your authenticator app.</p>
    <form onSubmit={submit}><div className="form-field"><label htmlFor="code">6-digit code</label>
      <input id="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={e => setCode(e.target.value)} />
    </div>{error && <p className="auth-error" role="alert">{error}</p>}
      <button className="btn-ffms btn-ffms-green auth-submit" disabled={busy}>{busy ? "Checking…" : "Verify and sign in"}</button>
    </form>
  </div></section></main>;
}
