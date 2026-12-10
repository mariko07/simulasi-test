import type { ExamSection, ScoringRules } from '../packages/model';

export type Option = { id: 'A' | 'B' | 'C' | 'D' | 'E'; text: string; imageUrl?: string | null; weight?: number };
export type SnapshotQuestion = { id: string; categoryId: string; subcategoryId?: string | null; section: string; subTopic: string; text: string; imageUrl?: string | null; options: Option[]; correctOptionId: Option['id']; explanation: string; pointsCorrect: number; pointsWrong: number; version: number };
export type Snapshot = { packageTitle: string; categoryId: string; sections: ExamSection[]; scoring: ScoringRules; questions: SnapshotQuestion[] };
export type Answers = Record<string, Option['id']>;

export function scoreAttempt(snapshot: Snapshot, answers: Answers) {
  const groups = new Map<string, { section: string; score: number; maxScore: number; correct: number; total: number }>();
  const categories = new Map<string, { categoryId: string; score: number; maxScore: number }>();
  const subcategories = new Map<string, { subcategoryId: string; score: number; maxScore: number }>();
  const topics = new Map<string, { correct: number; total: number }>();
  let correctCount = 0, wrongCount = 0, emptyCount = 0, totalScore = 0, maxScore = 0;
  const correctQuestionIds: string[] = [], wrongQuestionIds: string[] = [];
  for (const q of snapshot.questions) {
    const selected = answers[q.id];
    const weighted = q.options.every(o => o.weight !== undefined);
    const chosen = q.options.find(o => o.id === selected);
    const maximum = weighted ? Math.max(...q.options.map(o => o.weight ?? 0)) : q.pointsCorrect;
    const value = !selected ? 0 : weighted ? chosen?.weight ?? 0 : selected === q.correctOptionId ? q.pointsCorrect : -q.pointsWrong;
    const correct = weighted ? !!selected && value >= (snapshot.scoring.weightedCorrectThreshold ?? 4) : selected === q.correctOptionId;
    if (!selected) emptyCount++; else if (correct) { correctCount++; correctQuestionIds.push(q.id); } else { wrongCount++; wrongQuestionIds.push(q.id); }
    totalScore += value; maxScore += maximum;
    const section = groups.get(q.section) ?? { section: q.section, score: 0, maxScore: 0, correct: 0, total: 0 };
    section.score += value; section.maxScore += maximum; section.correct += Number(correct); section.total++;
    groups.set(q.section, section);
    const cat = categories.get(q.categoryId) ?? { categoryId: q.categoryId, score: 0, maxScore: 0 };
    cat.score += value; cat.maxScore += maximum; categories.set(q.categoryId, cat);
    if (q.subcategoryId) { const sub = subcategories.get(q.subcategoryId) ?? { subcategoryId: q.subcategoryId, score: 0, maxScore: 0 }; sub.score += value; sub.maxScore += maximum; subcategories.set(q.subcategoryId, sub); }
    const topicName = q.subTopic || q.section;
    const topic = topics.get(topicName) ?? { correct: 0, total: 0 }; topic.correct += Number(correct); topic.total++; topics.set(topicName, topic);
  }
  const sectionBreakdown = [...groups.values()].map(group => {
    const configured = snapshot.sections.find(section => section.id === group.section || section.name === group.section)?.passingScore;
    const passingScore = configured ?? Math.ceil(group.maxScore * 0.6);
    return { section: group.section, score: group.score, maxScore: group.maxScore, passingScore, passed: group.score >= passingScore };
  });
  const overallPassingScore = snapshot.scoring.overallPassingScore;
  const passingGradeReached = sectionBreakdown.every(section => section.passed) && (overallPassingScore === undefined || totalScore >= overallPassingScore);
  return { totalScore, maxScore, correctCount, wrongCount, emptyCount, correctQuestionIds, wrongQuestionIds, passingGradeReached, sectionBreakdown, categoryBreakdown: [...categories.values()], subcategoryBreakdown: [...subcategories.values()], strongTopics: [...topics].filter(([,v]) => v.correct / v.total >= .7).map(([name]) => name), weakTopics: [...topics].filter(([,v]) => v.correct / v.total < .6).map(([name]) => name) };
}

export function publicQuestions(snapshot: Snapshot, completed: boolean) {
  return snapshot.questions.map(q => completed ? { ...q, options: q.options.map(o => ({ ...o, isCorrect: o.id === q.correctOptionId })) } : {
    id: q.id, categoryId: q.categoryId, subcategoryId: q.subcategoryId, section: q.section, subTopic: q.subTopic, text: q.text, imageUrl: q.imageUrl,
    options: q.options.map(o => ({ id: o.id, text: o.text, imageUrl: o.imageUrl ?? null })), status: 'published', version: q.version,
  });
}
