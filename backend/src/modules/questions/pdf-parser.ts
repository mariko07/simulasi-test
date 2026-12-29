import { PDFParse } from 'pdf-parse';
import { isTkp, tkpScoring, type QuestionInput } from './model';

export type ImportRow = { row: number; question: QuestionInput; issues: string[]; duplicateId?: string; included?: boolean };
const ids = ['A', 'B', 'C', 'D', 'E'] as const;

type TextPiece = { text: string; x: number; y: number; width: number; height: number };

// Rebuilds the lines of a page as they are seen, top to bottom and left to right. The order inside
// the file can differ, e.g. a generator that draws the "Skor:" values after everything else.
// Side-by-side columns would be read across, line by line.
function joinByPosition(pieces: TextPiece[]) {
  const lines: { y: number; height: number; pieces: TextPiece[] }[] = [];
  for (const piece of [...pieces].sort((a, b) => a.y - b.y)) {
    const line = lines.at(-1);
    // Half a line of tolerance keeps superscripts and subscripts on their own line of text.
    if (line && piece.y - line.y <= Math.max(2, Math.max(line.height, piece.height) / 2)) {
      line.pieces.push(piece);
      line.height = Math.max(line.height, piece.height);
    } else lines.push({ y: piece.y, height: piece.height, pieces: [piece] });
  }
  return lines.map(line => line.pieces.sort((a, b) => a.x - b.x).reduce((joined, piece, index, sorted) => {
    const previous = sorted[index - 1];
    const gap = previous ? piece.x - previous.x - previous.width : 0;
    const needsSpace = gap > line.height * 0.15 && !/\s$/.test(joined) && !/^\s/.test(piece.text);
    return `${joined}${needsSpace ? ' ' : ''}${piece.text}`;
  }, '')).join('\n');
}

// The parts of a pdf.js document used here; pdf-parse does not type the one it loads.
type PdfDocument = {
  numPages: number;
  getPage(number: number): Promise<{
    getViewport(options: { scale: number }): { convertToViewportPoint(x: number, y: number): number[] };
    getTextContent(): Promise<{ items: { str?: string; transform: number[]; width: number; height: number }[] }>;
  }>;
};

export async function extractPdfText(data: Uint8Array) {
  const parser = new PDFParse({ data });
  try {
    // Not parser.getText(): it joins text in content order and has no option to sort it.
    const document: PdfDocument = await parser['load']();
    let text = '';
    for (let number = 1; number <= document.numPages; number++) {
      const page = await document.getPage(number);
      const viewport = page.getViewport({ scale: 1 });
      const { items } = await page.getTextContent();
      const pieces = items.flatMap(item => {
        if (!item.str) return [];
        const [x, y] = viewport.convertToViewportPoint(item.transform[4], item.transform[5]);
        return [{ text: item.str, x, y, width: item.width, height: item.height }];
      });
      text += `${joinByPosition(pieces)}\n-- ${number} of ${document.numPages} --\n\n`;
    }
    return text;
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

// Labels may sit on one line ("Kunci: D Skor: D=5, ..."), so each one is moved to its own line.
function splitLabels(line: string) {
  const parts = /^[A-E][.)]\s/i.test(line) ? line.split(/\s+(?=Kunci(?:\s+Jawaban)?\s*:\s*[A-E]\b)/i) : [line];
  return parts.flatMap(part => /^(?:Kunci(?:\s+Jawaban)?|(?:Bobot\s+)?Skor(?:\s+TKP)?)\s*:/i.test(part)
    ? part.split(/\s+(?=(?:(?:Bobot\s+)?Skor(?:\s+TKP)?|Pembahasan)\s*:)/i)
    : [part]);
}

const keyLine = /^Kunci(?:\s+Jawaban)?\s*:\s*([A-E])\s*\.?$/i;
// "Skor: ...", "Skor TKP: ..." or "Bobot Skor: ...". The colon may be left out before "D=5".
const scoreLine = /^(?:Bobot\s+)?Skor(?:\s+TKP)?(?:\s*:\s*(.*)|\s+(?=[A-E]\s*[=:(\-–]\s*\d)(.*))$/i;
// "[TKP • Anti-Radikalisme]" names both the subtest and the topic.
const subtestLabel = /^(TWK|TIU|TKP)(?![A-Z])\s*[•·|:\/\-–—]?\s*(.*)$/i;

// One option score: "A (5)", "A=5", "A:5" or "A-5".
const scoreEntry = /(?<![A-Z])([A-E])\s*(?:\(\s*(\d+)\s*\)|[=:\-–]\s*(\d+))/gi;
// The rest of a wrapped "Skor:" line holds only option letters, numbers and separators.
const scoreContinuation = /^(?:[\s|,;=:()\-–.]|\d+|(?<![A-Z])[A-E](?![A-Z]))+$/i;

// Entries may be separated by "|", ",", ";", spaces or line breaks. "complete" means exactly one
// score for each of A-E and nothing else.
function readScores(score: string) {
  const entries = [...score.matchAll(scoreEntry)];
  const weights: Partial<Record<typeof ids[number], number>> = {};
  for (const entry of entries) weights[entry[1].toUpperCase() as typeof ids[number]] = Number(entry[2] ?? entry[3]);
  const leftover = score.replace(scoreEntry, '').replace(/[\s|,;.]+/g, '');
  return { weights, complete: !leftover && entries.length === 5 && ids.every(id => weights[id] !== undefined) };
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
  const lines = text.replace(/\r/g, '').split('\n').map(line => line.trim()).filter(Boolean).flatMap(splitLabels);
  return splitBlocks(lines).map(block => {
    const issues: string[] = [];
    const questionLines: string[] = [];
    const optionText = new Map<string, string>();
    let current: 'question' | 'option' | 'score' | 'explanation' | 'other' = 'question';
    let optionId = '';
    let key = '';
    let score = '';
    let blockTopic = '';
    const explanation: string[] = [];
    for (const line of block.lines) {
      // "[Hitung Cepat • Persentase]" before the question text labels the topic of this question.
      const topic = line.match(/^\[(.+)\]$/);
      if (topic && current === 'question' && !questionLines.length && !blockTopic) { blockTopic = topic[1].trim(); continue; }
      const keyMatch = line.match(keyLine);
      if (keyMatch) { key = keyMatch[1].toUpperCase(); current = 'other'; continue; }
      const scoreMatch = line.match(scoreLine);
      // Inside a pembahasan, only "Skor: ..." counts, and only when the question has no score yet.
      if (scoreMatch && (current !== 'explanation' || (!score && scoreMatch[1]))) { score = (scoreMatch[1] ?? scoreMatch[2]).trim(); current = 'score'; continue; }
      const explanationMatch = line.match(/^Pembahasan\s*:\s*(.*)$/i);
      if (explanationMatch) { explanation.push(explanationMatch[1].trim()); current = 'explanation'; continue; }
      if (current === 'score') {
        // Stops at a complete score, so a stray page number is not appended to it.
        const done = /^\d+$/.test(score) || Object.keys(readScores(score).weights).length === ids.length;
        if (!done && scoreContinuation.test(line)) { score = `${score} ${line}`.trim(); continue; }
        current = 'other';
      }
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
    if (!explanation.join(' ').trim()) issues.push('Pembahasan tidak ditemukan');
    const label = blockTopic.match(subtestLabel);
    const subtest = label ? label[1].toUpperCase() : section;
    const topic = (label ? label[2].trim() : blockTopic) || subTopic;
    const scores = readScores(score);
    let weights: Partial<Record<typeof ids[number], number>> = {};
    let correctOptionId = key as typeof ids[number];
    let pointsCorrect = score ? 0 : -1;
    if (isTkp({ section: subtest, subTopic: topic })) {
      // Scores come from the Skor line only; a Kunci line is optional here.
      weights = scores.weights;
      const scoring = tkpScoring(ids.map(id => ({ id, weight: weights[id] })), key);
      if (!scoring) issues.push(score ? 'Skor TKP harus lengkap: A-E bernilai 1-5' : 'Skor tidak ditemukan');
      correctOptionId = scoring?.correctOptionId ?? correctOptionId;
      pointsCorrect = scoring?.pointsCorrect ?? -1;
    } else {
      if (!key) issues.push('Kunci tidak ditemukan');
      if (!score) issues.push('Skor tidak ditemukan');
      if (/^[0-9]+$/.test(score)) pointsCorrect = Number(score);
      else if (score) {
        weights = scores.weights;
        if (!scores.complete) issues.push('Bobot skor harus lengkap A=... sampai E=...');
        pointsCorrect = weights[correctOptionId] ?? 0;
      }
    }
    if (pointsCorrect > 1000 || Object.values(weights).some(weight => weight > 1000)) issues.push('Skor melebihi batas 1000');
    const question = {
      categoryId, section: subtest, subTopic: topic, text: textValue,
      options: ids.map(id => ({ id, text: optionText.get(id) || '', ...(Object.keys(weights).length ? { weight: weights[id] } : {}) })),
      correctOptionId, explanation: explanation.join(' ').trim(),
      pointsCorrect, pointsWrong: 0, status: 'draft' as const,
    };
    return { row: block.number, question, issues };
  });
}
