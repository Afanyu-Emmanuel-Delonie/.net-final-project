"use client";

import { useRouter } from "next/navigation";
import { roleHomePath, useAuth } from "@/lib/auth/AuthContext";

export default function MfaPromptPage() {
  const router = useRouter();
  const { user } = useAuth();

  return (
    <main className="auth-shell">
      <section className="auth-form-panel">
        <div className="auth-card">
          <h1>Protect your account</h1>
          <p className="auth-card__subtitle">
            This account doesn&apos;t have two-factor authentication set up yet. Add an
            authenticator app now for an extra layer of security, or do it later from your
            account settings.
          </p>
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
        </div>
      </section>
    </main>
  );
}
