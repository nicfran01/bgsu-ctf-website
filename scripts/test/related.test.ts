import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import type { ChallengeSummary, EventEntry, ToolSummary } from '../../src/lib/content/types.ts';
import { relatedToEvent } from '../../src/lib/related.ts';

const event = (title: string, details = ''): EventEntry => ({ id: title, title, date: '2026-11-04', image: 'content/events/images/x.jpg', details });

const challenge = (slug: string, category: string, difficulty: string, tags: string[] = []) =>
  ({ slug, title: slug, category, difficulty, tags, date: '2026-01-01', author: 'x', summary: 'x', hasFiles: false }) as unknown as ChallengeSummary;
const tool = (slug: string, name: string, category: string, tags: string[] = []) =>
  ({ slug, name, category, tags, summary: 'x', platforms: [] }) as unknown as ToolSummary;

const challenges = [
  challenge('geoguessing', 'osint', 'hard'),
  challenge('exif', 'osint', 'easy', ['exif']),
  challenge('birthday', 'forensics', 'easy', ['steganography']),
  challenge('dining-hall-drop', 'network', 'easy', ['pcap', 'wireshark']),
];
const tools = [
  tool('nmap', 'Nmap', 'network'),
  tool('wireshark', 'Wireshark', 'network', ['pcap']),
  tool('sherlock', 'Sherlock', 'recon', ['osint']),
  tool('steghide', 'Steghide', 'forensics', ['steganography']),
  tool('file', 'file', 'general'),
];

describe('suggestions for an event', () => {
  test('a topic in the title brings in its challenges, easiest first', () => {
    const r = relatedToEvent(event('OSINT'), challenges, tools);
    assert.deepEqual(r.challenges.map((c) => c.slug), ['exif', 'geoguessing']);
    assert.deepEqual(r.tools.map((t) => t.slug), ['sherlock']);
  });

  test('a topic in the flyer text counts too', () => {
    const r = relatedToEvent(event('STEGANOGRAPHY', 'HIDE SECRETS IN PLAIN SIGHT'), challenges, tools);
    assert.deepEqual(r.challenges.map((c) => c.slug), ['birthday']);
    assert.deepEqual(r.tools.map((t) => t.slug), ['steghide']);
  });

  test('a tool the flyer names comes first', () => {
    const r = relatedToEvent(event('NETWORK SECURITY', 'LEARN WIRESHARK AND NMAP'), challenges, tools);
    assert.deepEqual(r.tools.map((t) => t.slug).slice(0, 2).sort(), ['nmap', 'wireshark']);
    assert.equal(r.tools[0]?.slug, 'wireshark');
  });

  test('everyday tool names such as "file" are not matched', () => {
    const r = relatedToEvent(event('HARD DRIVE AUTOPSY', 'RECOVER DELETED FILES FROM A FILE SYSTEM'), challenges, tools);
    assert.ok(!r.tools.some((t) => t.slug === 'file'));
  });

  test('a social event gets no suggestions', () => {
    const r = relatedToEvent(event('CYBERSECURITY TRIVIA NIGHT', 'NO EXPERIENCE REQUIRED. JUST COME READY TO COMPETE.'), challenges, tools);
    assert.deepEqual(r, { challenges: [], tools: [] });
  });

  test('words match at the start of a word only', () => {
    // "websocket" would match "web", but "cobweb" must not.
    const r = relatedToEvent(event('COBWEB CRAFT NIGHT'), [challenge('trick-or-source', 'web', 'easy')], []);
    assert.deepEqual(r.challenges, []);
  });
});
