import { expect, it } from 'bun:test';
import { detectImageType } from '../uploads/routes';
import { questionHash, questionInput } from './model';

const base = {
  categoryId: 'asn', section: 'TIU', subTopic: 'Figural', text: 'Pilih gambar yang tepat.',
  correctOptionId: 'A' as const, explanation: 'Rotasi 90 derajat.', pointsCorrect: 5,
};
const image = (n: number) => `/uploads/questions/00000000-0000-4000-8000-00000000000${n}.png`;
const options = (make: (id: 'A' | 'B' | 'C' | 'D' | 'E', index: number) => { text: string; imageUrl?: string }) => (['A', 'B', 'C', 'D', 'E'] as const).map((id, index) => ({ id, ...make(id, index) }));

it('accepts options that have only an image, and rejects options with neither text nor image', () => {
  expect(questionInput.safeParse({ ...base, imageUrl: image(9), options: options((_, i) => ({ text: '', imageUrl: image(i) })) }).success).toBe(true);
  const missing = questionInput.safeParse({ ...base, options: options((id, i) => i === 2 ? { text: '' } : { text: `Opsi ${id}` }) });
  expect(missing.success).toBe(false);
  expect(missing.error?.issues.some(issue => issue.message === 'Option C needs text or an image')).toBe(true);
});

it('only accepts uploaded image paths or http(s) URLs', () => {
  const withImage = (imageUrl: string) => questionInput.safeParse({ ...base, imageUrl, options: options(id => ({ text: id })) }).success;
  expect(withImage(image(1))).toBe(true);
  expect(withImage('https://cdn.example.test/soal.png')).toBe(true);
  expect(withImage('javascript:alert(1)')).toBe(false);
  expect(withImage('/uploads/questions/../../.env')).toBe(false);
  expect(withImage('/etc/passwd')).toBe(false);
});

it('treats same wording with different pictures as different questions', () => {
  const first = questionHash('asn', 'Gambar pertama berubah menjadi gambar kedua.', { options: options((_, i) => ({ text: '', imageUrl: image(i) })) });
  const second = questionHash('asn', 'Gambar pertama berubah menjadi gambar kedua.', { options: options((_, i) => ({ text: '', imageUrl: image(9 - i) })) });
  const same = questionHash('asn', '  gambar PERTAMA berubah menjadi   gambar kedua. ', { options: options((_, i) => ({ text: '', imageUrl: image(i) })) });
  expect(first).not.toBe(second);
  expect(first).toBe(same);
});

it('detects image types from file content, not the file name', () => {
  expect(detectImageType(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0]))).toBe('png');
  expect(detectImageType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe('jpg');
  expect(detectImageType(new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61]))).toBe('gif');
  expect(detectImageType(new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]))).toBe('webp');
  expect(detectImageType(new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"></svg>'))).toBeNull();
  expect(detectImageType(new TextEncoder().encode('%PDF-1.7'))).toBeNull();
});
