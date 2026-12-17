/**
 * Normalizes VITE_API_BASE_URL for local Vite proxy ("/api") or deployed
 * backend URLs (automatically ensuring an "/api" suffix when a full origin is given).
 */
export function resolveApiBase(rawValue = import.meta.env?.VITE_API_BASE_URL) {
  const trimmed = String(rawValue || '').trim().replace(/\/+$/, '');
  if (!trimmed) return '/api';
  if (/^https?:\/\//i.test(trimmed) && !trimmed.endsWith('/api')) {
    return `${trimmed}/api`;
  }
  return trimmed;
}
