import { PDFParse } from 'pdf-parse';
import type { QuestionInput } from './model';

export type ImportRow = { row: number; question: QuestionInput; issues: string[]; duplicateId?: string; included?: boolean };
const ids = ['A', 'B', 'C', 'D', 'E'] as const;

export async function extractPdfText(data: Uint8Array) {
  const parser = new PDFParse({ data });
  try {
    const result = await parser.getText();
    return result.text;
  } finally {
    await parser.destroy();
  }
}

// "-- 3 of 21 --" is the page separator pdf-parse inserts between pages.
const pageMarker = /^--\s*\d+\s+of\s+\d+\s*--$/i;
// Section headings between questions, e.g. "BAGIAN 2: DERET ANGKA — NOMOR 16 s.d. 30".
const sectionHeading = /^(BAGIAN|BAB)\s+\d+\b/i;
// Question header on its own line, e.g. "Nomor 12." (text may follow on the same line).
const nomorHeader = /^Nomor\s+(\d{1,4})\s*[.):]?\s*(.*)$/i;
// Classic header "12. Teks soal" or "12) Teks soal".
const numberedHeader = /^(\d{1,4})[.)](?:\s+(.*))?$/;

// Splits "A. 56 B. 112 C. 140" or "A. B. C. D. E." into separate options. Only splits when the
// markers run in order from the first letter, so text such as "Vitamin C. dan D." stays intact.
function splitOptions(line: string) {
  const first = line.match(/^([A-E])[.)]\s*/i);
  if (!first) return null;
  const startIndex = ids.indexOf(first[1].toUpperCase() as typeof ids[number]);
  const markers = [...line.matchAll(/(?:^|\s)([A-E])[.)](?=\s|$)/gi)];
  const ordered: RegExpMatchArray[] = [];
  for (const marker of markers) {
    if (marker[1].toUpperCase() === ids[startIndex + ordered.length]) ordered.push(marker);
  }
  if (ordered.length < 2) return [{ id: ids[startIndex], text: line.slice(first[0].length).trim() }];
  return ordered.map((marker, index) => {
    const start = marker.index! + marker[0].length;
    const end = index + 1 < ordered.length ? ordered[index + 1].index! : line.length;
    return { id: ids[startIndex + index], text: line.slice(start, end).trim() };
  });
}

type Block = { number: number; lines: string[] };

// When the document uses "Nomor N." headers, only those start a question, so numbered steps inside
// a pembahasan ("1. Jumlahkan ...") are kept as text. Otherwise "N. teks" starts a question, but only
// when N is larger than the previous question number.
function splitBlocks(lines: string[]) {
  const useNomor = lines.some(line => nomorHeader.test(line));
  const blocks: Block[] = [];
  let skipping = false;
  for (const line of lines) {
    if (pageMarker.test(line)) continue;
    if (sectionHeading.test(line)) { skipping = true; continue; }
    const header = useNomor ? line.match(nomorHeader) : line.match(numberedHeader);
    const number = header ? Number(header[1]) : NaN;
    if (header && (useNomor || !blocks.length || number > blocks.at(-1)!.number)) {
      blocks.push({ number, lines: header[2]?.trim() ? [header[2].trim()] : [] });
      skipping = false;
    } else if (blocks.length && !skipping) blocks.at(-1)!.lines.push(line);
  }
  return blocks;
}

export function parseQuestionText(text: string, categoryId: string, section: string, subTopic: string): ImportRow[] {
  const lines = text.replace(/\r/g, '').split('\n').map(line => line.trim()).filter(Boolean);
  return splitBlocks(lines).map(block => {
    const issues: string[] = [];
    const questionLines: string[] = [];
    const optionText = new Map<string, string>();
    let current: 'question' | 'option' | 'explanation' | 'other' = 'question';
    let optionId = '';
    let key = '';
    let score = '';
    let blockTopic = '';
    const explanation: string[] = [];
    for (const line of block.lines) {
      // "[Hitung Cepat • Persentase]" before the question text labels the topic of this question.
      const topic = line.match(/^\[(.+)\]$/);
      if (topic && current === 'question' && !questionLines.length && !blockTopic) { blockTopic = topic[1].trim(); continue; }
      const keyMatch = line.match(/^Kunci\s*:\s*([A-E])\s*$/i);
      if (keyMatch) { key = keyMatch[1].toUpperCase(); current = 'other'; continue; }
      const scoreMatch = line.match(/^Skor\s*:\s*(.+)$/i);
      if (scoreMatch) { score = scoreMatch[1].trim(); current = 'other'; continue; }
      const explanationMatch = line.match(/^Pembahasan\s*:\s*(.*)$/i);
      if (explanationMatch) { explanation.push(explanationMatch[1].trim()); current = 'explanation'; continue; }
      // Options are only read before Kunci/Skor/Pembahasan, so "A. ..." inside a pembahasan stays text.
      const options = current === 'question' || current === 'option' ? splitOptions(line) : null;
      if (options) {
        for (const option of options) optionText.set(option.id, option.text);
        optionId = options.at(-1)!.id; current = 'option'; continue;
      }
      if (current === 'question') questionLines.push(line);
      else if (current === 'option') optionText.set(optionId, `${optionText.get(optionId)} ${line}`.trim());
      else if (current === 'explanation') explanation.push(line);
    }
    const textValue = questionLines.join(' ').trim();
    if (!textValue) issues.push('Teks soal kosong');
    if (!ids.every(id => optionText.get(id))) issues.push('Pilihan A-E harus terisi');
    if (!key) issues.push('Kunci tidak ditemukan');
    if (!score) issues.push('Skor tidak ditemukan');
    if (!explanation.join(' ').trim()) issues.push('Pembahasan tidak ditemukan');
    let pointsCorrect = score ? 0 : -1;
    let weights: Partial<Record<typeof ids[number], number>> = {};
    if (/^[0-9]+$/.test(score)) pointsCorrect = Number(score);
    else if (score) {
      const parts = score.split(/\s*,\s*/);
      for (const part of parts) {
        const match = part.match(/^([A-E])\s*=\s*(\d+)$/i);
        if (match) weights[match[1].toUpperCase() as typeof ids[number]] = Number(match[2]);
      }
      if (!ids.every(id => weights[id] !== undefined) || parts.length !== 5) issues.push('Bobot skor harus lengkap A=... sampai E=...');
      pointsCorrect = weights[key as typeof ids[number]] ?? 0;
    }
    if (pointsCorrect > 1000 || Object.values(weights).some(weight => weight > 1000)) issues.push('Skor melebihi batas 1000');
    const question = {
      categoryId, section, subTopic: blockTopic || subTopic, text: textValue,
      options: ids.map(id => ({ id, text: optionText.get(id) || '', ...(Object.keys(weights).length ? { weight: weights[id] } : {}) })),
      correctOptionId: key as typeof ids[number], explanation: explanation.join(' ').trim(),
      pointsCorrect, pointsWrong: 0, status: 'draft' as const,
    };
    return { row: block.number, question, issues };
  });
}
