/**
 * Root URL for the Laravel API (ends with /api/v1).
 * In production builds, env values that still point to localhost are ignored
 * so a bad local .env file cannot be shipped to cPanel by mistake.
 */
const PRODUCTION_DEFAULT = 'https://api.hananeelpastry.com/api/v1';
const DEV_DEFAULT = 'http://localhost:3001/api/v1';

export function getViteApiUrl(): string {
  const fromEnv = (import.meta.env.VITE_API_URL ?? '').trim();
  if (import.meta.env.DEV) {
    return fromEnv || DEV_DEFAULT;
  }
  if (fromEnv && !/\b(localhost|127\.0\.0\.1)\b/i.test(fromEnv)) {
    return fromEnv;
  }
  return PRODUCTION_DEFAULT;
}
