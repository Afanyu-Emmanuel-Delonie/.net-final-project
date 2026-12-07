import { apiFetch } from "@/lib/api/client";

export interface MfaChallenge { mfaRequired: true; challengeToken: string }
export interface MfaEnrollment { secret: string; provisioningUri: string }

export const authApi = {
  verifyMfa: (challengeToken: string, code: string) =>
    apiFetch<{ accessToken: string; accessTokenExpiresAt: string; refreshToken: string; mfaEnrollmentRequired: boolean }>(
      "/api/auth/mfa/verify", { method: "POST", body: { challengeToken, code }, auth: false },
    ),
  beginMfaEnrollment: () => apiFetch<MfaEnrollment>("/api/auth/mfa/enroll", { method: "POST", body: {} }),
  verifyMfaEnrollment: (code: string) =>
    apiFetch<{ accessToken: string; accessTokenExpiresAt: string; refreshToken: string }>("/api/auth/mfa/enroll/verify", { method: "POST", body: { code } }),
};
