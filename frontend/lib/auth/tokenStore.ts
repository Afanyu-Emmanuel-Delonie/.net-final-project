const REFRESH_KEY = "ffms_refresh_token";

let accessToken: string | null = null;
let accessExpiresAt: number | null = null;

function isBrowser() {
  return typeof window !== "undefined";
}

export const tokenStore = {
  getAccessToken(): string | null {
    return accessToken;
  },

  getRefreshToken(): string | null {
    if (!isBrowser()) return null;
    return localStorage.getItem(REFRESH_KEY);
  },

  isAccessTokenExpired(): boolean {
    if (!accessExpiresAt) return true;
    return Date.now() >= accessExpiresAt - 5000;
  },

  setTokens(accessTok: string, accessExpiresAtIso: string, refreshTok: string) {
    accessToken = accessTok;
    accessExpiresAt = new Date(accessExpiresAtIso).getTime();
    if (isBrowser()) {
      localStorage.setItem(REFRESH_KEY, refreshTok);
    }
  },

  clear() {
    accessToken = null;
    accessExpiresAt = null;
    if (isBrowser()) {
      localStorage.removeItem(REFRESH_KEY);
    }
  },
};
