import { expect, it } from 'bun:test';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { extractPdfText, parseQuestionText } from './pdf-parser';

it('extracts and parses ordinary and weighted questions from a real PDF', async () => {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([600, 800]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const lines = [
    '1. Pilih jawaban yang tepat untuk soal pertama?',
    'A. Jawaban satu', 'B. Jawaban dua', 'C. Jawaban tiga', 'D. Jawaban empat', 'E. Jawaban lima',
    'Kunci: B', 'Skor: 5', 'Pembahasan: Karena jawaban B paling tepat.',
    '2. Pilih jawaban terbaik untuk soal kedua?',
    'A. Sangat kurang', 'B. Sangat baik', 'C. Cukup', 'D. Kurang', 'E. Baik',
    'Kunci: B', 'Skor: A=1, B=5, C=3, D=2, E=4', 'Pembahasan: Pilihan B bernilai paling tinggi.',
  ];
  lines.forEach((line, index) => page.drawText(line, { x: 40, y: 760 - index * 24, size: 11, font }));
  const bytes = await pdf.save();
  const text = await extractPdfText(bytes);
  const rows = parseQuestionText(text, 'asn', 'TWK', 'Contoh');
  expect(rows).toHaveLength(2);
  expect(rows[0].issues).toEqual([]);
  expect(rows[0].question.correctOptionId).toBe('B');
  expect(rows[0].question.pointsCorrect).toBe(5);
  expect(rows[1].issues).toEqual([]);
  expect(rows[1].question.options.map(option => option.weight)).toEqual([1, 5, 3, 2, 4]);
});

it('parses "Nomor N." headers, topic labels, page markers and section headings', () => {
  const text = [
    'Drill Kilat TIU', 'BAGIAN 1: HITUNG CEPAT — NOMOR 1 s.d. 2', '2 Butir Soal • Bobot: Benar = 5',
    'Nomor 1.', '[Hitung Cepat • Persentase]', 'Berapakah 10% dari 50?',
    'A. 1', 'B. 5', 'C. 10', 'D. 15', 'E. 20', 'Kunci: B', 'Skor: 5',
    'Pembahasan: 10% dari 50 = 5.', '-- 1 of 2 --', 'Hasilnya 5.',
    'BAGIAN 2: DERET — NOMOR 2 s.d. 2', '1 Butir Soal • Bobot: Benar = 5',
    'Nomor 2.', 'Soal tanpa label topik?',
    'A. 4', 'B. 5', 'C. 6', 'D. 7', 'E. 8', 'Kunci: C', 'Skor: 5', 'Pembahasan: Langkahnya:', '1. Hitung.', '6.', 'Selesai.',
  ].join('\n');
  const rows = parseQuestionText(text, 'asn', 'TIU', 'Default');
  expect(rows.map(row => row.row)).toEqual([1, 2]);
  expect(rows[0].issues).toEqual([]);
  expect(rows[0].question.subTopic).toBe('Hitung Cepat • Persentase');
  expect(rows[0].question.section).toBe('TIU');
  expect(rows[0].question.text).toBe('Berapakah 10% dari 50?');
  expect(rows[0].question.explanation).toBe('10% dari 50 = 5. Hasilnya 5.');
  expect(rows[1].issues).toEqual([]);
  expect(rows[1].question.subTopic).toBe('Default');
  expect(rows[1].question.explanation).toBe('Langkahnya: 1. Hitung. 6. Selesai.');
});

it('keeps option-like and numbered lines inside a pembahasan as text', () => {
  const text = [
    '1. Ibu kota Indonesia adalah ...', 'A. Bandung', 'B. Jakarta', 'C. Surabaya', 'D. Medan', 'E. Bali',
    'Kunci: B', 'Skor: 5', 'Pembahasan: Jawaban benar Jakarta.', 'A. Bandung salah karena bukan ibu kota.', '1. Catatan tambahan.',
    '2. Hitung 2+3.', 'A. 4', 'B. 5', 'C. 6', 'D. 7', 'E. 8', 'Kunci: B', 'Skor: 5', 'Pembahasan: Hasilnya 5.',
  ].join('\n');
  const rows = parseQuestionText(text, 'asn', 'TIU', 'Contoh');
  expect(rows.map(row => row.row)).toEqual([1, 2]);
  expect(rows[0].issues).toEqual([]);
  expect(rows[0].question.options[0].text).toBe('Bandung');
  expect(rows[0].question.explanation).toBe('Jawaban benar Jakarta. A. Bandung salah karena bukan ibu kota. 1. Catatan tambahan.');
  expect(rows[1].issues).toEqual([]);
});

it('splits options written on one line and flags image-only options', () => {
  const inline = parseQuestionText('1. Soal?\nA. 56 B. 112 C. 140 D. 280 E. 320\nKunci: B\nSkor: 5\nPembahasan: Ok.', 'asn', 'TIU', 'Contoh');
  expect(inline[0].issues).toEqual([]);
  expect(inline[0].question.options.map(option => option.text)).toEqual(['56', '112', '140', '280', '320']);
  const figural = parseQuestionText('Nomor 41.\nPilih gambar yang tepat.\nA. B. C. D. E.\nKunci: E\nSkor: 5\nPembahasan: Rotasi 90°.', 'asn', 'TIU', 'Contoh');
  expect(figural[0].issues).toContain('Pilihan A-E harus terisi');
  expect(figural[0].question.options.map(option => option.text)).toEqual(['', '', '', '', '']);
  const vitamin = parseQuestionText('1. Soal?\nA. Vitamin C. dan D.\nB. b\nC. c\nD. d\nE. e\nKunci: A\nSkor: 5\nPembahasan: Ok.', 'asn', 'TIU', 'Contoh');
  expect(vitamin[0].question.options[0].text).toBe('Vitamin C. dan D.');
});

it('reports incomplete PDF questions for correction', () => {
  const rows = parseQuestionText('1. Soal belum lengkap?\nA. Ada pilihan\n2. Soal berikutnya?\nA. Opsi A\nB. Opsi B\nC. Opsi C\nD. Opsi D\nE. Opsi E\nKunci: B\nSkor: 5\nPembahasan: Karena benar.', 'asn', 'TWK', 'Contoh');
  expect(rows).toHaveLength(2);
  expect(rows[0].issues).toContain('Pilihan A-E harus terisi');
  expect(rows[0].issues).toContain('Kunci tidak ditemukan');
  expect(rows[0].issues).toContain('Skor tidak ditemukan');
  expect(rows[1].issues).toEqual([]);
});
