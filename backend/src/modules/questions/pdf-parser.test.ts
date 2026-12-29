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

// Some PDF generators fill in the score values after the rest of the page has been drawn, so the
// content order differs from what is visible on the page.
it('reads lines by their position when the Skor values are drawn last', async () => {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const pages = [
    [[66, 'B=5, D=4, E=3, C=2, A=1'], [67, 'D=5, E=4, A=3, B=2, C=1']],
    [[68, 'A=5, C=4, B=3, E=2, D=1']],
  ] as const;
  for (const questions of pages) {
    const page = pdf.addPage([600, 800]);
    const deferred: (() => void)[] = [];
    let y = 760;
    const draw = (line: string, x = 40, at = y) => page.drawText(line, { x, y: at, size: 11, font });
    for (const [number, scores] of questions) {
      for (const line of [`Nomor ${number}.`, '[TKP • Pelayanan Publik]', 'Sikap Anda...', ...options, 'Kunci: B', 'Skor:', 'Pembahasan: Skor 5: melayani.']) {
        draw(line);
        if (line === 'Skor:') { const at = y; deferred.push(() => draw(scores, 68, at)); }
        y -= 20;
      }
    }
    deferred.forEach(drawValue => drawValue());
  }
  const text = await extractPdfText(await pdf.save());
  expect(text).toContain('Skor: B=5, D=4, E=3, C=2, A=1');
  expect(text).toContain('-- 2 of 2 --');
  const rows = parseQuestionText(text, 'asn', 'Umum', 'Import PDF');
  expect(rows.map(row => row.row)).toEqual([66, 67, 68]);
  expect(rows.flatMap(row => row.issues)).toEqual([]);
  expect(rows.map(row => row.question.options.map(option => option.weight))).toEqual([[1, 5, 2, 4, 3], [3, 2, 1, 5, 4], [5, 3, 4, 1, 2]]);
  expect(rows.map(row => row.question.explanation)).toEqual(['Skor 5: melayani.', 'Skor 5: melayani.', 'Skor 5: melayani.']);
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

const tkpBlock = (scoreLines: string[], key = ['Kunci: A']) => [
  'Nomor 70.', '[TKP • Pelayanan Publik]', 'Seorang pemohon pengguna kursi roda kesulitan menjangkau loket. Sikap Anda...',
  'A. Melayani di lantai dasar', 'B. Meminta rekan membantu', 'C. Meminta pemohon menunggu', 'D. Menyarankan membawa pendamping', 'E. Membiarkannya',
  ...key, ...scoreLines,
  'Pembahasan: Skor 5: melayani langsung. Skor 4: kurang aman.',
].join('\n');
const parseTkp = (scoreLines: string[], key?: string[]) => parseQuestionText(tkpBlock(scoreLines, key), 'asn', 'Umum', 'Import PDF')[0];
const weightsOf = (row: ReturnType<typeof parseTkp>) => row.question.options.map(option => option.weight);

it('reads TKP option scores from a "Skor:" line in every supported layout', () => {
  const layouts = [
    ['Skor: A (5) | B (4) | D (3) | C (2) | E (1)'],
    ['Skor: A(5), B(4), D(3), C(2), E(1)'],
    ['Skor: A=5; B=4; D=3; C=2; E=1'],
    ['Skor: A:5 | B:4 | D:3 | C:2 | E:1'],
    ['Skor:', 'A (5)', 'B (4)', 'D (3)', 'C (2)', 'E (1)'],
    ['Skor: A (5) | B (4) |', 'D (3) | C (2) | E', '(1)', '3'],
  ];
  for (const lines of layouts) {
    const row = parseTkp(lines);
    expect(row.issues).toEqual([]);
    expect(weightsOf(row)).toEqual([5, 4, 2, 3, 1]);
    expect(row.question.pointsCorrect).toBe(5);
    expect(row.question.correctOptionId).toBe('A');
    expect(row.question.explanation).toBe('Skor 5: melayani langsung. Skor 4: kurang aman.');
  }
});

it('does not need a Kunci line for TKP and takes the highest score', () => {
  const row = parseTkp(['Skor: A (1) | B (2) | C (5) | D (3) | E (4)'], []);
  expect(row.issues).toEqual([]);
  expect(row.question.correctOptionId).toBe('C');
  expect(row.question.pointsCorrect).toBe(5);
});

it('flags TKP questions without a complete set of 1-5 scores', () => {
  const missing = parseTkp([]);
  expect(missing.issues).toContain('Skor tidak ditemukan');
  expect(missing.question.pointsCorrect).toBe(-1);
  expect(weightsOf(missing)).toEqual([undefined, undefined, undefined, undefined, undefined]);
  for (const line of ['Skor: A (5) | B (4) | D (3) | C (2)', 'Skor: A (10) | B (4) | D (3) | C (2) | E (1)', 'Skor: 5']) {
    const row = parseTkp([line]);
    expect(row.issues).toContain('Skor TKP harus lengkap: A-E bernilai 1-5');
    expect(row.question.pointsCorrect).toBe(-1);
  }
});

it('keeps single-key scoring for TWK and TIU questions in a TKP import', () => {
  const text = tkpBlock(['Skor: 5']).replace('[TKP • Pelayanan Publik]', '[TWK • Pilar Negara]');
  const [row] = parseQuestionText(text, 'asn', 'TKP', 'Import PDF');
  expect(row.issues).toEqual([]);
  expect(row.question.pointsCorrect).toBe(5);
  expect(weightsOf(row)).toEqual([undefined, undefined, undefined, undefined, undefined]);
});

const options = ['A. a', 'B. b', 'C. c', 'D. d', 'E. e'];

it('reads the subtest and topic from the "[TKP • Anti-Radikalisme]" label', () => {
  const text = [
    'Nomor 109', '[TKP • Anti-Radikalisme]', 'Seorang pegawai menolak hormat bendera. Anda...', ...options,
    'Kunci: D', 'Skor: D=5, C=4, E=3, A=2, B=1',
    'Pembahasan: Skor 5: dialog persuasif. Skor 4: melapor. Skor 3: abai. Skor 2:', 'mengucilkan. Skor 1: merendahkan.',
  ].join('\n');
  const [row] = parseQuestionText(text, 'asn', 'Umum', 'Import PDF');
  expect(row.issues).toEqual([]);
  expect(row.question.section).toBe('TKP');
  expect(row.question.subTopic).toBe('Anti-Radikalisme');
  expect(row.question.text).toBe('Seorang pegawai menolak hormat bendera. Anda...');
  expect(row.question.options.map(option => option.text)).toEqual(['a', 'b', 'c', 'd', 'e']);
  expect(row.question.options.map(option => option.weight)).toEqual([2, 1, 4, 5, 3]);
  expect(row.question.correctOptionId).toBe('D');
  expect(row.question.pointsCorrect).toBe(5);
  expect(row.question.explanation).toBe('Skor 5: dialog persuasif. Skor 4: melapor. Skor 3: abai. Skor 2: mengucilkan. Skor 1: merendahkan.');
});

it('tolerates other ways of writing the Kunci and Skor lines', () => {
  const scores = 'D=5, C=4, E=3, A=2, B=1';
  const tails = [
    ['Kunci: D', `Skor TKP: ${scores}`, 'Pembahasan: x'],
    ['Kunci: D', `Bobot Skor: ${scores}.`, 'Pembahasan: x'],
    ['Kunci: D', `Skor ${scores}`, 'Pembahasan: x'],
    ['Kunci: D', 'Skor: D-5, C-4, E-3, A-2, B-1', 'Pembahasan: x'],
    ['Kunci Jawaban: D.', `Skor: ${scores}`, 'Pembahasan: x'],
    [`Kunci: D Skor: ${scores} Pembahasan: x`],
  ];
  for (const tail of tails) {
    const [row] = parseQuestionText(['Nomor 1', '[TKP • Integritas]', 'Soal?', ...options.slice(0, 4), 'E. e', ...tail].join('\n'), 'asn', 'Umum', 'Import PDF');
    expect(row.issues).toEqual([]);
    expect(row.question.options[4].text).toBe('e');
    expect(row.question.options.map(option => option.weight)).toEqual([2, 1, 4, 5, 3]);
    expect(row.question.explanation).toBe('x');
  }
});

it('keeps TWK and TIU questions single-key next to TKP ones', () => {
  const text = [
    'Nomor 1', '[TWK • Pilar Negara]', 'Soal TWK?', ...options, 'Kunci: B', 'Skor: 5', 'Pembahasan: Penjelasan.', 'Skor A (5) hanya contoh.',
    'Nomor 2', '[TIU]', 'Soal TIU?', ...options, 'Kunci: C Skor: 5', 'Pembahasan: Ok.',
  ].join('\n');
  const rows = parseQuestionText(text, 'asn', 'Umum', 'Import PDF');
  expect(rows.flatMap(row => row.issues)).toEqual([]);
  expect(rows.map(row => [row.question.section, row.question.subTopic, row.question.correctOptionId, row.question.pointsCorrect])).toEqual([['TWK', 'Pilar Negara', 'B', 5], ['TIU', 'Import PDF', 'C', 5]]);
  expect(rows[0].question.explanation).toBe('Penjelasan. Skor A (5) hanya contoh.');
  expect(rows[0].question.options.every(option => option.weight === undefined)).toBe(true);
});
