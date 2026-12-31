import { expect, it } from 'bun:test';
import { eq } from 'drizzle-orm';
import { createApp } from './app';
import { closeRedis } from './cache/client';
import { closeDatabase, getDb } from './db/client';
import { attempts, packageQuestions, packages, pointLedger, questions, userPackages, users } from './db/schema';

const run = process.env.DATABASE_URL && process.env.REDIS_URL && process.env.SEED_ADMIN_PASSWORD ? it : it.skip;
const app = createApp('http://localhost:3000');
const json = (method: string, body: unknown, cookie?: string) => ({ method, headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie, Origin: 'http://localhost:3000' } : {}) }, body: JSON.stringify(body) });

run('package CRUD, guest exam, autosave, snapshot, idempotent submit, timeout and authorization', async () => {
  const db = getDb(), questionId = crypto.randomUUID(), suffix = crypto.randomUUID();
  let packageId = '';
  let guestId = '', paidPackageId = '', memberId = '';
  try {
    const adminResponse = await app.request('/api/v1/auth/login', json('POST', { email: process.env.SEED_ADMIN_EMAIL, password: process.env.SEED_ADMIN_PASSWORD }));
    expect(adminResponse.status).toBe(200);
    const admin = adminResponse.headers.get('set-cookie')!.split(';')[0];
    await db.insert(questions).values({ id: questionId, categoryId: 'asn', tier: 'free', section: 'TWK', subTopic: 'Test', body: 'Soal snapshot untuk ujian integrasi?', options: ['A', 'B', 'C', 'D', 'E'].map((id, index) => ({ id, text: `Pilihan ${id}`, weight: index + 1 })), correctOptionId: 'B', explanation: 'Pembahasan rahasia', pointsCorrect: 5, pointsWrong: 0, status: 'published', version: 1, updatedAt: new Date() });
    const input = { title: 'Paket Integrasi Ujian', slug: `paket-integrasi-${suffix}`, categoryId: 'asn', description: 'Test', pointsCost: 0, durationMinutes: 15, accessDays: 30, maxAttempts: 3, isPublished: true, sections: [{ id: 'TWK', name: 'TWK', questionCount: 1, passingScore: 3 }], syllabus: [], reviewerName: '', reviewerRole: '', questionIds: [questionId], tags: [], scoring: { overallPassingScore: 3 }, sampleQuestion: { question: 'Contoh', options: ['A', 'B', 'C', 'D', 'E'], correct: 'B', explanation: 'Rahasia contoh' } };
    const created = await app.request('/api/v1/admin/packages', json('POST', input, admin));
    expect(created.status).toBe(201);
    packageId = (await created.json() as { data: { id: string } }).data.id;
    const actualId = packageId;
    const updatedPackage = await app.request(`/api/v1/admin/packages/${actualId}`, json('PUT', { ...input, title: 'Paket Integrasi Diperbarui' }, admin));
    expect(updatedPackage.status).toBe(200);
    expect((await updatedPackage.json() as { data: { title: string } }).data.title).toBe('Paket Integrasi Diperbarui');
    const publicPackage = await app.request(`/api/v1/packages/${actualId}`);
    const publicJson = await publicPackage.json() as { data: { sampleQuestion: { correct: string; explanation: string } } };
    expect(publicJson.data.sampleQuestion.correct).toBe('');
    expect(publicJson.data.sampleQuestion.explanation).not.toContain('Rahasia contoh');
    const removable = await app.request('/api/v1/admin/packages', json('POST', { ...input, slug: `draft-${suffix}`, isPublished: false, questionIds: [] }, admin));
    const removableId = (await removable.json() as { data: { id: string } }).data.id;
    expect((await app.request(`/api/v1/admin/packages/${removableId}`, { method: 'DELETE', headers: { Cookie: admin, Origin: 'http://localhost:3000' } })).status).toBe(200);
    const denied = await app.request('/api/v1/admin/packages', json('POST', input));
    expect(denied.status).toBe(401);
    const guestResponse = await app.request('/api/v1/auth/guest', json('POST', {}));
    expect(guestResponse.status).toBe(201);
    const guest = guestResponse.headers.get('set-cookie')!.split(';')[0];
    guestId = (await guestResponse.json() as { data: { user: { id: string } } }).data.user.id;
    const started = await app.request('/api/v1/exam/attempts', json('POST', { packageId: actualId, mode: 'exam' }, guest));
    expect(started.status).toBe(201);
    const active = (await started.json() as { data: { attempt: { id: string }; questions: any[] } }).data;
    const attemptId = active.attempt.id;
    expect(JSON.stringify(active.questions)).not.toContain('Pembahasan rahasia');
    expect(JSON.stringify(active.questions)).not.toContain('correctOptionId');
    expect(JSON.stringify(active.questions)).not.toContain('weight');
    const resumed = await app.request(`/api/v1/exam/attempts/active?packageId=${actualId}`, { headers: { Cookie: guest } });
    expect((await resumed.json() as { data: { attempt: { id: string } } }).data.attempt.id).toBe(attemptId);
    expect((await app.request(`/api/v1/exam/attempts/${attemptId}`, { headers: { Cookie: admin } })).status).toBe(404);
    expect((await app.request(`/api/v1/exam/attempts/${attemptId}/answers/${questionId}`, json('PUT', { optionId: 'Z' }, guest))).status).toBe(400);
    expect((await app.request(`/api/v1/exam/attempts/${attemptId}/answers/${questionId}`, json('PUT', { optionId: 'E' }, guest))).status).toBe(200);
    expect((await app.request(`/api/v1/exam/attempts/${attemptId}/flags/${questionId}`, json('PUT', { flagged: true }, guest))).status).toBe(200);
    await db.update(questions).set({ correctOptionId: 'A', explanation: 'Berubah setelah mulai', options: ['A', 'B', 'C', 'D', 'E'].map(id => ({ id, text: 'Berubah', weight: 0 })), version: 2 }).where(eq(questions.id, questionId));
    const submitted = await app.request(`/api/v1/exam/attempts/${attemptId}/submit`, json('POST', {}, guest));
    expect(submitted.status).toBe(200);
    const finished = (await submitted.json() as { data: { attempt: { totalScore: number; maxScore: number; correctCount: number }; questions: any[] } }).data;
    expect(finished.attempt.totalScore).toBe(5);
    expect(finished.attempt.maxScore).toBe(5);
    expect(finished.questions[0].explanation).toBe('Pembahasan rahasia');
    expect((await app.request(`/api/v1/admin/packages/${actualId}`, { method: 'DELETE', headers: { Cookie: admin, Origin: 'http://localhost:3000' } })).status).toBe(409);
    const duplicate = await app.request(`/api/v1/exam/attempts/${attemptId}/submit`, json('POST', {}, guest));
    expect((await duplicate.json() as { data: { attempt: { totalScore: number } } }).data.attempt.totalScore).toBe(5);
    expect((await app.request(`/api/v1/exam/attempts/${attemptId}/answers/${questionId}`, json('PUT', { optionId: 'A' }, guest))).status).toBe(409);
    const second = await app.request('/api/v1/exam/attempts', json('POST', { packageId: actualId, mode: 'exam' }, guest));
    const secondId = (await second.json() as { data: { attempt: { id: string } } }).data.attempt.id;
    await db.update(attempts).set({ deadlineAt: new Date(Date.now() - 1000) }).where(eq(attempts.id, secondId));
    const timedOut = await app.request(`/api/v1/exam/attempts/${secondId}`, { headers: { Cookie: guest } });
    expect((await timedOut.json() as { data: { attempt: { status: string } } }).data.attempt.status).toBe('completed');
    const paid = await app.request('/api/v1/admin/packages', json('POST', { ...input, slug: `paid-${suffix}`, title: 'Paket Berbayar Integrasi', pointsCost: 10 }, admin));
    paidPackageId = (await paid.json() as { data: { id: string } }).data.id;
    // The question sits in a free package, so it cannot become premium there, and premium needs a price
    const retier = await app.request('/api/v1/admin/questions/bulk-tier', json('POST', { ids: [questionId], tier: 'premium' }, admin));
    expect((await retier.json() as { data: unknown }).data).toEqual({ updatedCount: 0, skippedInPackage: 1 });
    expect((await app.request('/api/v1/admin/packages', json('POST', { ...input, slug: `premium-${suffix}`, isPremium: true }, admin))).status).toBe(400);
    expect((await app.request('/api/v1/exam/attempts', json('POST', { packageId: paidPackageId, mode: 'exam' }, guest))).status).toBe(403);
    const memberResponse = await app.request('/api/v1/auth/register', json('POST', { name: 'Exam Test', email: `exam-${suffix}@example.test`, password: 'TestPassword123!' }, guest));
    const member = memberResponse.headers.get('set-cookie')!.split(';')[0];
    memberId = (await memberResponse.json() as { data: { user: { id: string } } }).data.user.id;
    expect((await getDb().query.attempts.findFirst({ where: eq(attempts.id, attemptId) }))?.userId).toBe(memberId);
    // A package without questions is refused before any point is spent
    const links = await db.select().from(packageQuestions).where(eq(packageQuestions.packageId, paidPackageId));
    await db.delete(packageQuestions).where(eq(packageQuestions.packageId, paidPackageId));
    expect((await app.request(`/api/v1/exam/packages/${paidPackageId}/purchase`, json('POST', {}, member))).status).toBe(409);
    expect((await db.query.users.findFirst({ where: eq(users.id, memberId) }))?.points).toBe(35);
    await db.insert(packageQuestions).values(links);
    expect((await app.request(`/api/v1/exam/packages/${paidPackageId}/purchase`, json('POST', {}, member))).status).toBe(201);
    expect((await app.request('/api/v1/exam/attempts', json('POST', { packageId: paidPackageId, mode: 'study' }, member))).status).toBe(201);
  } finally {
    if (memberId) { await db.delete(attempts).where(eq(attempts.userId, memberId)); await db.delete(userPackages).where(eq(userPackages.userId, memberId)); await db.delete(pointLedger).where(eq(pointLedger.userId, memberId)); await db.delete(users).where(eq(users.id, memberId)); }
    if (guestId) { await db.delete(attempts).where(eq(attempts.userId, guestId)); await db.delete(userPackages).where(eq(userPackages.userId, guestId)); await db.delete(users).where(eq(users.id, guestId)); }
    if (paidPackageId) { await db.delete(packageQuestions).where(eq(packageQuestions.packageId, paidPackageId)); await db.delete(packages).where(eq(packages.id, paidPackageId)); }
    if (packageId) { await db.delete(packageQuestions).where(eq(packageQuestions.packageId, packageId)); await db.delete(packages).where(eq(packages.id, packageId)); }
    await db.delete(questions).where(eq(questions.id, questionId));
    await closeRedis(); await closeDatabase();
  }
});
