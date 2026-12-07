import { tokenStore } from "@/lib/auth/tokenStore";

const API_BASE_URL =
  typeof window === "undefined"
    ? (process.env.API_INTERNAL_URL ?? "http://localhost:8080").replace(/\/+$/, "")
    : "";

export class ApiError extends Error {
  status: number;
  body: unknown;

  constructor(status: number, message: string, body?: unknown) {
    super(message);
    this.status = status;
    this.body = body;
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  /** Attach the access token and auto-refresh on 401. Defaults to true. */
  auth?: boolean;
}

interface RefreshResponse {
  accessToken: string;
  accessTokenExpiresAt: string;
  refreshToken: string;
}

let refreshPromise: Promise<boolean> | null = null;

async function refreshAccessToken(): Promise<boolean> {
  const refreshToken = tokenStore.getRefreshToken();
  if (!refreshToken) return false;

  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) {
      tokenStore.clear();
      return false;
    }
    const data: RefreshResponse = await res.json();
    tokenStore.setTokens(data.accessToken, data.accessTokenExpiresAt, data.refreshToken);
    return true;
  } catch {
    return false;
  }
}

async function ensureFreshToken(): Promise<void> {
  if (tokenStore.getAccessToken() && !tokenStore.isAccessTokenExpired()) return;
  if (!refreshPromise) {
    refreshPromise = refreshAccessToken().finally(() => {
      refreshPromise = null;
    });
  }
  await refreshPromise;
}

export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, auth = true } = options;

  if (auth) {
    await ensureFreshToken();
  }

  const isFormData = body instanceof FormData;
  const headers: Record<string, string> = isFormData ? {} : { "Content-Type": "application/json" };
  const attachAuthHeader = () => {
    if (!auth) return;
    const token = tokenStore.getAccessToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  };
  attachAuthHeader();

  const doFetch = () =>
    fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    });

  let res = await doFetch();

  if (res.status === 401 && auth) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      attachAuthHeader();
      res = await doFetch();
    }
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const contentType = res.headers.get("content-type") ?? "";
  const data = contentType.includes("application/json") ? await res.json().catch(() => null) : null;

  if (!res.ok) {
    const message =
      data && typeof data === "object" && "message" in data
        ? String((data as { message: unknown }).message)
        : res.statusText || `Request failed with status ${res.status}`;
    throw new ApiError(res.status, message, data);
  }

  return data as T;
}

/** Like apiFetch, but for a binary download (e.g. a document) instead of a JSON body. */
export async function apiFetchBlob(path: string): Promise<Blob> {
  await ensureFreshToken();

  const headers: Record<string, string> = {};
  const attachAuthHeader = () => {
    const token = tokenStore.getAccessToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  };
  attachAuthHeader();

  const doFetch = () => fetch(`${API_BASE_URL}${path}`, { headers });

  let res = await doFetch();

  if (res.status === 401) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      attachAuthHeader();
      res = await doFetch();
    }
  }

  if (!res.ok) {
    throw new ApiError(res.status, res.statusText || `Request failed with status ${res.status}`);
  }

  return res.blob();
}
