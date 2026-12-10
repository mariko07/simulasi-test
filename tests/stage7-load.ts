import mysql from '../backend/node_modules/mysql2/promise';

const base = 'http://localhost:4000/api/v1';
const origin = 'http://localhost:3000';
const password = 'Stage7Load123!';
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl?.includes('simulasi_test_stage7_')) throw new Error('Load test requires an isolated Stage 7 database');

type Account = { email: string; cookie: string; attemptId?: string; questionId?: string };
type Sample = { status: number; ms: number; body: any; cookie?: string };
const metrics: Record<string, Sample[]> = {};

async function request(stage: string, path: string, method: string, body?: unknown, cookie?: string): Promise<Sample> {
  const started = performance.now();
  const response = await fetch(`${base}${path}`, { method, headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie, Origin: origin } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const sample = { status: response.status, ms: performance.now() - started, body: await response.json(), cookie: response.headers.get('set-cookie')?.split(';')[0] };
  (metrics[stage] ??= []).push(sample);
  return sample;
}

function assert(sample: Sample, label: string) {
  if (sample.status < 200 || sample.status >= 300) throw new Error(`${label}: HTTP ${sample.status} ${JSON.stringify(sample.body).slice(0, 200)}`);
}

function summary(stage: string, from: number) {
  const values = metrics[stage].slice(from).map(sample => sample.ms).sort((a, b) => a - b);
  const p95 = values[Math.ceil(values.length * 0.95) - 1];
  return { n: values.length, p50: Math.round(values[Math.floor(values.length / 2)]), p95: Math.round(p95), max: Math.round(values.at(-1) ?? 0), errors: metrics[stage].slice(from).filter(sample => sample.status >= 400).length };
}

const connection = await mysql.createConnection(databaseUrl);
try {
  for (const concurrency of [5, 10, 20, 40]) {
    const marker = Object.fromEntries(['login', 'questions', 'fetch', 'autosave', 'submit'].map(stage => [stage, metrics[stage]?.length ?? 0]));
    const accounts: Account[] = [];
    for (let index = 0; index < concurrency; index++) {
      const email = `stage7-load-${crypto.randomUUID()}@example.test`;
      const registered = await request('setup', '/auth/register', 'POST', { name: 'Stage 7 Load', email, password });
      assert(registered, 'register');
      accounts.push({ email, cookie: '' });
    }
    await Promise.all(accounts.map(async account => {
      const login = await request('login', '/auth/login', 'POST', { email: account.email, password });
      assert(login, 'login');
      account.cookie = login.cookie ?? '';
      if (!account.cookie) throw new Error('Login cookie missing');
    }));
    await Promise.all(accounts.map(async account => {
      const started = await request('questions', '/exam/attempts', 'POST', { packageId: 'pkg-cpns-free', mode: 'exam' }, account.cookie);
      assert(started, 'start');
      account.attemptId = started.body.data.attempt.id;
      account.questionId = started.body.data.questions[0]?.id;
      if (!account.questionId) throw new Error('No questions');
    }));
    await Promise.all(accounts.map(async account => {
      assert(await request('fetch', `/exam/attempts/${account.attemptId}`, 'GET', undefined, account.cookie), 'fetch');
    }));
    await Promise.all(accounts.map(async account => {
      assert(await request('autosave', `/exam/attempts/${account.attemptId}/answers/${account.questionId}`, 'PUT', { optionId: 'A' }, account.cookie), 'autosave');
    }));
    await Promise.all(accounts.map(async account => {
      const submitted = await request('submit', `/exam/attempts/${account.attemptId}/submit`, 'POST', {}, account.cookie);
      assert(submitted, 'submit');
      if (submitted.body.data.attempt.status !== 'completed') throw new Error('Attempt not completed');
    }));
    const [rows] = await connection.query("SHOW GLOBAL STATUS WHERE Variable_name IN ('Threads_running','Threads_connected','Max_used_connections','Slow_queries')");
    const status = Object.fromEntries((rows as { Variable_name: string; Value: string }[]).map(row => [row.Variable_name, Number(row.Value)]));
    const ready = await fetch(`${base}/ready`).then(response => response.json());
    console.log(JSON.stringify({ concurrency, login: summary('login', marker.login), questions: summary('questions', marker.questions), fetch: summary('fetch', marker.fetch), autosave: summary('autosave', marker.autosave), submit: summary('submit', marker.submit), mysql: status, ready: ready.status }));
  }
} finally {
  await connection.end();
}
