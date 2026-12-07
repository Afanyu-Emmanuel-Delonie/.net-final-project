# Standings load test

`standings.js` (k6) and `standings-load.mjs` (Node.js built-in fetch) send 100% authenticated `GET /api/competition/standings` requests. Defaults are 10 virtual users for 60 seconds, with a one-second pause between requests. The Node runner reads `PERF_*` values from the process environment or the ignored `backend/.env`, and writes the summary plus raw samples to `PERF_RESULT_FILE`.

Run the Node version from the repository root with a seeded API/database and a dedicated authorized test token:

```powershell
$env:PERF_API_BASE_URL = 'https://<deployed-api-host>'
$env:PERF_SEASON_ID = '<seeded-season-guid>'
$env:PERF_ACCESS_TOKEN = '<dedicated-test-access-token>'
$env:PERF_VUS = '10'
$env:PERF_DURATION_SECONDS = '60'
$env:PERF_RESULT_FILE = 'backend/loadtests/results/baseline/standings.json'
node backend/loadtests/standings-load.mjs
```

Alternatively, install k6 and run `standings.js` with the `API_BASE_URL`, `SEASON_ID`, `ACCESS_TOKEN`, and `RESULT_FILE` variables. Baseline and after runs must use the same API host, database snapshot, season, token role, virtual users, and duration. Record the environment and seeded club/season/match counts with the run.
