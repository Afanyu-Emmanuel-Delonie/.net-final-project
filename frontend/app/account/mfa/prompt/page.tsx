"use client";

import { useRouter } from "next/navigation";
import { roleHomePath, useAuth } from "@/lib/auth/AuthContext";
import { AuthVisual } from "@/components/AuthVisual";

function IconShield() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--ffms-green)" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 2L4 6v6c0 5 3.6 9.3 8 10.3C16.4 21.3 20 17 20 12V6L12 2z" />
    </svg>
  );
}

function IconCheck() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--ffms-green)" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5L9.5 17 19 7" />
    </svg>
  );
}

const BENEFITS = [
  "Blocks unauthorised access even if your password is compromised",
  "Required for all federation and club admin accounts",
  "Takes less than two minutes to set up",
];

export default function MfaPromptPage() {
  const router = useRouter();
  const { user } = useAuth();

  return (
    <div className="auth-shell">
      <AuthVisual quote="Every club, player and match in Rwandan football, in one place." />
      <div className="auth-form-panel">
        <div className="auth-card">

          {/* Icon + heading */}
          <div style={{ display: "flex", alignItems: "center", gap: ".75rem", marginBottom: "1rem" }}>
            <span style={{
              display: "grid", placeItems: "center",
              width: "3rem", height: "3rem", borderRadius: "50%", flexShrink: 0,
              background: "color-mix(in srgb, var(--ffms-green) 12%, white)",
              border: "1.5px solid color-mix(in srgb, var(--ffms-green) 25%, transparent)",
            }}>
              <IconShield />
            </span>
            <div>
              <h1 style={{ margin: 0, fontSize: "1.4rem" }}>Protect your account</h1>
              <p style={{ margin: 0, color: "var(--ffms-muted)", fontSize: ".88rem" }}>
                Add two-factor authentication for extra security.
              </p>
            </div>
          </div>

          {/* Benefits */}
          <ul style={{ listStyle: "none", padding: 0, margin: "0 0 1.5rem", display: "grid", gap: ".6rem" }}>
            {BENEFITS.map((b) => (
              <li key={b} style={{ display: "flex", alignItems: "flex-start", gap: ".6rem", fontSize: ".88rem", color: "var(--ffms-ink)" }}>
                <span style={{
                  display: "grid", placeItems: "center", flexShrink: 0,
                  width: "1.3rem", height: "1.3rem", borderRadius: "50%", marginTop: ".05rem",
                  background: "color-mix(in srgb, var(--ffms-green) 12%, white)",
                }}>
                  <IconCheck />
                </span>
                {b}
              </li>
            ))}
          </ul>

          {/* Recommended badge */}
          <div style={{
            display: "flex", alignItems: "center", gap: ".5rem",
            padding: ".65rem .85rem", marginBottom: "1.25rem",
            borderRadius: "var(--ffms-radius-sm)",
            background: "color-mix(in srgb, var(--ffms-green) 8%, white)",
            border: "1px solid color-mix(in srgb, var(--ffms-green) 22%, transparent)",
            fontSize: ".82rem", color: "var(--ffms-green-dark)",
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" />
            </svg>
            Recommended — works with Google Authenticator, Authy, and any TOTP app.
          </div>

          <button
            type="button"
            className="btn-ffms btn-ffms-green auth-submit"
            onClick={() => router.push("/account/mfa/enroll")}
          >
            Set up two-factor authentication
          </button>

          <button
            type="button"
            className="btn-ffms btn-ffms-outline auth-submit"
            style={{ marginTop: ".6rem" }}
            onClick={() => router.push(roleHomePath(user?.role ?? ""))}
          >
            Skip for now
          </button>

          <p style={{ marginTop: ".75rem", textAlign: "center", color: "var(--ffms-muted)", fontSize: ".78rem" }}>
            You can enable this later from your account settings.
          </p>
        </div>
      </div>
    </div>
  );
}
