"use client";

import { FormEvent, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authApi } from "@/lib/api/auth";
import { apiFetch } from "@/lib/api/client";
import { roleHomePath } from "@/lib/auth/AuthContext";
import { tokenStore } from "@/lib/auth/tokenStore";
import { AuthVisual } from "@/components/AuthVisual";

function ShieldIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--ffms-green)" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 2L4 6v6c0 5 3.6 9.3 8 10.3C16.4 21.3 20 17 20 12V6L12 2z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  );
}

const DIGITS = 6;

export default function MfaPage() {
  const router = useRouter();
  const [digits, setDigits] = useState<string[]>(Array(DIGITS).fill(""));
  const [error, setError]   = useState("");
  const [busy, setBusy]     = useState(false);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  const code = digits.join("");

  function handleDigit(i: number, val: string) {
    const ch = val.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[i] = ch;
    setDigits(next);
    if (ch && i < DIGITS - 1) inputs.current[i + 1]?.focus();
  }

  function handleKeyDown(i: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !digits[i] && i > 0) {
      inputs.current[i - 1]?.focus();
    }
  }

  function handlePaste(e: React.ClipboardEvent) {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, DIGITS);
    if (!pasted) return;
    e.preventDefault();
    const next = Array(DIGITS).fill("");
    pasted.split("").forEach((c, i) => { next[i] = c; });
    setDigits(next);
    inputs.current[Math.min(pasted.length, DIGITS - 1)]?.focus();
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (code.length < DIGITS) return;
    setBusy(true); setError("");
    const challenge = sessionStorage.getItem("ffms-mfa-challenge");
    if (!challenge) { setError("Sign-in session expired. Please log in again."); setBusy(false); return; }
    try {
      const tokens = await authApi.verifyMfa(challenge, code);
      sessionStorage.removeItem("ffms-mfa-challenge");
      tokenStore.setTokens(tokens.accessToken, tokens.accessTokenExpiresAt, tokens.refreshToken);
      const me = await apiFetch<{ role: string }>("/api/auth/me");
      router.push(tokens.mfaEnrollmentRequired ? "/account/mfa/enroll" : roleHomePath(me.role));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not verify the code.");
      setDigits(Array(DIGITS).fill(""));
      inputs.current[0]?.focus();
    } finally { setBusy(false); }
  }

  return (
    <div className="auth-shell">
      <AuthVisual quote="Every club, player and match in Rwandan football, in one place." />
      <div className="auth-form-panel">
        <div className="auth-card">
          <Link className="auth-back" href="/account/login">← Back to sign in</Link>

          <div style={{ display: "flex", alignItems: "center", gap: ".75rem", marginBottom: "1rem" }}>
            <span style={{
              display: "grid", placeItems: "center",
              width: "3rem", height: "3rem", borderRadius: "50%",
              background: "color-mix(in srgb, var(--ffms-green) 12%, white)",
              border: "1.5px solid color-mix(in srgb, var(--ffms-green) 25%, transparent)",
              flexShrink: 0,
            }}>
              <ShieldIcon />
            </span>
            <div>
              <h1 style={{ margin: 0, fontSize: "1.4rem" }}>Two-factor authentication</h1>
              <p style={{ margin: 0, color: "var(--ffms-muted)", fontSize: ".88rem" }}>
                Enter the 6-digit code from your authenticator app.
              </p>
            </div>
          </div>

          <form onSubmit={submit}>
            {/* OTP digit boxes */}
            <div style={{ display: "flex", gap: ".5rem", justifyContent: "center", margin: "1.5rem 0" }} onPaste={handlePaste}>
              {digits.map((d, i) => (
                <input
                  key={i}
                  ref={(el) => { inputs.current[i] = el; }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={d}
                  onChange={(e) => handleDigit(i, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(i, e)}
                  aria-label={`Digit ${i + 1}`}
                  style={{
                    width: "3rem", height: "3.5rem",
                    textAlign: "center",
                    fontFamily: "var(--ffms-font-display)",
                    fontSize: "1.5rem", fontWeight: 700,
                    border: `2px solid ${d ? "var(--ffms-green)" : "var(--ffms-line)"}`,
                    borderRadius: "var(--ffms-radius)",
                    background: d ? "color-mix(in srgb, var(--ffms-green) 6%, white)" : "var(--ffms-white)",
                    color: "var(--ffms-ink)",
                    outline: "none",
                    transition: "border-color .15s, background .15s",
                  }}
                />
              ))}
            </div>

            {error && (
              <p className="auth-error" role="alert" style={{
                color: "var(--bs-danger)", fontSize: ".85rem",
                textAlign: "center", margin: "0 0 1rem",
                padding: ".6rem .75rem",
                background: "color-mix(in srgb, var(--bs-danger) 8%, white)",
                borderRadius: "var(--ffms-radius-sm)",
                border: "1px solid color-mix(in srgb, var(--bs-danger) 20%, transparent)",
              }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              className="btn-ffms btn-ffms-green auth-submit"
              disabled={busy || code.length < DIGITS}
            >
              {busy ? "Verifying…" : "Verify and sign in"}
            </button>
          </form>

          <p style={{ marginTop: "1.25rem", textAlign: "center", color: "var(--ffms-muted)", fontSize: ".82rem" }}>
            Lost access to your authenticator?{" "}
            <Link href="/account/forgot-password" style={{ color: "var(--ffms-green)", fontWeight: 600 }}>
              Contact support
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
