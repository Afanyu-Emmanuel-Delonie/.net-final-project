import type { NextConfig } from "next";

// The browser always calls the API on the frontend's own origin (/api/...), and Next.js
// forwards those requests to the backend. This avoids CORS and mixed-content problems
// (the MonsterASP free site is HTTP-only until HTTPS is activated by their support).
// API_INTERNAL_URL is the backend's address, e.g. http://ffms.runasp.net in production;
// it defaults to the local backend for `next dev`.
const apiInternalUrl = (process.env.API_INTERNAL_URL ?? "http://localhost:8080").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${apiInternalUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
