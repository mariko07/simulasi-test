import { createHash, randomBytes } from 'node:crypto';
import type { Context } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import { getRedis } from '../../cache/client';
import { loadEnv } from '../../config/env';

const COOKIE = 'simulasi_session';
const TTL_SECONDS = 60 * 60 * 24 * 7;

function key(token: string) {
  return `session:${createHash('sha256').update(token).digest('hex')}`;
}

export async function createSession(c: Context, userId: string) {
  const token = randomBytes(32).toString('base64url');
  await (await getRedis()).set(key(token), userId, { EX: TTL_SECONDS });
  setCookie(c, COOKIE, token, { httpOnly: true, secure: loadEnv().NODE_ENV === 'production', sameSite: 'Lax', path: '/api/v1', maxAge: TTL_SECONDS });
}

export async function readSession(c: Context) {
  const token = getCookie(c, COOKIE);
  return token ? (await getRedis()).get(key(token)) : null;
}

export async function revokeSession(c: Context) {
  const token = getCookie(c, COOKIE);
  if (token) await (await getRedis()).del(key(token));
  deleteCookie(c, COOKIE, { path: '/api/v1' });
}
