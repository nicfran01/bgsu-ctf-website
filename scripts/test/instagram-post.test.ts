import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'node:test';
import {
  isWhenLine,
  linesFromBoxes,
  localDate,
  postTextFromLines,
  titleFromCaption,
  titleFromDetails,
  type OcrBox,
} from '../lib/instagram-post.ts';

// What scripts/ocr/read_image.py (RapidOCR) printed for real club posts.
function readPost(name: string) {
  const file = join(import.meta.dirname, 'fixtures', 'ocr', `${name}.json`);
  const { boxes } = JSON.parse(readFileSync(file, 'utf8')) as { boxes: OcrBox[] };
  return postTextFromLines(linesFromBoxes(boxes));
}

describe('reading real club posts', () => {
  const expected: [string, string, string][] = [
    ['reverse-engineering', 'REVERSE ENGINEERING', 'Wednesday, 10-14-26 · 6:00PM, Hayes Hall 118'],
    ['network-security', 'NETWORK SECURITY', 'Wednesday, 10-21-26 · 6:00PM, Hayes Hall 118'],
    ['halloween', 'HALLOEWEEN PARTY', 'Wednesday, 10-28-26 · 6:00PM, Hayes Hall 118'],
    ['osint', 'OSINT', 'Wednesday, 11-4-26 · 6:00PM, Hayes Hall 118'],
    ['minecraft', 'SECURE MINECRAFT SERVERS', 'Wednesday, 12-2-26 · 6:00PM, Hayes Hall 118'],
    ['lan-party', 'BGLC X CTF LAN PARTY', 'November 16th · 8:30-10 P.M. · Education 201'],
  ];
  for (const [name, title, when] of expected) {
    test(name, () => {
      const r = readPost(name);
      assert.equal(r.title, title);
      assert.equal(r.when, when);
    });
  }

  test('the club header is left out of the details', () => {
    assert.doesNotMatch(readPost('network-security').details, /BGSU|CTF CLUB/);
  });

  test('lines of one paragraph are joined, and paragraphs are kept apart', () => {
    assert.equal(
      readPost('network-security').details,
      'READ THE TRAFFIC NOBODY EXPECTED YOU TO SEE!\nLEARN WIRESHARK AND NMAP, THEN DIG THROUGH REAL PACKET CAPTURES TO HUNT DOWN HIDDEN FLAGS.\nNO EXPERIENCE REQUIRED.',
    );
  });

  test('big logo text lower in the picture does not beat the title', () => {
    // "BINARYNINJA" is twice the height of the title, but further down.
    const r = readPost('reverse-engineering');
    assert.equal(r.title, 'REVERSE ENGINEERING');
    assert.match(r.details, /BINARYNINJA/);
  });
});

describe('joining boxes into lines', () => {
  const box = (text: string, top: number, bottom: number, left: number): OcrBox => ({ text, confidence: 99, top, bottom, left, right: left + 100 });

  test('boxes on the same row become one line, left to right', () => {
    const lines = linesFromBoxes([box('PARTY', 63, 620, 900), box('LAN', 88, 593, 100)]);
    assert.deepEqual(
      lines.map((l) => l.text),
      ['LAN PARTY'],
    );
  });

  test('a big gap or a change in letter size starts a new paragraph', () => {
    const lines = linesFromBoxes([
      box('TITLE', 0, 90, 0),
      box('first line', 100, 140, 0),
      box('second line', 145, 185, 0),
      box('far below', 400, 440, 0),
    ]);
    assert.deepEqual(
      lines.map((l) => l.paragraph),
      [0, 1, 1, 2],
    );
  });

  test('no boxes gives an empty result', () => {
    assert.deepEqual(postTextFromLines(linesFromBoxes([])), { title: '', when: '', details: '' });
  });
});

describe('when lines', () => {
  for (const text of ['Wednesday, 10-14-26', '6:00PM, Hayes Hall 118', 'November 16th', '8:30-10 P.M.', 'Thu 7 pm', '12/2', 'Dec 4']) {
    test(`"${text}" is a when line`, () => assert.ok(isWhenLine(text)));
  }
  for (const text of ['NO EXPERIENCE REQUIRED.', 'Left 4 Dead 2', 'Switch 2, and NES', 'TOP 3 PLACEMENTS', 'Mario Kart Super Mario 64 Co-0p']) {
    test(`"${text}" is not a when line`, () => assert.ok(!isWhenLine(text)));
  }
});

describe('fallback titles', () => {
  test('the caption is used without emoji', () => {
    assert.equal(titleFromCaption('Secure Hosting Meeting Tonight! 🕹️\nmore'), 'Secure Hosting Meeting Tonight!');
  });

  test('a one-word caption is not used', () => {
    assert.equal(titleFromCaption('TONIGHT!! 🕹️👾'), '');
  });

  test('the first short sentence of the details is the last resort', () => {
    assert.equal(titleFromDetails('Join us for a night of games, food, and fun! Bring your PC.'), 'Join us for a night of games, food, and fun!');
    assert.equal(titleFromDetails('A very long first sentence that goes on and on well past any reasonable title length here'), '');
  });

  test('dates are the day in Bowling Green', () => {
    // 02:30 UTC on Nov 28 is the evening of Nov 27 in Ohio.
    assert.equal(localDate('2026-11-28T02:30:00+0000'), '2026-11-27');
    assert.equal(localDate('2026-12-02T16:00:03+0000'), '2026-12-02');
  });
});
