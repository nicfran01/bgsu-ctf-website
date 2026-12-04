import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { QUIZ_QUESTIONS, QUIZ_RESULTS, label } from '../content.config';
import { challenges, platforms, tools } from '../lib/content/load';
import { quizComplete, quizPicks, type QuizAnswers } from '../lib/quiz';
import { CategoryBadge, DifficultyBadge } from './Badge';
import styles from './InterestQuiz.module.css';

/** Answers are kept on this device only, so a returning visitor sees their results. */
const STORAGE_KEY = 'bgsu-ctf-quiz';

function loadAnswers(): QuizAnswers | null {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as unknown;
    if (saved && typeof saved === 'object' && quizComplete(saved as QuizAnswers)) return saved as QuizAnswers;
  } catch {
    // Storage is blocked or holds something else. Start fresh.
  }
  return null;
}

function saveAnswers(answers: QuizAnswers | null) {
  try {
    if (answers) localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Private browsing can block storage. The quiz still works for this visit.
  }
}

type Stage = { kind: 'intro' } | { kind: 'question'; index: number } | { kind: 'results' };

/** "Not sure where to start?" quiz: six questions, then suggested categories, challenges, tools, and sites. */
export function InterestQuiz() {
  const [answers, setAnswers] = useState<QuizAnswers>(() => loadAnswers() ?? {});
  const [stage, setStage] = useState<Stage>(() => (loadAnswers() ? { kind: 'results' } : { kind: 'intro' }));
  const focusRef = useRef<HTMLHeadingElement & HTMLLegendElement>(null);
  const moved = useRef(false);

  // After the visitor moves to another step, put focus on its heading so screen
  // readers announce it. Not on first load, which would scroll the page.
  useEffect(() => {
    if (moved.current) focusRef.current?.focus();
  }, [stage]);

  const go = (next: Stage) => {
    moved.current = true;
    setStage(next);
  };

  const restart = () => {
    setAnswers({});
    saveAnswers(null);
    go({ kind: 'question', index: 0 });
  };

  if (stage.kind === 'intro') {
    return (
      <div className={styles.panel}>
        <p className={styles.lead}>
          Answer {QUIZ_QUESTIONS.length} quick questions and we will suggest challenge categories, starter write-ups, and tools that fit what you
          like. Your answers stay on this device.
        </p>
        <button type="button" className="button" onClick={() => go({ kind: 'question', index: 0 })}>
          Take the quiz
        </button>
      </div>
    );
  }

  if (stage.kind === 'question') {
    const q = QUIZ_QUESTIONS[stage.index]!;
    const chosen = answers[q.id];
    const last = stage.index === QUIZ_QUESTIONS.length - 1;
    const next = () => {
      if (chosen === undefined) return;
      if (last) {
        saveAnswers(answers);
        go({ kind: 'results' });
      } else {
        go({ kind: 'question', index: stage.index + 1 });
      }
    };

    return (
      <form
        className={styles.panel}
        onSubmit={(e) => {
          e.preventDefault();
          next();
        }}
      >
        <div className={styles.progress}>
          <span>
            Question {stage.index + 1} of {QUIZ_QUESTIONS.length}
          </span>
          <span className={styles.bar} aria-hidden="true">
            <span className={styles.fill} style={{ width: `${((stage.index + 1) / QUIZ_QUESTIONS.length) * 100}%` }} />
          </span>
        </div>
        <fieldset className={styles.fieldset}>
          <legend ref={focusRef} tabIndex={-1} className={styles.question}>
            {q.question}
          </legend>
          <div className={styles.options}>
            {q.answers.map((a, i) => (
              <label key={a.text} className={styles.option}>
                <input type="radio" name={q.id} checked={chosen === i} onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: i }))} />
                <span>{a.text}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className={styles.actions}>
          <button
            type="button"
            className="button button-secondary"
            onClick={() => go(stage.index === 0 ? { kind: 'intro' } : { kind: 'question', index: stage.index - 1 })}
          >
            Back
          </button>
          <button type="submit" className="button" disabled={chosen === undefined}>
            {last ? 'See my results' : 'Next'}
          </button>
        </div>
      </form>
    );
  }

  const picks = quizPicks(answers, challenges, tools, platforms);
  return (
    <div className={styles.panel}>
      <h3 ref={focusRef} tabIndex={-1} className={styles.resultsTitle}>
        Your top picks
      </h3>
      {picks.length === 0 ? (
        <p className={styles.lead}>
          No clear favorite yet, which is fine. Start with the <Link to="/challenges?difficulty=easy">easy challenges</Link> and see what clicks.
        </p>
      ) : (
        <ol className={styles.picks}>
          {picks.map((p, rank) => (
            <li key={p.category} className={styles.pick}>
              <div className={styles.pickHeader}>
                <span className={styles.rank} aria-hidden="true">
                  {rank + 1}
                </span>
                <h4 className={styles.pickTitle}>{label(p.category)}</h4>
              </div>
              <p className={styles.blurb}>{QUIZ_RESULTS[p.category].blurb}</p>

              <div className={styles.columns}>
                <div>
                  <h5 className={styles.listTitle}>Start with</h5>
                  {p.challenges.length ? (
                    <ul className={styles.list}>
                      {p.challenges.map((c) => (
                        <li key={c.slug} className={styles.listItem}>
                          <Link to={`/challenges/${c.slug}`}>{c.title}</Link>
                          <DifficultyBadge value={c.difficulty} />
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className={styles.none}>No write-ups in this category yet. The practice sites below are a good start.</p>
                  )}
                  {p.challenges.length > 0 && (
                    <Link to={`/challenges?category=${p.category}`} className={styles.more}>
                      All {label(p.category)} write-ups
                    </Link>
                  )}
                </div>

                {p.tools.length > 0 && (
                  <div>
                    <h5 className={styles.listTitle}>Tools to learn</h5>
                    <ul className={styles.list}>
                      {p.tools.map((t) => (
                        <li key={t.slug} className={styles.listItem}>
                          <Link to={`/tools/${t.slug}`}>{t.name}</Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {p.platforms.length > 0 && (
                  <div>
                    <h5 className={styles.listTitle}>Practice on</h5>
                    <ul className={styles.list}>
                      {p.platforms.map((pl) => (
                        <li key={pl.name} className={styles.listItem}>
                          <a href={pl.url} target="_blank" rel="noopener noreferrer">
                            {pl.name}
                            <span className="visually-hidden"> (opens in a new tab)</span>
                          </a>
                          {pl.cost && <CategoryBadge value={pl.cost} />}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
      <div className={styles.actions}>
        <button type="button" className="button button-secondary" onClick={restart}>
          Retake the quiz
        </button>
      </div>
    </div>
  );
}
