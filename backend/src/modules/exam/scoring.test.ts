import { expect, test } from 'bun:test';
import { scoreAttempt, type Snapshot } from './scoring';

const options = ['A', 'B', 'C', 'D', 'E'].map((id, index) => ({ id: id as 'A' | 'B' | 'C' | 'D' | 'E', text: id, weight: index + 1 }));
const snapshot: Snapshot = {
  packageTitle: 'Test', categoryId: 'asn', sections: [{ id: 'TWK', name: 'TWK', questionCount: 2, passingScore: 4 }, { id: 'TKP', name: 'TKP', questionCount: 1, passingScore: 4 }], scoring: { overallPassingScore: 8, weightedCorrectThreshold: 4 },
  questions: [
    { id: '1', categoryId: 'asn', subcategoryId: 'sub-1', section: 'TWK', subTopic: 'Sejarah', text: 'One', options: options.map(({ id, text }) => ({ id, text })), correctOptionId: 'B', explanation: 'B', pointsCorrect: 5, pointsWrong: 1, version: 1 },
    { id: '2', categoryId: 'asn', subcategoryId: 'sub-1', section: 'TWK', subTopic: 'Sejarah', text: 'Two', options: options.map(({ id, text }) => ({ id, text })), correctOptionId: 'C', explanation: 'C', pointsCorrect: 5, pointsWrong: 1, version: 1 },
    { id: '3', categoryId: 'asn', subcategoryId: 'sub-2', section: 'TKP', subTopic: 'Sikap', text: 'Three', options, correctOptionId: 'B', explanation: 'Weighted', pointsCorrect: 5, pointsWrong: 0, version: 1 },
  ],
};

test('scores correct, wrong, weighted choices, sections, categories and subcategories', () => {
  const result = scoreAttempt(snapshot, { '1': 'B', '2': 'A', '3': 'E' });
  expect(result.totalScore).toBe(9);
  expect(result.maxScore).toBe(15);
  expect([result.correctCount, result.wrongCount, result.emptyCount]).toEqual([2, 1, 0]);
  expect(result.sectionBreakdown.map(s => s.passed)).toEqual([true, true]);
  expect(result.passingGradeReached).toBe(true);
  expect(result.categoryBreakdown[0].score).toBe(9);
  expect(result.subcategoryBreakdown.map(s => s.score)).toEqual([4, 5]);
  expect(result.weakTopics).toContain('Sejarah');
  expect(result.strongTopics).toContain('Sikap');
});

test('applies configured passing grades and counts empty answers', () => {
  const result = scoreAttempt(snapshot, { '1': 'B' });
  expect(result.totalScore).toBe(5);
  expect(result.emptyCount).toBe(2);
  expect(result.passingGradeReached).toBe(false);
  expect(result.sectionBreakdown[1].passed).toBe(false);
});

test('weighted correct count follows score threshold rather than the answer key', () => {
  const result = scoreAttempt(snapshot, { '3': 'B' });
  expect(result.totalScore).toBe(2);
  expect(result.correctCount).toBe(0);
  expect(result.wrongCount).toBe(1);
});
