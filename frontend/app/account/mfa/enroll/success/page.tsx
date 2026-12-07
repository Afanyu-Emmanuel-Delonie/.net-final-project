"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api/client";
import { roleHomePath } from "@/lib/auth/AuthContext";
import { AuthVisual } from "@/components/AuthVisual";

function IconShieldCheck() {
  return (
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--ffms-green)" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 2L4 6v6c0 5 3.6 9.3 8 10.3C16.4 21.3 20 17 20 12V6L12 2z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  );
}

export default function MfaEnrollSuccessPage() {
  const router = useRouter();

  useEffect(() => {
    const t = setTimeout(() => {
      apiFetch<{ role: string }>("/api/auth/me")
        .then((me) => router.replace(roleHomePath(me.role)))
        .catch(() => router.replace("/account/login"));
    }, 1800);
    return () => clearTimeout(t);
  }, [router]);

  return (
    <div className="auth-shell">
      <AuthVisual quote="Every club, player and match in Rwandan football, in one place." />
      <div className="auth-form-panel">
        <div className="auth-card" style={{ textAlign: "center" }}>
          <div style={{
            display: "grid", placeItems: "center",
            width: "5rem", height: "5rem", borderRadius: "50%",
            background: "color-mix(in srgb, var(--ffms-green) 12%, white)",
            border: "2px solid color-mix(in srgb, var(--ffms-green) 30%, transparent)",
            margin: "0 auto 1.25rem",
          }}>
            <IconShieldCheck />
          </div>

          <h1 style={{ marginBottom: ".4rem" }}>Two-factor authentication enabled</h1>
          <p style={{ color: "var(--ffms-muted)", fontSize: ".92rem", marginBottom: "1.5rem" }}>
            Your account is now protected. You&apos;ll need your authenticator app each time you sign in.
          </p>

          <div style={{
            display: "flex", alignItems: "center", justifyContent: "center", gap: ".5rem",
            color: "var(--ffms-muted)", fontSize: ".85rem",
          }}>
            <span style={{
              display: "inline-block", width: ".65rem", height: ".65rem",
              borderRadius: "50%", background: "var(--ffms-green)",
              animation: "mfa-pulse 1.2s ease-in-out infinite",
            }} />
            Opening your workspace…
          </div>

          <style>{`
            @keyframes mfa-pulse {
              0%, 100% { opacity: 1; transform: scale(1); }
              50% { opacity: .4; transform: scale(.8); }
            }
          `}</style>
        </div>
      </div>
    </div>
  );
}
