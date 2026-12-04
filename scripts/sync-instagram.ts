// npm run sync:events
//   Adds the club's newest Instagram posts to content/events.json. For each post
//   it does not have yet, it downloads the image into content/events/images/,
//   reads the text in the image with RapidOCR (free OCR that runs locally, through
//   scripts/ocr/read_image.py), and uses that text for the event's title, "when"
//   line, and details. Needs Python 3 with scripts/ocr/requirements.txt installed;
//   set OCR_PYTHON to use a Python other than python3.
//
//   Needs BEHOLD_FEED_URL: the JSON feed URL from behold.so, which reads the
//   club account for us (see "Instagram events" in README.md).
//   Entries already in the file are never changed, so hand edits stay. A post
//   hidden in Behold is removed. Only the newest siteConfig.eventCount entries
//   are kept, and images no entry uses are deleted.
//
// npm run sync:events -- --add <image> <YYYY-MM-DD> [post link]
//   Adds an older post that is no longer in the feed (Behold's free plan sends
//   only the newest 6), from a copy of its image. The post link is optional.
//
// npm run sync:events -- --read <image>
//   Reads one image file and prints the event text it would produce. Needs no
//   feed URL. Use it to check how a post design reads before posting it.

import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { EventEntry } from '../src/lib/content/types.ts';
import { compareEvents } from '../src/lib/content/validate.ts';
import { siteConfig } from '../src/site.config.ts';
import { linesFromBoxes, localDate, postTextFromLines, titleFromCaption, titleFromDetails, type OcrBox, type PostText } from './lib/instagram-post.ts';

// Behold feed URLs look like https://feeds.behold.so/<id>.
const FEED_URL_PATTERN = /^https:\/\/feeds\.behold\.so\/[A-Za-z0-9_-]+\/?$/;

const root = process.cwd();
const EVENTS_FILE = join(root, 'content', 'events.json');
const IMAGES_DIR = join(root, 'content', 'events', 'images');
const IMAGES_REPO_DIR = 'content/events/images';
const IMAGE_TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

/** One image size in a Behold post. These copies are hosted by Behold and cropped square. */
interface BeholdSize {
  mediaUrl: string;
  width: number;
  height: number;
}

/** The fields this script uses from a post in a Behold JSON feed. */
interface BeholdPost {
  id: string;
  timestamp: string;
  permalink: string;
  mediaType: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM';
  /** The uncropped original on Instagram's CDN. The link expires after a few days. */
  mediaUrl?: string | null;
  /** For videos: the uncropped cover image on Instagram's CDN. */
  thumbnailUrl?: string;
  caption?: string;
  /** "hidden" when the post was hidden in Behold. */
  visibility?: string;
  /** small (400px), medium (700px), large (1000px), full (2000px), all webp. */
  sizes?: Partial<Record<'small' | 'medium' | 'large' | 'full', BeholdSize>>;
}

// ---------------------------------------------------------------------------
// OCR

const OCR_SCRIPT = join(root, 'scripts', 'ocr', 'read_image.py');
/** The Python that has RapidOCR installed. OCR_PYTHON can point at a virtual environment. */
const python = process.env.OCR_PYTHON?.trim() || 'python3';
const INSTALL_HINT = 'Install the OCR reader with: pip install -r scripts/ocr/requirements.txt';

/** The reader is missing or cannot start. Stops the whole sync instead of skipping each post. */
class OcrSetupError extends Error {}

async function readImageText(image: Buffer): Promise<PostText> {
  return postTextFromLines(linesFromBoxes(await ocrBoxes(image)));
}

/** Runs scripts/ocr/read_image.py (RapidOCR) on the image bytes. */
function ocrBoxes(image: Buffer): Promise<OcrBox[]> {
  return new Promise((resolve, reject) => {
    const child = spawn(python, [OCR_SCRIPT]);
    let stdout = '';
    let stderr = '';
    child.stdout.setEncoding('utf8').on('data', (d: string) => (stdout += d));
    child.stderr.setEncoding('utf8').on('data', (d: string) => (stderr += d));
    // If Python exits before reading the image, the 'close' handler reports why.
    child.stdin.on('error', () => {});
    child.on('error', (err) => reject(new OcrSetupError(`could not start ${python} (${err.message}). ${INSTALL_HINT}`)));
    child.on('close', (code) => {
      if (code !== 0) {
        if (/No module named '(rapidocr|onnxruntime)'/.test(stderr)) reject(new OcrSetupError(`RapidOCR is not installed for ${python}. ${INSTALL_HINT}`));
        else reject(new Error(`the OCR reader failed: ${stderr.trim().split('\n').at(-1) ?? `exit code ${code}`}`));
        return;
      }
      try {
        resolve((JSON.parse(stdout) as { boxes: OcrBox[] }).boxes);
      } catch {
        reject(new Error('the OCR reader did not print JSON'));
      }
    });
    child.stdin.end(image);
  });
}

// ---------------------------------------------------------------------------
// Behold

/** Reads the posts from the Behold feed, newest first. The feed URL is never printed. */
async function feedPosts(feedUrl: string): Promise<BeholdPost[]> {
  const res = await fetch(feedUrl);
  if (!res.ok) throw new Error(`the Behold feed returned HTTP ${res.status}. Check the feed in behold.so and that BEHOLD_FEED_URL is current.`);
  const body = (await res.json().catch(() => null)) as { posts?: BeholdPost[] } | null;
  if (!body || !Array.isArray(body.posts)) throw new Error('the Behold feed did not return a list of posts.');
  console.log(`Read ${body.posts.length} posts from the Behold feed.`);
  return [...body.posts].sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}

/**
 * Where to get the image, best first. The uncropped original comes first: the
 * club's posts are 4:5 and Behold's sizes are square crops, which cut off the
 * date bar at the bottom. For a video it is the cover image, and for a carousel
 * the first slide.
 */
function imageUrlsFor(post: BeholdPost): string[] {
  const original = post.mediaType === 'VIDEO' ? post.thumbnailUrl : post.mediaUrl;
  const { full, large, medium } = post.sizes ?? {};
  return [original, full?.mediaUrl, large?.mediaUrl, medium?.mediaUrl].filter((u): u is string => !!u);
}

/** Downloads the first image that works. */
async function downloadImage(post: BeholdPost): Promise<{ data: Buffer; ext: string }> {
  const urls = imageUrlsFor(post);
  if (!urls.length) throw new Error('the feed has no image for it');
  let lastError: unknown;
  for (const url of urls) {
    try {
      return await download(url);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError;
}

async function download(url: string): Promise<{ data: Buffer; ext: string }> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`downloading the post image failed with HTTP ${res.status}`);
  const type = (res.headers.get('content-type') ?? '').split(';')[0]!.trim();
  return { data: Buffer.from(await res.arrayBuffer()), ext: IMAGE_TYPES[type] ?? 'jpg' };
}

// ---------------------------------------------------------------------------
// Events

function readEvents(): EventEntry[] {
  if (!existsSync(EVENTS_FILE)) return [];
  const data: unknown = JSON.parse(readFileSync(EVENTS_FILE, 'utf8'));
  if (!Array.isArray(data)) throw new Error('content/events.json must be a list. Fix it, then run the sync again.');
  return data as EventEntry[];
}

function eventFromPost(post: BeholdPost, image: string, text: PostText): EventEntry {
  const caption = post.caption?.trim() ?? '';
  const title = text.title || titleFromCaption(caption) || titleFromDetails(text.details) || 'Instagram post';
  const entry: EventEntry = {
    id: post.id,
    title,
    date: localDate(post.timestamp),
    url: post.permalink,
    image,
  };
  if (text.when) entry.when = text.when;
  if (text.details) entry.details = text.details;
  if (caption) entry.caption = caption;
  return entry;
}

/** The short code in a post link, such as DeaGRblTTb_ in https://www.instagram.com/p/DeaGRblTTb_/. */
function shortCode(url: string | undefined): string | undefined {
  if (!url) return undefined;
  return /instagram\.com\/(?:[\w.]+\/)?(?:p|reel)\/([A-Za-z0-9_-]+)/.exec(url)?.[1];
}

/** Keeps the newest siteConfig.eventCount entries, writes the file, and deletes unused images. */
function saveEvents(events: EventEntry[]): EventEntry[] {
  const kept = [...events].sort(compareEvents).slice(0, siteConfig.eventCount);
  writeFileSync(EVENTS_FILE, `${JSON.stringify(kept, null, 2)}\n`);
  removeUnusedImages(kept);
  return kept;
}

/** Deletes images in content/events/images/ that no entry uses. */
function removeUnusedImages(events: EventEntry[]) {
  if (!existsSync(IMAGES_DIR)) return;
  const used = new Set(events.map((e) => e.image));
  for (const name of readdirSync(IMAGES_DIR)) {
    if (name.startsWith('.')) continue;
    if (!used.has(`${IMAGES_REPO_DIR}/${name}`)) {
      rmSync(join(IMAGES_DIR, name));
      console.log(`Removed ${IMAGES_REPO_DIR}/${name}`);
    }
  }
}

async function sync(feedUrl: string) {
  const feed = await feedPosts(feedUrl);
  // Hiding a post in Behold removes it from the site.
  const hidden = new Set(feed.filter((p) => p.visibility && p.visibility !== 'visible').map((p) => p.id));
  const events = readEvents().filter((e) => {
    if (!hidden.has(e.id)) return true;
    console.log(`Removed "${e.title}": the post is hidden in Behold.`);
    return false;
  });
  // Entries added by hand with --add use the post's short code as the id, so
  // match on the link too.
  const known = new Set(events.flatMap((e) => [e.id, shortCode(e.url)]));
  const posts = feed.filter((p) => !known.has(p.id) && !known.has(shortCode(p.permalink)) && !hidden.has(p.id));

  // Only posts newer than the oldest kept entry can make it into the list, so the
  // rest are not downloaded or read.
  const oldestKept = events.length >= siteConfig.eventCount ? [...events].sort(compareEvents).at(-1)?.date : undefined;

  mkdirSync(IMAGES_DIR, { recursive: true });
  let added = 0;
  for (const post of posts.slice(0, siteConfig.eventCount)) {
    // One bad post is skipped with a warning so the others still get added.
    // It is tried again on the next run.
    try {
      if (oldestKept && localDate(post.timestamp) < oldestKept) continue;
      const { data, ext } = await downloadImage(post);
      const image = `${IMAGES_REPO_DIR}/${post.id}.${ext}`;
      const entry = eventFromPost(post, image, await readImageText(data));
      writeFileSync(join(root, ...image.split('/')), data);
      events.push(entry);
      added++;
      console.log(`Added "${entry.title}" (${entry.date}) from ${entry.url}`);
    } catch (err) {
      if (err instanceof OcrSetupError) throw err;
      warn(`Skipped ${post.permalink}: ${(err as Error).message}`);
    }
  }

  saveEvents(events);
  if (!added) console.log('No new Instagram posts.');
}

const EXTENSIONS: Record<string, string> = { jpg: 'jpg', jpeg: 'jpg', png: 'png', webp: 'webp' };

/**
 * Adds an older post that is no longer in the Behold feed, from a copy of its
 * image. Without the post link, the card shows without a link to the post.
 */
async function addByHand(imagePath: string, date: string, postUrl: string | undefined) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`"${date}" should be the day it was posted, as YYYY-MM-DD.`);
  const code = shortCode(postUrl);
  if (postUrl && !code) throw new Error(`"${postUrl}" is not an Instagram post link. Copy it from the post's share menu, like https://www.instagram.com/p/DeaGRblTTb_/`);
  const ext = EXTENSIONS[imagePath.split('.').pop()?.toLowerCase() ?? ''];
  if (!ext) throw new Error('The image must be a .jpg, .png, or .webp file.');

  const id = code ?? `flyer-${date}`;
  const events = readEvents();
  if (events.some((e) => e.id === id || (code && shortCode(e.url) === code))) {
    throw new Error(code ? 'That post is already in content/events.json.' : `content/events.json already has a flyer for ${date} without a link. Give the post link to tell them apart.`);
  }

  const data = readFileSync(imagePath);
  const text = await readImageText(data);
  const image = `${IMAGES_REPO_DIR}/${id}.${ext}`;
  const entry: EventEntry = { id, title: text.title || titleFromDetails(text.details) || 'Club event', date, image };
  if (code) entry.url = `https://www.instagram.com/p/${code}/`;
  if (text.when) entry.when = text.when;
  if (text.details) entry.details = text.details;

  mkdirSync(IMAGES_DIR, { recursive: true });
  writeFileSync(join(root, ...image.split('/')), data);
  const kept = saveEvents([...events, entry]);
  if (!kept.includes(entry)) {
    throw new Error(`Not added: the list already has ${siteConfig.eventCount} newer posts. Raise eventCount in src/site.config.ts to keep more.`);
  }
  console.log(`Added "${entry.title}" (${entry.date}). Check the title and when line in content/events.json.`);
}

/** Prints a warning. In GitHub Actions it also shows on the run's summary page. */
function warn(message: string) {
  console.warn(process.env.GITHUB_ACTIONS ? `::warning::${message}` : message);
}

async function main() {
  const args = process.argv.slice(2);
  if (args[0] === '--read') {
    if (!args[1]) throw new Error('Give an image path: npm run sync:events -- --read poster.png');
    const text = await readImageText(readFileSync(args[1]));
    console.log(JSON.stringify(text, null, 2));
    return;
  }

  if (args[0] === '--add') {
    const [, imagePath, date, postUrl] = args;
    if (!imagePath || !date) throw new Error('Usage: npm run sync:events -- --add <image> <YYYY-MM-DD> [post link]');
    await addByHand(imagePath, date, postUrl);
    return;
  }

  const feedUrl = process.env.BEHOLD_FEED_URL?.trim();
  if (!feedUrl) throw new Error('Set BEHOLD_FEED_URL to the club\'s Behold JSON feed URL. See "Instagram events" in README.md.');
  if (!FEED_URL_PATTERN.test(feedUrl)) throw new Error('BEHOLD_FEED_URL should look like https://feeds.behold.so/<id>.');
  await sync(feedUrl);
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
