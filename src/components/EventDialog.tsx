import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { label } from '../content.config';
import { assetUrls } from '../lib/content/assets';
import { challenges, tools } from '../lib/content/load';
import type { EventEntry } from '../lib/content/types';
import { relatedToEvent } from '../lib/related';
import { CategoryBadge, DifficultyBadge } from './Badge';
import { EventWhen } from './EventWhen';
import styles from './EventDialog.module.css';

/** A square with an arrow out of its top right corner: opens somewhere else. */
const externalIcon = (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * A popup with the full flyer on the right and, on the left, the event text and
 * challenges and tools on this site that fit it. Uses the native <dialog>, so
 * focus stays inside and Escape closes it.
 */
export function EventDialog({ event, onClose }: { event: EventEntry; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  // No cleanup: removing the dialog from the page also closes it. Calling close()
  // there would fire onClose, which React's development mode does on every mount.
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const related = relatedToEvent(event, challenges, tools);
  const hasRelated = related.challenges.length > 0 || related.tools.length > 0;
  // The text read from the flyer describes it for screen readers. The title and
  // when line are already in the popup, so a flyer with no other text needs none.
  const alt = event.details ? `Flyer: ${event.details.replace(/\n/g, ' ')}` : '';
  const image = <img src={assetUrls[event.image]} alt={alt} className={styles.image} />;

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby="event-dialog-title"
      onClose={onClose}
      // A click on the dark area around the popup lands on the dialog itself.
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
    >
      <div className={styles.layout}>
        <div className={styles.info}>
          <div className={styles.top}>
            <h2 id="event-dialog-title" className={styles.title}>
              {event.title}
            </h2>
            <button type="button" className={styles.close} onClick={() => ref.current?.close()} aria-label="Close">
              <span aria-hidden="true">×</span>
            </button>
          </div>
          {event.when && <EventWhen when={event.when} postedOn={event.date} className={styles.when} />}

          {hasRelated ? (
            <>
              {related.challenges.length > 0 && (
                <section aria-labelledby="event-dialog-challenges">
                  <h3 id="event-dialog-challenges" className={styles.heading}>
                    Practice challenges
                  </h3>
                  <ul className={styles.list}>
                    {related.challenges.map((c) => (
                      <li key={c.slug} className={styles.item}>
                        <Link to={`/challenges/${c.slug}`} className={styles.itemLink}>
                          {c.title}
                        </Link>
                        <span className={styles.badges}>
                          <CategoryBadge value={c.category} />
                          <DifficultyBadge value={c.difficulty} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {related.tools.length > 0 && (
                <section aria-labelledby="event-dialog-tools">
                  <h3 id="event-dialog-tools" className={styles.heading}>
                    Tool guides
                  </h3>
                  <ul className={styles.list}>
                    {related.tools.map((t) => (
                      <li key={t.slug} className={styles.item}>
                        <Link to={`/tools/${t.slug}`} className={styles.itemLink}>
                          {t.name}
                        </Link>
                        <span className={styles.toolCategory}>{label(t.category)}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </>
          ) : (
            <p className={styles.browse}>
              Looking for practice? Browse the <Link to="/challenges">challenge write-ups</Link> and <Link to="/tools">tool guides</Link>.
            </p>
          )}

          {event.url && (
            <a href={event.url} target="_blank" rel="noopener noreferrer" className={`button button-secondary ${styles.instagram}`}>
              View on Instagram
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          )}
        </div>

        <div className={styles.flyer}>
          {event.url ? (
            <a href={event.url} target="_blank" rel="noopener noreferrer" className={styles.flyerLink}>
              {image}
              <span className={styles.corner}>
                {externalIcon}
                <span className="visually-hidden">Open the post on Instagram (opens in a new tab)</span>
              </span>
            </a>
          ) : (
            image
          )}
        </div>
      </div>
    </dialog>
  );
}
