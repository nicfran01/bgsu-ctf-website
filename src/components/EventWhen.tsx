import type { ReactNode } from 'react';
import { formatEventDate, parseEventWhen } from '../lib/event-when';
import styles from './EventWhen.module.css';

const icon = (path: ReactNode) => (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false" className={styles.icon}>
    <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {path}
    </g>
  </svg>
);

const calendarIcon = icon(
  <>
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </>,
);
const clockIcon = icon(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </>,
);
const pinIcon = icon(
  <>
    <path d="M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.9-7 11-7 11z" />
    <circle cx="12" cy="10" r="2.5" />
  </>,
);

/**
 * The date, time, and place of an event, one per line with an icon, always in
 * the same format. A when line the parser cannot split is shown as it is.
 */
export function EventWhen({ when, postedOn, className }: { when: string; postedOn: string; className?: string | undefined }) {
  const { date, time, place } = parseEventWhen(when, postedOn);
  const classes = className ? `${styles.list} ${className}` : styles.list;
  if (!date && !time && !place) return <p className={classes}>{when}</p>;
  return (
    <ul className={classes}>
      {date && (
        <li className={styles.item}>
          {calendarIcon}
          <span className="visually-hidden">Date: </span>
          <time dateTime={date}>{formatEventDate(date)}</time>
        </li>
      )}
      {time && (
        <li className={styles.item}>
          {clockIcon}
          <span className="visually-hidden">Time: </span>
          {time}
        </li>
      )}
      {place && (
        <li className={styles.item}>
          {pinIcon}
          <span className="visually-hidden">Place: </span>
          {place}
        </li>
      )}
    </ul>
  );
}
