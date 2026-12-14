import type { Context } from 'hono';
import { loadEnv } from '../../config/env';

// Split mode: the member site (FRONTEND_ORIGIN) and the admin backoffice (ADMIN_ORIGIN) are two domains that both
// reach this one API through their own reverse proxy. The domain a request came through is read from the Host
// header, which the proxy sets from the domain the browser asked for (see deploy/nginx.conf).
// Without ADMIN_ORIGIN nothing here applies and the API behaves as a single-domain site.
export type Surface = 'member' | 'admin' | 'unknown';

export const splitMode = () => Boolean(loadEnv().ADMIN_ORIGIN);

const hostOf = (origin: string) => new URL(origin).host.toLowerCase();

export function requestSurface(c: Context, memberOrigin = loadEnv().FRONTEND_ORIGIN): Surface {
  const { ADMIN_ORIGIN } = loadEnv();
  if (!ADMIN_ORIGIN) return 'member';
  const host = (c.req.header('host') ?? new URL(c.req.url).host).toLowerCase();
  if (host === hostOf(ADMIN_ORIGIN)) return 'admin';
  if (host === hostOf(memberOrigin)) return 'member';
  return 'unknown';
}

// The only browser origin allowed to call the API through this surface (CORS and CSRF).
export function surfaceOrigin(c: Context, memberOrigin = loadEnv().FRONTEND_ORIGIN) {
  const surface = requestSurface(c, memberOrigin);
  return surface === 'admin' ? loadEnv().ADMIN_ORIGIN : surface === 'member' ? memberOrigin : undefined;
}

// A session is valid only on the domain meant for its role: staff on the backoffice, members on the member site.
export function roleAllowedOnSurface(c: Context, role: string) {
  if (!splitMode()) return true;
  const surface = requestSurface(c);
  if (surface === 'admin') return role !== 'member';
  if (surface === 'member') return role === 'member';
  return false;
}
