import { useEffect, useRef, useState } from 'react';
import { assetUrls } from '../lib/content/assets';
import type { EventEntry } from '../lib/content/types';
import { formatDate } from '../lib/format';
import { EventDialog } from './EventDialog';
import { EventWhen } from './EventWhen';
import styles from './EventRow.module.css';

function EventCard({ event, onOpen }: { event: EventEntry; onOpen: () => void }) {
  return (
    <article className={styles.card}>
      {/* The title and when line below hold the text read from this image, so it needs no alt text of its own. */}
      <img src={assetUrls[event.image]} alt="" loading="lazy" decoding="async" className={styles.image} />
      <div className={styles.body}>
        <h3 className={styles.title}>
          <button type="button" className={styles.link} onClick={onOpen} aria-haspopup="dialog">
            {event.title}
          </button>
        </h3>
        {event.when ? (
          <EventWhen when={event.when} postedOn={event.date} className={styles.info} />
        ) : (
          <p className={`${styles.date} ${styles.info}`}>
            Posted <time dateTime={event.date}>{formatDate(event.date)}</time>
          </p>
        )}
      </div>
    </article>
  );
}

/** A row of event cards that scrolls left and right. */
export function EventRow({ events, label }: { events: EventEntry[]; label: string }) {
  const listRef = useRef<HTMLUListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(true);
  const [open, setOpen] = useState<EventEntry | null>(null);

  // Track the scroll position so each arrow turns off at its end of the row.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const update = () => {
      setAtStart(list.scrollLeft <= 1);
      setAtEnd(list.scrollLeft + list.clientWidth >= list.scrollWidth - 1);
    };
    update();
    list.addEventListener('scroll', update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(list);
    return () => {
      list.removeEventListener('scroll', update);
      observer.disconnect();
    };
  }, [events.length]);

  // Each arrow moves the row by about one screen of cards.
  const scroll = (direction: 1 | -1) => {
    const list = listRef.current;
    if (!list) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    list.scrollBy({ left: direction * list.clientWidth * 0.9, behavior: reduceMotion ? 'instant' : 'smooth' });
  };

  return (
    <div className={styles.wrap}>
      {/* tabIndex lets keyboard users scroll the row with the arrow keys. */}
      <ul ref={listRef} className={styles.list} aria-label={label} tabIndex={0}>
        {events.map((e) => (
          <li key={e.id} className={styles.item}>
            <EventCard event={e} onOpen={() => setOpen(e)} />
          </li>
        ))}
      </ul>
      {!(atStart && atEnd) && (
        <div className={styles.controls}>
          <button type="button" className={styles.arrow} onClick={() => scroll(-1)} disabled={atStart} aria-label="Scroll events left">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
              <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button type="button" className={styles.arrow} onClick={() => scroll(1)} disabled={atEnd} aria-label="Scroll events right">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
              <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      )}
      {open && <EventDialog key={open.id} event={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
