import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { CHALLENGE_CATEGORIES, QUIZ_QUESTIONS, QUIZ_RESULTS } from '../../src/content.config.ts';
import type { ChallengeSummary, PlatformEntry, ToolSummary } from '../../src/lib/content/types.ts';
import { quizComplete, quizPicks, scoreQuiz, type QuizAnswers } from '../../src/lib/quiz.ts';

/** Answers choosing, for every question, the option that gives the most points to one category. */
function leaningTo(category: string): QuizAnswers {
  const answers: QuizAnswers = {};
  for (const q of QUIZ_QUESTIONS) {
    let best = 0;
    q.answers.forEach((a, i) => {
      const points = (a.points as Record<string, number>)[category] ?? 0;
      if (points > ((q.answers[best]!.points as Record<string, number>)[category] ?? 0)) best = i;
    });
    answers[q.id] = best;
  }
  return answers;
}

const challenge = (slug: string, category: string, difficulty: string) =>
  ({ slug, title: slug, category, difficulty, tags: [] }) as unknown as ChallengeSummary;
const tool = (slug: string, category: string, tags: string[] = []) => ({ slug, name: slug, category, tags }) as unknown as ToolSummary;
const platform = (name: string, focus: string[], cost?: string) => ({ name, url: 'https://example.com', focus, cost }) as unknown as PlatformEntry;

describe('the quiz questions', () => {
  test('every answer gives points only to categories that have a result', () => {
    for (const q of QUIZ_QUESTIONS) {
      for (const a of q.answers) {
        for (const c of Object.keys(a.points)) assert.ok(c in QUIZ_RESULTS, `${q.id}: "${c}"`);
      }
    }
  });

  test('every result category is a real challenge category', () => {
    for (const c of Object.keys(QUIZ_RESULTS)) assert.ok((CHALLENGE_CATEGORIES as readonly string[]).includes(c), c);
  });

  test('question ids are unique', () => {
    assert.equal(new Set(QUIZ_QUESTIONS.map((q) => q.id)).size, QUIZ_QUESTIONS.length);
  });

  test('every category can come out on top', () => {
    for (const c of Object.keys(QUIZ_RESULTS)) {
      assert.equal(scoreQuiz(leaningTo(c))[0]?.category, c, c);
    }
  });
});

describe('scoring', () => {
  test('a quiz is complete only when every question has a valid answer', () => {
    assert.ok(!quizComplete({}));
    assert.ok(quizComplete(leaningTo('web')));
    assert.ok(!quizComplete({ ...leaningTo('web'), [QUIZ_QUESTIONS[0]!.id]: 99 }));
  });

  test('picks list easy challenges first, matching tools, and free sites first', () => {
    const picks = quizPicks(
      leaningTo('osint'),
      [challenge('hard-one', 'osint', 'hard'), challenge('easy-one', 'osint', 'easy'), challenge('web-one', 'web', 'easy')],
      [tool('sherlock', 'recon', ['osint']), tool('exiftool', 'forensics', ['osint']), tool('burp', 'web')],
      [platform('paid-site', ['osint'], 'paid'), platform('free-site', ['osint'], 'free'), platform('web-site', ['web'], 'free')],
    );
    const top = picks[0]!;
    assert.equal(top.category, 'osint');
    assert.deepEqual(top.challenges.map((c) => c.slug), ['easy-one', 'hard-one']);
    assert.deepEqual(top.tools.map((t) => t.slug), ['sherlock', 'exiftool']);
    assert.deepEqual(top.platforms.map((p) => p.name), ['free-site', 'paid-site']);
    assert.ok(picks.length <= 3);
  });

  test('"Not sure yet" and no answers give no picks', () => {
    assert.deepEqual(quizPicks({}, [], [], []), []);
  });
});
