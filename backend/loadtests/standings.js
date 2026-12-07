import http from 'k6/http';
import { check, sleep } from 'k6';

const api = (__ENV.API_BASE_URL || 'http://localhost:8080').replace(/\/$/, '');
const seasonId = __ENV.SEASON_ID;
const token = __ENV.ACCESS_TOKEN;

export const options = {
  vus: Number(__ENV.VUS || 10),
  duration: __ENV.DURATION || '60s',
  thresholds: { http_req_failed: ['rate<0.01'] },
};

export default function () {
  if (!seasonId || !token) throw new Error('Set SEASON_ID and ACCESS_TOKEN for an authorized standings request.');
  const response = http.get(`${api}/api/competition/standings?seasonId=${encodeURIComponent(seasonId)}`, {
    headers: { Authorization: `Bearer ${token}` },
    tags: { endpoint: 'competition-standings' },
  });
  check(response, { 'standings returns 200': (r) => r.status === 200 });
  sleep(1);
}

export function handleSummary(data) {
  const target = __ENV.RESULT_FILE || 'standings-summary.json';
  return { [target]: JSON.stringify(data, null, 2) };
}
