import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { performance } from "node:perf_hooks";

// Read optional PERF_* values from the ignored backend/.env without printing them.
const envFile = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.env");
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (match && !match[1].startsWith("#") && process.env[match[1]] === undefined) {
      process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, "");
    }
  }
}

const apiBase = (process.env.PERF_API_BASE_URL || "").replace(/\/$/, "");
const seasonId = process.env.PERF_SEASON_ID;
const accessToken = process.env.PERF_ACCESS_TOKEN;
const vus = Number(process.env.PERF_VUS || 10);
const durationSeconds = Number(process.env.PERF_DURATION_SECONDS || 60);
const thinkTimeMs = Number(process.env.PERF_THINK_TIME_MS || 1000);
const resultFile = process.env.PERF_RESULT_FILE;

if (!apiBase || !seasonId || !accessToken) {
  throw new Error("Set PERF_API_BASE_URL, PERF_SEASON_ID, and PERF_ACCESS_TOKEN in the process environment or ignored backend/.env.");
}
if (!Number.isInteger(vus) || vus < 1 || !Number.isFinite(durationSeconds) || durationSeconds <= 0) {
  throw new Error("PERF_VUS must be a positive integer and PERF_DURATION_SECONDS must be positive.");
}

const target = `${apiBase}/api/competition/standings?seasonId=${encodeURIComponent(seasonId)}`;
const start = performance.now();
const deadline = start + durationSeconds * 1000;
const samples = [];
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function worker() {
  while (performance.now() < deadline) {
    const requestStart = performance.now();
    let status = 0;
    let error = null;
    try {
      const response = await fetch(target, {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: AbortSignal.timeout(10000),
      });
      status = response.status;
      await response.arrayBuffer();
      if (!response.ok) error = `HTTP ${response.status}`;
    } catch (err) {
      error = err instanceof Error ? err.name : "request-error";
    }
    samples.push({ durationMs: performance.now() - requestStart, status, error });
    if (thinkTimeMs > 0) await pause(thinkTimeMs);
  }
}

await Promise.all(Array.from({ length: vus }, () => worker()));
const elapsedSeconds = (performance.now() - start) / 1000;
const ordered = samples.map((sample) => sample.durationMs).sort((a, b) => a - b);
const percentile = (p) => ordered.length ? ordered[Math.min(ordered.length - 1, Math.ceil(p * ordered.length) - 1)] : null;
const failed = samples.filter((sample) => sample.error !== null).length;
const summary = {
  environment: {
    apiHost: new URL(apiBase).host,
    platform: `${process.platform} ${process.arch}`,
    node: process.version,
    clubs: process.env.PERF_CLUB_COUNT ? Number(process.env.PERF_CLUB_COUNT) : null,
    seasons: process.env.PERF_SEASON_COUNT ? Number(process.env.PERF_SEASON_COUNT) : null,
    matches: process.env.PERF_MATCH_COUNT ? Number(process.env.PERF_MATCH_COUNT) : null,
  },
  workload: {
    endpoint: "GET /api/competition/standings",
    mix: "100% standings GET",
    virtualUsers: vus,
    durationSeconds: elapsedSeconds,
    thinkTimeMs,
  },
  results: {
    requests: samples.length,
    requestsPerSecond: samples.length / elapsedSeconds,
    errorRate: samples.length ? failed / samples.length : null,
    p50Ms: percentile(0.50),
    p95Ms: percentile(0.95),
    p99Ms: percentile(0.99),
  },
  samples,
};

const json = JSON.stringify(summary, null, 2);
if (resultFile) {
  const destination = path.resolve(resultFile);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, json);
}
process.stdout.write(`${JSON.stringify({ ...summary, samples: undefined }, null, 2)}\n`);
