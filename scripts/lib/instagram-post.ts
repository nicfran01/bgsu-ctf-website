// Turns the text read from an Instagram post image into an event: a title, a
// "when" line, and the remaining text. Used by scripts/sync-instagram.ts.
//
// The club's weekly posts share one layout: the BGSU CTF Club header, a big
// title, a subtitle, a short description, and a bar at the bottom with the date,
// time, and room. The rules below are tuned to that layout. If a guess is wrong,
// fix the entry in content/events.json by hand; the sync never changes an entry
// it already added.

/** One run of text the OCR reader found, with its position in pixels. See scripts/ocr/read_image.py. */
export interface OcrBox {
  text: string;
  /** 0 to 100. */
  confidence: number;
  top: number;
  bottom: number;
  left: number;
  right: number;
}

/** One line of text found in the image, in reading order. */
export interface OcrLine {
  text: string;
  /** 0 to 100, from the OCR engine. */
  confidence: number;
  /** Height of the letters in pixels. */
  height: number;
  /** Lines with the same number are in the same paragraph. */
  paragraph: number;
}

export interface PostText {
  /** The first line clearly bigger than the rest, or empty when there is none. */
  title: string;
  /** Date, time, and place lines joined with " · ". Empty when none were found. */
  when: string;
  /** The other paragraphs, one per line. Empty when there are none. */
  details: string;
}

/** Boxes whose centers are closer than this fraction of their height are on the same row. */
const SAME_ROW_RATIO = 0.5;
/** A gap between rows larger than this fraction of the line height starts a new paragraph. */
const PARAGRAPH_GAP_RATIO = 0.75;
/** A row this many times taller or shorter than the one above starts a new paragraph. */
const PARAGRAPH_HEIGHT_RATIO = 1.3;
/** Lines below this confidence are usually noise from photos or logos. */
const MIN_CONFIDENCE = 60;
/** The title must be at least this many times taller than the typical line. */
const TITLE_MIN_RATIO = 1.4;
/** A following line at least this fraction of the title's height joins it (a title that wraps). */
const TITLE_WRAP_RATIO = 0.8;
const MAX_TITLE_LENGTH = 80;
/** A short line right after a date or time line is taken as the place, for example "Education 201". */
const MAX_PLACE_LENGTH = 40;

/** The club header at the top of every post: a short line with "BGSU" or "CTF CLUB", often with logo noise. */
const HEADER = /\bBGSU\b|\bCTF\s*CLUB\b/i;
const MAX_HEADER_LENGTH = 16;
const WEEKDAY = /\b(?:mon|tues?|wed(?:nes)?|thu(?:rs?)?|fri|sat(?:ur)?|sun)(?:day)?\b/i;
// Whole month names or their short forms only, so "Mario 64" is not March 64.
const MONTH =
  /\b(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?\s+\d{1,2}(?:st|nd|rd|th)?\b/i;
const NUMERIC_DATE = /\b\d{1,2}[-/.]\d{1,2}(?:[-/.]\d{2,4})?\b/;
const TIME = /\b\d{1,2}(?::\d{2})?\s*(?:-\s*\d{1,2}(?::\d{2})?\s*)?(?:a\.?m\.?|p\.?m\.?)(?![a-z])/i;

interface Row {
  boxes: OcrBox[];
  top: number;
  bottom: number;
}

const center = (r: { top: number; bottom: number }) => (r.top + r.bottom) / 2;
const heightOf = (r: { top: number; bottom: number }) => r.bottom - r.top;

/**
 * Joins the boxes the reader found into lines, top to bottom. Boxes side by side
 * on the same row (such as "LAN" and "PARTY" in separate shapes) become one line,
 * left to right. Rows close together with the same letter size share a paragraph.
 */
export function linesFromBoxes(boxes: OcrBox[]): OcrLine[] {
  const rows: Row[] = [];
  for (const box of [...boxes].sort((a, b) => center(a) - center(b))) {
    const row = rows.at(-1);
    if (row && Math.abs(center(box) - center(row)) < SAME_ROW_RATIO * Math.min(heightOf(box), heightOf(row))) {
      row.boxes.push(box);
      row.top = Math.min(row.top, box.top);
      row.bottom = Math.max(row.bottom, box.bottom);
    } else {
      rows.push({ boxes: [box], top: box.top, bottom: box.bottom });
    }
  }

  const lines: OcrLine[] = [];
  let paragraph = 0;
  let previous: Row | undefined;
  for (const row of rows) {
    const height = heightOf(row);
    if (previous) {
      const gap = row.top - previous.bottom;
      const ratio = height / heightOf(previous);
      const newParagraph = gap > PARAGRAPH_GAP_RATIO * Math.min(height, heightOf(previous)) || ratio > PARAGRAPH_HEIGHT_RATIO || ratio < 1 / PARAGRAPH_HEIGHT_RATIO;
      if (newParagraph) paragraph++;
    }
    const text = [...row.boxes]
      .sort((a, b) => a.left - b.left)
      .map((b) => b.text)
      .join(' ');
    lines.push({ text, confidence: Math.min(...row.boxes.map((b) => b.confidence)), height, paragraph });
    previous = row;
  }
  return lines;
}

function clean(text: string): string {
  return (
    text
      .replace(/\s+/g, ' ')
      // A comma after a word with the space lost, such as "Wednesday,11-4-26".
      .replace(/(\p{L}),(?=[\p{L}\p{N}])/gu, '$1, ')
      .trim()
      // Symbols OCR reads from pictures next to the text, such as "§ ¥ bring".
      .replace(/^(?:[^\p{L}\p{N}\s"'(]+\s+)+/u, '')
      // List markers such as ">November 16th".
      .replace(/^[>»•*·-]+\s*/, '')
      // A lone symbol at the end, such as "CODE! ." or "play !".
      .replace(/\s+[^\p{L}\p{N}\s]$/u, '')
      .trim()
  );
}

/** True for lines that read like words: at least one 3-letter word and mostly letters. */
function looksLikeText(text: string): boolean {
  if (!/\p{L}{3,}/u.test(text)) return false;
  const chars = text.replace(/\s/g, '');
  const letters = chars.match(/[\p{L}\p{N}]/gu)?.length ?? 0;
  return letters / chars.length >= 0.6;
}

/** Drops header, low-confidence, and junk lines, and cleans the rest. Date and time lines such as "8:30-10 P.M." count as text. */
export function usableLines(lines: OcrLine[]): OcrLine[] {
  return lines
    .map((l) => ({ ...l, text: clean(l.text) }))
    .filter((l) => l.confidence >= MIN_CONFIDENCE && l.text !== '')
    .filter((l) => looksLikeText(l.text) || isWhenLine(l.text))
    .filter((l) => !(l.text.length <= MAX_HEADER_LENGTH && HEADER.test(l.text)));
}

export function isWhenLine(text: string): boolean {
  return WEEKDAY.test(text) || MONTH.test(text) || NUMERIC_DATE.test(text) || TIME.test(text);
}

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
}

function cut(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 3).trimEnd()}...` : text;
}

/** Joins lines into paragraphs (one per output line), using the OCR engine's grouping. */
function paragraphs(lines: OcrLine[]): string {
  const out: string[] = [];
  let last: number | undefined;
  for (const l of lines) {
    if (l.paragraph === last && out.length) out[out.length - 1] += ` ${l.text}`;
    else out.push(l.text);
    last = l.paragraph;
  }
  return out.join('\n');
}

/** Indexes of the date and time lines, plus a short line with a number right after one (the room). */
function whenIndexes(usable: OcrLine[]): Set<number> {
  const found = new Set<number>();
  usable.forEach((l, i) => {
    if (!isWhenLine(l.text)) return;
    found.add(i);
    const next = usable[i + 1];
    if (next && !isWhenLine(next.text) && /\d/.test(next.text) && next.text.length <= MAX_PLACE_LENGTH) found.add(i + 1);
  });
  return found;
}

function joinWhen(lines: OcrLine[]): string {
  return lines.map((l) => l.text.replace(/[,;:]+$/, '')).join(' · ');
}

export function postTextFromLines(lines: OcrLine[]): PostText {
  const usable = usableLines(lines);
  if (!usable.length) return { title: '', when: '', details: '' };

  const whenIdx = whenIndexes(usable);

  // Title: the first line from the top that is clearly taller than a typical line.
  // The first, not the tallest, because pictures lower down can hold big logo
  // text (such as "BINARY NINJA" on the reverse engineering post).
  const typical = median(usable.map((l) => l.height));
  const titleStart = usable.findIndex((l, i) => !whenIdx.has(i) && l.height >= typical * TITLE_MIN_RATIO);
  const titleIdx = new Set<number>();
  if (titleStart >= 0) {
    titleIdx.add(titleStart);
    const next = usable[titleStart + 1];
    const joined = next ? `${usable[titleStart]!.text} ${next.text}` : '';
    if (next && !whenIdx.has(titleStart + 1) && next.height >= usable[titleStart]!.height * TITLE_WRAP_RATIO && joined.length <= MAX_TITLE_LENGTH) {
      titleIdx.add(titleStart + 1);
    }
  }

  const title = cut(
    usable
      .filter((_, i) => titleIdx.has(i))
      .map((l) => l.text)
      .join(' '),
    MAX_TITLE_LENGTH,
  );
  const when = joinWhen(usable.filter((_, i) => whenIdx.has(i)));
  const details = paragraphs(usable.filter((_, i) => !titleIdx.has(i) && !whenIdx.has(i)));
  return { title, when, details };
}

/**
 * A title from the caption, for posts whose image has no clear title. Emoji are
 * dropped, and a caption of one word (such as "TONIGHT!!") is not used.
 */
export function titleFromCaption(caption: string): string {
  const first = (caption.split('\n').find((l) => l.trim()) ?? '')
    .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (first.split(' ').filter((w) => /\p{L}{2,}/u.test(w)).length < 2) return '';
  return cut(first, MAX_TITLE_LENGTH);
}

/** The first sentence of the details, when it is short enough to be a title. Used as a last resort. */
export function titleFromDetails(details: string): string {
  const sentence = /^[^\n.!?]+[.!?]?/.exec(details)?.[0]?.trim() ?? '';
  return sentence.length >= 8 && sentence.length <= 60 ? sentence : '';
}

/** The calendar day in Bowling Green for an Instagram timestamp such as 2026-12-01T23:30:00+0000. */
export function localDate(timestamp: string): string {
  const date = new Date(timestamp.replace(/([+-]\d{2})(\d{2})$/, '$1:$2'));
  if (Number.isNaN(date.getTime())) throw new Error(`the post has a timestamp that is not a date: "${timestamp}"`);
  // en-CA formats dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}
