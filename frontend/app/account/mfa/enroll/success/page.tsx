"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api/client";
import { roleHomePath } from "@/lib/auth/AuthContext";

export default function MfaEnrollSuccessPage() {
  const router = useRouter();
  useEffect(() => { apiFetch<{ role: string }>("/api/auth/me").then(me => router.replace(roleHomePath(me.role))).catch(() => router.replace("/account/login")); }, [router]);
  return <main className="auth-shell"><section className="auth-form-panel"><div className="auth-card"><h1>MFA enabled</h1><p>Opening your workspace…</p></div></section></main>;
}
