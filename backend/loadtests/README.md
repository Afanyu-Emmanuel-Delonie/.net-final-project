# Standings load test

`standings.js` sends 100% authenticated `GET /api/competition/standings` requests. Defaults are 10 virtual users for 60 seconds, with a one-second pause between requests. Override with `VUS`, `DURATION`, `API_BASE_URL`, `SEASON_ID`, and `ACCESS_TOKEN` environment variables. The JSON summary includes p95 request duration, request rate, and failure rate.

Run from this directory with k6 installed and a seeded API/database:

```powershell
$env:API_BASE_URL = 'http://localhost:8080'
$env:SEASON_ID = '<seeded-season-guid>'
$env:ACCESS_TOKEN = '<access-token-with-authenticated-role>'
$env:RESULT_FILE = 'results/baseline/standings.json'
k6 run standings.js
```

Baseline and after runs must use the same API host, database snapshot, season, token role, virtual users, and duration. This checkout does not include a runnable SQL Server dataset or k6 binary, so no measurements are committed yet; do not treat the JSON summary paths as measured evidence until both runs exist.
