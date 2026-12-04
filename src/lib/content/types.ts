import type {
  CHALLENGE_CATEGORIES,
  DIFFICULTIES,
  PLATFORM_CATEGORIES,
  PLATFORM_COSTS,
  PLATFORM_FOCUS,
  PLATFORMS,
  TOOL_CATEGORIES,
} from '../../content.config.ts';

export type ChallengeCategory = (typeof CHALLENGE_CATEGORIES)[number];
export type Difficulty = (typeof DIFFICULTIES)[number];
export type ToolCategory = (typeof TOOL_CATEGORIES)[number];
/** An operating system a tool runs on. */
export type Platform = (typeof PLATFORMS)[number];
export type PlatformCategory = (typeof PLATFORM_CATEGORIES)[number];
export type PlatformFocus = (typeof PLATFORM_FOCUS)[number];
export type PlatformCost = (typeof PLATFORM_COSTS)[number];

/** Frontmatter at the top of content/challenges/<slug>/writeup.md */
export interface ChallengeFrontmatter {
  title: string;
  category: ChallengeCategory;
  difficulty: Difficulty;
  /** YYYY-MM-DD */
  date: string;
  author: string;
  summary: string;
  ctf?: string;
  points?: number;
  tags: string[];
  challengeUrl?: string;
}

/** Frontmatter at the top of content/tools/<slug>/index.md */
export interface ToolFrontmatter {
  name: string;
  category: ToolCategory;
  summary: string;
  platforms: Platform[];
  officialUrl?: string;
  /** One or two plain sentences shown in a callout above the guide. */
  caution?: string;
  tags: string[];
}

/** One entry in content/platforms.json: a practice or learning site. */
export interface PlatformEntry {
  name: string;
  url: string;
  /** One sentence shown on the card. */
  summary: string;
  category: PlatformCategory;
  focus: PlatformFocus[];
  cost?: PlatformCost;
  tags: string[];
}

/** One entry in content/links.json. */
export interface LinkEntry {
  name: string;
  url: string;
  description: string;
}

/**
 * One entry in content/events.json: a club Instagram post. scripts/sync-instagram.ts
 * adds these, and any field can be fixed by hand afterward.
 */
export interface EventEntry {
  /** The Instagram media id, the post's short code, or flyer-<date> for a flyer added without a link. The sync script uses it to skip posts it already added. */
  id: string;
  title: string;
  /** The day the post went up, YYYY-MM-DD. */
  date: string;
  /** The post on Instagram. Missing for a flyer added by hand without its post link. */
  url?: string;
  /** Repo-relative path, for example content/events/images/123.jpg */
  image: string;
  /** Date, time, and place read from the image, for example "Wednesday, 10-14-26 · 6:00PM, Hayes Hall 118". */
  when?: string;
  /** The rest of the text read from the image, one paragraph per line. */
  details?: string;
  caption?: string;
}

export interface ChallengeFile {
  /** Path relative to the challenge's files/ folder, using forward slashes. */
  path: string;
  size: number;
}

export interface Challenge extends ChallengeFrontmatter {
  slug: string;
  /** Repo-relative path, for example content/challenges/foo/writeup.md */
  sourcePath: string;
  body: string;
  files: ChallengeFile[];
}

export interface Tool extends ToolFrontmatter {
  slug: string;
  sourcePath: string;
  body: string;
}

/** A challenge without its markdown body, as the list pages load it. */
export type ChallengeSummary = Omit<Challenge, 'body'>;

/** A tool without its markdown body, as the list pages load it. */
export type ToolSummary = Omit<Tool, 'body'>;

export interface ContentIssue {
  /** Repo-relative path of the file with the problem. */
  file: string;
  /** Frontmatter field, heading, or other location. Empty when it applies to the whole file. */
  field: string;
  message: string;
  line?: number;
}

/** What each content module (a markdown file imported with ?content) exports. */
export interface LoadedEntry<T> {
  item: T | null;
  issues: ContentIssue[];
}

export class ContentError extends Error {
  readonly issues: ContentIssue[];

  constructor(issues: ContentIssue[]) {
    super(formatIssues(issues));
    this.name = 'ContentError';
    this.issues = issues;
  }
}

export function formatIssue(issue: ContentIssue): string {
  const where = issue.line ? `${issue.file}:${issue.line}` : issue.file;
  const field = issue.field ? ` [${issue.field}]` : '';
  return `${where}${field}: ${issue.message}`;
}

export function formatIssues(issues: ContentIssue[]): string {
  const plural = issues.length === 1 ? 'problem' : 'problems';
  return `Found ${issues.length} content ${plural}:\n` + issues.map((i) => `  ${formatIssue(i)}`).join('\n');
}
