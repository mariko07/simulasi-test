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
// Set of a user's session keys, so all of them can be revoked after a password reset.
const userSessionsKey = (userId: string) => `user-sessions:${userId}`;

export async function createSession(c: Context, userId: string) {
  const token = randomBytes(32).toString('base64url');
  const sessionKey = key(token);
  await (await getRedis()).multi().set(sessionKey, userId, { EX: TTL_SECONDS }).sAdd(userSessionsKey(userId), sessionKey).expire(userSessionsKey(userId), TTL_SECONDS).exec();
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

export async function revokeAllSessions(userId: string) {
  const redis = await getRedis();
  const sessionKeys = await redis.sMembers(userSessionsKey(userId));
  await redis.del([...sessionKeys, userSessionsKey(userId)]);
}
