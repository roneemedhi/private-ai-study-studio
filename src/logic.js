// Pure numeric logic, shared by the UI and node --test.
export const MAX_INPUT = 1000000;
export function clampNumber(value, min = 0, max = MAX_INPUT) {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}
// Percentage that can never be NaN, Infinity or outside 0..100.
export function safePercent(score, total) {
  const t = clampNumber(total);
  if (t <= 0) return 0;
  const s = clampNumber(score, 0, t);
  return Math.round((s / t) * 100);
}
export function sanitizeSession(session) {
  const s = session && typeof session === 'object' ? session : {};
  const total = Math.round(clampNumber(s.total));
  return { id: typeof s.id === 'string' ? s.id : 'session',
           startedAt: Number.isFinite(Number(s.startedAt)) ? Number(s.startedAt) : 0,
           results: Array.isArray(s.results) ? s.results.slice(0, 10000) : [],
           score: Math.round(clampNumber(s.score, 0, total)), total };
}
export function clampText(value, max = MAX_INPUT) {
  return typeof value === 'string' ? value.slice(0, max) : '';
}
