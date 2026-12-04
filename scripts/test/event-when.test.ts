import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { formatEventDate, parseEventWhen } from '../../src/lib/event-when.ts';

describe('splitting a when line', () => {
  test('the usual weekly flyer', () => {
    assert.deepEqual(parseEventWhen('Wednesday, 10-14-26 · 6:00PM, Hayes Hall 118', '2026-10-14'), {
      date: '2026-10-14',
      time: '6:00 PM',
      place: 'Hayes Hall 118',
    });
  });

  test('a month name with no year, and a time range', () => {
    assert.deepEqual(parseEventWhen('November 16th · 8:30-10 P.M. · Education 201', '2026-11-10'), {
      date: '2026-11-16',
      time: '8:30 to 10:00 PM',
      place: 'Education 201',
    });
  });

  test('a missing year that crosses New Year comes from the posting date', () => {
    assert.equal(parseEventWhen('Jan 8 · 7 pm', '2026-12-20').date, '2027-01-08');
  });

  test('times in other forms all come out the same way', () => {
    for (const [text, time] of <[string, string][]>[
      ['6pm', '6:00 PM'],
      ['6:30 p.m.', '6:30 PM'],
      ['11am-1pm', '11:00 AM to 1:00 PM'],
      ['7 to 9 PM', '7:00 to 9:00 PM'],
    ]) {
      assert.equal(parseEventWhen(`Thu 12/3/2026 ${text}`, '2026-12-01').time, time, text);
    }
  });

  test('the weekday comes from the date, not the text', () => {
    // The flyer says Tuesday, but 10-14-26 is a Wednesday.
    const w = parseEventWhen('Tuesday, 10-14-26 · 6:00PM', '2026-10-14');
    assert.equal(formatEventDate(w.date!), 'Wed, Oct 14, 2026');
    assert.equal(w.place, undefined);
  });

  test('a date that does not exist is left in the text', () => {
    assert.deepEqual(parseEventWhen('13-45-26', '2026-10-14'), { place: '13-45-26' });
  });
});
