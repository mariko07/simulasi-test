import { describe, expect, it } from 'bun:test';
import { createApp } from './app';

const app = createApp('http://localhost:3000');

describe('API foundation', () => {
  it('serves a liveness check without external services', async () => {
    const response = await app.request('/api/v1/health');
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: 'ok', service: 'simulasi-test-api' });
  });

  it('allows the configured frontend origin', async () => {
    const response = await app.request('/api/v1/health', { headers: { Origin: 'http://localhost:3000' } });
    expect(response.headers.get('access-control-allow-origin')).toBe('http://localhost:3000');
  });

  it('validates JSON input', async () => {
    const response = await app.request('/api/v1/system/echo', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: '' }) });
    expect(response.status).toBe(400);
    expect((await response.json() as { error: { code: string } }).error.code).toBe('VALIDATION_ERROR');
  });

  it('uses a consistent not found response', async () => {
    const response = await app.request('/api/v1/missing');
    expect(response.status).toBe(404);
    expect((await response.json() as { error: { code: string } }).error.code).toBe('NOT_FOUND');
  });

  it('hides Google sign-in until a client id is configured', async () => {
    const previous = process.env.GOOGLE_CLIENT_ID;
    delete process.env.GOOGLE_CLIENT_ID;
    try {
      expect(await (await app.request('/api/v1/auth/config')).json()).toEqual({ data: { googleClientId: null } });
      const login = await app.request('/api/v1/auth/google', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ credential: 'x'.repeat(40) }) });
      expect(login.status).toBe(503);
      process.env.GOOGLE_CLIENT_ID = 'test-client.apps.googleusercontent.com';
      expect(await (await app.request('/api/v1/auth/config')).json()).toEqual({ data: { googleClientId: 'test-client.apps.googleusercontent.com' } });
    } finally {
      if (previous === undefined) delete process.env.GOOGLE_CLIENT_ID; else process.env.GOOGLE_CLIENT_ID = previous;
    }
  });
});
