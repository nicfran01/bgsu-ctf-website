// Splits an event's "when" line (read from the flyer, so its format varies) into
// a date, a time, and a place, and writes each one the same way every time:
//   "Wednesday, 10-14-26 · 6:00PM, Hayes Hall 118"
//   "November 16th · 8:30-10 P.M. · Education 201"
// become { date: 2026-10-14, time: "6:00 PM", place: "Hayes Hall 118" } and
// { date: 2026-11-16, time: "8:30 to 10:00 PM", place: "Education 201" }.

export interface EventWhen {
  /** YYYY-MM-DD, when a date was found. */
  date?: string;
  /** For example "6:00 PM" or "8:30 to 10:00 PM". */
  time?: string;
  /** Whatever is left once the date and time are taken out, for example "Hayes Hall 118". */
  place?: string;
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const MONTH_NAME =
  /\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s+(\d{4}))?\b/i;
const NUMERIC_DATE = /\b(\d{1,2})[-/.](\d{1,2})(?:[-/.](\d{2}|\d{4}))?\b/;
const PERIOD = String.raw`([ap])\.?\s*m\b\.?`;
const CLOCK = String.raw`(\d{1,2})(?::(\d{2}))?`;
const TIME_RANGE = new RegExp(String.raw`\b${CLOCK}\s*(?:${PERIOD})?\s*(?:-|to)\s*${CLOCK}\s*${PERIOD}`, 'i');
const TIME = new RegExp(String.raw`\b${CLOCK}\s*${PERIOD}`, 'i');
const WEEKDAY = /\b(?:mon|tues?|wed(?:nes)?|thu(?:rs?)?|fri|sat(?:ur)?|sun)(?:day)?\b\.?/gi;

const pad = (n: number) => String(n).padStart(2, '0');

function isoDate(year: number, month: number, day: number): string | undefined {
  const d = new Date(Date.UTC(year, month - 1, day));
  if (d.getUTCMonth() !== month - 1 || d.getUTCDate() !== day) return undefined;
  return `${year}-${pad(month)}-${pad(day)}`;
}

/**
 * A flyer without a year ("November 16th") is for an event near the day it was
 * posted: the posting year, or the next one if that would put the event more
 * than six months before the post.
 */
function guessYear(month: number, day: number, postedOn: string): number {
  const posted = new Date(`${postedOn}T00:00:00Z`);
  const year = posted.getUTCFullYear();
  const sixMonths = 183 * 24 * 60 * 60 * 1000;
  return Date.UTC(year, month - 1, day) < posted.getTime() - sixMonths ? year + 1 : year;
}

function clock(hour: string, minute: string | undefined): string {
  return `${Number(hour)}:${minute ?? '00'}`;
}

const periodOf = (p: string) => (p.toLowerCase() === 'a' ? 'AM' : 'PM');

/** Reads the "when" line. postedOn (YYYY-MM-DD) fills in a missing year. */
export function parseEventWhen(when: string, postedOn: string): EventWhen {
  let rest = when;
  const result: EventWhen = {};

  // Time first, so a time range such as "8:30-10" is not read as a date.
  const range = TIME_RANGE.exec(rest);
  const single = range ? null : TIME.exec(rest);
  if (range) {
    const [text, h1, m1, p1, h2, m2, p2] = range;
    const end = periodOf(p2!);
    const start = p1 ? periodOf(p1) : end;
    result.time = start === end ? `${clock(h1!, m1)} to ${clock(h2!, m2)} ${end}` : `${clock(h1!, m1)} ${start} to ${clock(h2!, m2)} ${end}`;
    rest = rest.replace(text, ' ');
  } else if (single) {
    const [text, h, m, p] = single;
    result.time = `${clock(h!, m)} ${periodOf(p!)}`;
    rest = rest.replace(text, ' ');
  }

  const named = MONTH_NAME.exec(rest);
  const numeric = named ? null : NUMERIC_DATE.exec(rest);
  if (named) {
    const month = MONTHS.indexOf(named[1]!.slice(0, 3).toLowerCase()) + 1;
    const day = Number(named[2]);
    const year = named[3] ? Number(named[3]) : guessYear(month, day, postedOn);
    const date = isoDate(year, month, day);
    if (date) {
      result.date = date;
      rest = rest.replace(named[0], ' ');
    }
  } else if (numeric) {
    const month = Number(numeric[1]);
    const day = Number(numeric[2]);
    const y = numeric[3];
    const year = y ? (y.length === 2 ? 2000 + Number(y) : Number(y)) : guessYear(month, day, postedOn);
    const date = isoDate(year, month, day);
    if (date) {
      result.date = date;
      rest = rest.replace(numeric[0], ' ');
    }
  }

  // The weekday is left out: it is written from the date instead, so it is
  // always right and always in the same form.
  const place = rest
    .replace(WEEKDAY, ' ')
    .replace(/[·|]/g, ' ')
    .replace(/\s*,\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .replace(/^[\s,;:@-]+|[\s,;:@-]+$/g, '')
    .replace(/^at\s+/i, '');
  if (place) result.place = place;
  return result;
}

/** For example "Wed, Oct 14, 2026". */
export function formatEventDate(date: string): string {
  return new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${date}T00:00:00Z`),
  );
}
