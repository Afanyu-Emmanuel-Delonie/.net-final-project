"use client";

import { FormEvent, useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { useRouter } from "next/navigation";
import { authApi, MfaEnrollment } from "@/lib/api/auth";
import { tokenStore } from "@/lib/auth/tokenStore";
import { apiFetch } from "@/lib/api/client";
import { roleHomePath } from "@/lib/auth/AuthContext";

export default function MfaEnrollPage() {
  const router = useRouter();
  const [setup, setSetup] = useState<MfaEnrollment | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { authApi.beginMfaEnrollment().then(setSetup).catch(err => setError(err instanceof Error ? err.message : "Could not start enrollment.")); }, []);

  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const tokens = await authApi.verifyMfaEnrollment(code);
      tokenStore.setTokens(tokens.accessToken, tokens.accessTokenExpiresAt, tokens.refreshToken);
      const me = await apiFetch<{ role: string }>("/api/auth/me");
      router.replace(roleHomePath(me.role));
    }
    catch (err) { setError(err instanceof Error ? err.message : "Could not verify the code."); }
    finally { setBusy(false); }
  }

  return <main className="auth-shell"><section className="auth-form-panel"><div className="auth-card">
    <h1>Set up authenticator MFA</h1>
    <p>Scan this QR code in an authenticator app, or enter the secret manually, then enter the code it shows.</p>
    {setup ? <><div style={{ background: "white", display: "inline-block", padding: 12 }}><QRCodeSVG value={setup.provisioningUri} size={190} /></div>
      <p>Manual setup key: <code>{setup.secret}</code></p>
      <form onSubmit={submit}><div className="form-field"><label htmlFor="code">First 6-digit code</label>
        <input id="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={e => setCode(e.target.value)} />
      </div>{error && <p className="auth-error" role="alert">{error}</p>}
        <button className="btn-ffms btn-ffms-green auth-submit" disabled={busy}>{busy ? "Verifying…" : "Enable MFA"}</button>
      </form>
      <button type="button" className="btn-ffms btn-ffms-outline auth-submit" style={{ marginTop: ".6rem" }} onClick={() => router.back()}>Back</button>
      </> : <p role="status">Preparing authenticator setup…</p>}
  </div></section></main>;
}
