// Scores the Home page quiz and picks what to suggest. The questions and the
// text for each result are in QUIZ_QUESTIONS and QUIZ_RESULTS in content.config.ts.

import { DIFFICULTIES, QUIZ_QUESTIONS, QUIZ_RESULTS, type QuizCategory } from '../content.config';
import type { ChallengeSummary, PlatformEntry, ToolSummary } from './content/types';

/** The chosen answer index for each question id. */
export type QuizAnswers = Record<string, number>;

export interface QuizPick {
  category: QuizCategory;
  points: number;
  challenges: ChallengeSummary[];
  tools: ToolSummary[];
  platforms: PlatformEntry[];
}

const PICKS = 3;
const PER_LIST = 3;

/** Points per category, highest first. Ties keep the order of QUIZ_RESULTS. */
export function scoreQuiz(answers: QuizAnswers): { category: QuizCategory; points: number }[] {
  const totals = new Map<QuizCategory, number>(Object.keys(QUIZ_RESULTS).map((c) => [c as QuizCategory, 0]));
  for (const q of QUIZ_QUESTIONS) {
    const answer = q.answers[answers[q.id] ?? -1];
    for (const [category, points] of Object.entries(answer?.points ?? {})) {
      totals.set(category as QuizCategory, (totals.get(category as QuizCategory) ?? 0) + (points ?? 0));
    }
  }
  return [...totals].map(([category, points]) => ({ category, points })).sort((a, b) => b.points - a.points);
}

/** The top categories with starter challenges (easiest first), tool guides, and practice sites. */
export function quizPicks(answers: QuizAnswers, challenges: ChallengeSummary[], tools: ToolSummary[], platforms: PlatformEntry[]): QuizPick[] {
  return scoreQuiz(answers)
    .filter((s) => s.points > 0)
    .slice(0, PICKS)
    .map(({ category, points }) => {
      const result = QUIZ_RESULTS[category];
      const toolScore = (t: ToolSummary) =>
        (result.toolCategories.includes(t.category) ? 2 - result.toolCategories.indexOf(t.category) * 0.5 : 0) +
        (t.tags.some((tag) => tag === category || result.toolTags.includes(tag)) ? 1 : 0);
      return {
        category,
        points,
        challenges: challenges
          .filter((c) => c.category === category)
          .sort((a, b) => DIFFICULTIES.indexOf(a.difficulty) - DIFFICULTIES.indexOf(b.difficulty))
          .slice(0, PER_LIST),
        tools: tools
          .filter((t) => toolScore(t) > 0)
          .sort((a, b) => toolScore(b) - toolScore(a) || a.name.localeCompare(b.name))
          .slice(0, PER_LIST),
        // Free sites first, since these are for getting started.
        platforms: platforms
          .filter((p) => (p.focus as string[]).includes(category))
          .sort((a, b) => Number(b.cost === 'free') - Number(a.cost === 'free'))
          .slice(0, 2),
      };
    });
}

/** True once every question has an answer. */
export function quizComplete(answers: QuizAnswers): boolean {
  return QUIZ_QUESTIONS.every((q) => answers[q.id] !== undefined && q.answers[answers[q.id]!] !== undefined);
}
