"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { useRouter } from "next/navigation";
import { authApi, MfaEnrollment } from "@/lib/api/auth";
import { tokenStore } from "@/lib/auth/tokenStore";
import { apiFetch } from "@/lib/api/client";
import { roleHomePath } from "@/lib/auth/AuthContext";
import { AuthVisual } from "@/components/AuthVisual";

const DIGITS = 6;

const STEPS = ["Scan QR code", "Enter first code", "Done"];

export default function MfaEnrollPage() {
  const router = useRouter();
  const [setup, setSetup]   = useState<MfaEnrollment | null>(null);
  const [step, setStep]     = useState(0);
  const [digits, setDigits] = useState<string[]>(Array(DIGITS).fill(""));
  const [error, setError]   = useState("");
  const [busy, setBusy]     = useState(false);
  const [copied, setCopied] = useState(false);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const started = useRef(false);

  const code = digits.join("");

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    authApi.beginMfaEnrollment()
      .then(setSetup)
      .catch((err) => setError(err instanceof Error ? err.message : "Could not start enrollment."));
  }, []);

  function handleDigit(i: number, val: string) {
    const ch = val.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[i] = ch;
    setDigits(next);
    if (ch && i < DIGITS - 1) inputs.current[i + 1]?.focus();
  }

  function handleKeyDown(i: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !digits[i] && i > 0) inputs.current[i - 1]?.focus();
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

  function copySecret() {
    if (!setup) return;
    navigator.clipboard.writeText(setup.secret).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (code.length < DIGITS) return;
    setBusy(true); setError("");
    try {
      const tokens = await authApi.verifyMfaEnrollment(code);
      tokenStore.setTokens(tokens.accessToken, tokens.accessTokenExpiresAt, tokens.refreshToken);
      const me = await apiFetch<{ role: string }>("/api/auth/me");
      router.replace(roleHomePath(me.role));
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
        <div className="auth-card" style={{ maxWidth: 440 }}>

          <h1 style={{ marginBottom: ".25rem" }}>Set up two-factor authentication</h1>
          <p className="auth-card__subtitle">
            Protect your account with an authenticator app like Google Authenticator or Authy.
          </p>

          {/* Step indicator */}
          <div style={{ display: "flex", alignItems: "center", gap: 0, marginBottom: "1.5rem" }}>
            {STEPS.map((label, i) => (
              <div key={label} style={{ display: "flex", alignItems: "center", flex: i < STEPS.length - 1 ? 1 : "none" }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: ".2rem" }}>
                  <span style={{
                    display: "grid", placeItems: "center",
                    width: "1.75rem", height: "1.75rem", borderRadius: "50%",
                    background: i <= step ? "var(--ffms-green)" : "var(--ffms-line)",
                    color: i <= step ? "white" : "var(--ffms-muted)",
                    fontSize: ".72rem", fontWeight: 700,
                    transition: "background .2s",
                  }}>
                    {i < step ? "✓" : i + 1}
                  </span>
                  <span style={{ fontSize: ".68rem", color: i === step ? "var(--ffms-ink)" : "var(--ffms-muted)", fontWeight: i === step ? 600 : 400, whiteSpace: "nowrap" }}>
                    {label}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div style={{ flex: 1, height: 2, background: i < step ? "var(--ffms-green)" : "var(--ffms-line)", margin: "0 .4rem", marginBottom: "1.1rem", transition: "background .2s" }} />
                )}
              </div>
            ))}
          </div>

          {!setup ? (
            <div style={{ textAlign: "center", padding: "2rem 0", color: "var(--ffms-muted)" }}>
              <p role="status">Preparing authenticator setup…</p>
            </div>
          ) : (
            <form onSubmit={submit}>
              {/* Step 0: QR code */}
              <div style={{
                padding: "1.25rem",
                border: "1px solid var(--ffms-line)",
                borderRadius: "var(--ffms-radius)",
                background: "var(--ffms-white)",
                marginBottom: "1.25rem",
              }}>
                <p style={{ margin: "0 0 .75rem", fontSize: ".85rem", fontWeight: 600, color: "var(--ffms-ink)" }}>
                  1. Scan this QR code with your authenticator app
                </p>
                <div style={{ display: "flex", justifyContent: "center", padding: "1rem", background: "white", borderRadius: "var(--ffms-radius-sm)", border: "1px solid var(--ffms-line)" }}>
                  <QRCodeSVG value={setup.provisioningUri} size={180} />
                </div>

                <p style={{ margin: ".75rem 0 .4rem", fontSize: ".82rem", color: "var(--ffms-muted)" }}>
                  Can&apos;t scan? Enter this key manually:
                </p>
                <div style={{ display: "flex", alignItems: "center", gap: ".5rem" }}>
                  <code style={{
                    flex: 1, padding: ".45rem .65rem",
                    background: "var(--ffms-surface)",
                    border: "1px solid var(--ffms-line)",
                    borderRadius: "var(--ffms-radius-sm)",
                    fontSize: ".8rem", letterSpacing: ".08em",
                    wordBreak: "break-all",
                  }}>
                    {setup.secret}
                  </code>
                  <button
                    type="button"
                    onClick={copySecret}
                    style={{
                      flexShrink: 0, padding: ".45rem .75rem",
                      border: "1px solid var(--ffms-line)",
                      borderRadius: "var(--ffms-radius-sm)",
                      background: copied ? "color-mix(in srgb, var(--ffms-green) 10%, white)" : "var(--ffms-white)",
                      color: copied ? "var(--ffms-green)" : "var(--ffms-muted)",
                      fontSize: ".78rem", fontWeight: 600, cursor: "pointer",
                    }}
                  >
                    {copied ? "Copied!" : "Copy"}
                  </button>
                </div>
              </div>

              {/* Step 1: Enter code */}
              <div style={{
                padding: "1.25rem",
                border: "1px solid var(--ffms-line)",
                borderRadius: "var(--ffms-radius)",
                background: "var(--ffms-white)",
                marginBottom: "1.25rem",
              }}>
                <p style={{ margin: "0 0 .75rem", fontSize: ".85rem", fontWeight: 600, color: "var(--ffms-ink)" }}>
                  2. Enter the first 6-digit code to confirm
                </p>
                <div style={{ display: "flex", gap: ".4rem", justifyContent: "center" }} onPaste={handlePaste}>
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
                        width: "2.75rem", height: "3.25rem",
                        textAlign: "center",
                        fontFamily: "var(--ffms-font-display)",
                        fontSize: "1.4rem", fontWeight: 700,
                        border: `2px solid ${d ? "var(--ffms-green)" : "var(--ffms-line)"}`,
                        borderRadius: "var(--ffms-radius)",
                        background: d ? "color-mix(in srgb, var(--ffms-green) 6%, white)" : "var(--ffms-surface)",
                        color: "var(--ffms-ink)",
                        outline: "none",
                        transition: "border-color .15s, background .15s",
                      }}
                    />
                  ))}
                </div>
              </div>

              {error && (
                <p role="alert" style={{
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
                {busy ? "Verifying…" : "Enable two-factor authentication"}
              </button>

              <button
                type="button"
                className="btn-ffms btn-ffms-outline auth-submit"
                style={{ marginTop: ".6rem" }}
                onClick={() => router.back()}
              >
                Back
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
