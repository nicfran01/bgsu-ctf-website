// Picks challenges and tools on this site that fit a club event, for the event
// popup on the Home page. The topic words are in EVENT_TOPICS in content.config.ts.

import { DIFFICULTIES, EVENT_TOPICS } from '../content.config';
import type { ChallengeSummary, EventEntry, ToolSummary } from './content/types';

/** How many of each kind the popup lists. */
export const RELATED_LIMIT = 4;

export interface Related {
  challenges: ChallengeSummary[];
  tools: ToolSummary[];
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** True when the word appears at the start of a word in the text. */
function mentions(text: string, word: string): boolean {
  return new RegExp(`(?:^|[^\\p{L}\\p{N}])${escapeRegExp(word)}`, 'iu').test(text);
}

/** How well an item fits: its category counts twice, each matching tag once. */
function score(item: { category: string; tags: string[] }, values: Set<string>): number {
  return (values.has(item.category) ? 2 : 0) + item.tags.filter((t) => values.has(t)).length;
}

/**
 * A tool's name, without the part in parentheses, when it is distinct enough to
 * look for on a flyer. Short or everyday names such as "file" and "strings" are not.
 */
function searchableName(tool: ToolSummary): string | undefined {
  if (tool.category === 'general') return undefined;
  const name = tool.name.replace(/\(.*\)/, '').trim();
  return name.length >= 4 ? name : undefined;
}

export function relatedToEvent(event: EventEntry, challenges: ChallengeSummary[], tools: ToolSummary[]): Related {
  const text = [event.title, event.details ?? ''].join('\n');
  const values = new Set(EVENT_TOPICS.filter((t) => t.words.some((w) => mentions(text, w))).flatMap((t) => t.match));

  const rankedChallenges = challenges
    .map((c) => ({ item: c, score: score(c, values) }))
    .filter((r) => r.score > 0)
    // Best fit first, then easier challenges, since these are meeting suggestions.
    .sort((a, b) => b.score - a.score || DIFFICULTIES.indexOf(a.item.difficulty) - DIFFICULTIES.indexOf(b.item.difficulty))
    .map((r) => r.item);

  const rankedTools = tools
    .map((t) => {
      const name = searchableName(t);
      // A tool the flyer names, such as "Wireshark", goes to the top.
      const named = name !== undefined && mentions(text, name) ? 10 : 0;
      return { item: t, score: named + score(t, values) };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name))
    .map((r) => r.item);

  return { challenges: rankedChallenges.slice(0, RELATED_LIMIT), tools: rankedTools.slice(0, RELATED_LIMIT) };
}
