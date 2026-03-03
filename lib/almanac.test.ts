import { test } from 'node:test';
import assert from 'node:assert';
import { getWheelHoliday } from './almanac.ts';

test('getWheelHoliday identifies all eight Sabbats', () => {
  const tests = [
    { month: 1, day: 1, expected: 'Imbolc', label: 'Feb 1' },
    { month: 2, day: 20, expected: 'Ostara', label: 'Mar 20' },
    { month: 4, day: 1, expected: 'Beltane', label: 'May 1' },
    { month: 5, day: 21, expected: 'Litha', label: 'Jun 21' },
    { month: 7, day: 1, expected: 'Lughnasadh', label: 'Aug 1' },
    { month: 8, day: 22, expected: 'Mabon', label: 'Sep 22' },
    { month: 9, day: 31, expected: 'Samhain', label: 'Oct 31' },
    { month: 11, day: 21, expected: 'Yule', label: 'Dec 21' },
  ];

  for (const t of tests) {
    const date = new Date(2024, t.month, t.day);
    assert.strictEqual(getWheelHoliday(date), t.expected, `Should return ${t.expected} for ${t.label}`);
  }
});

test('getWheelHoliday returns null for non-holiday dates', () => {
  const nonHolidays = [
    { month: 0, day: 1, label: 'Jan 1' },
    { month: 5, day: 15, label: 'Jun 15' },
    { month: 11, day: 25, label: 'Dec 25' },
  ];

  for (const t of nonHolidays) {
    const date = new Date(2024, t.month, t.day);
    assert.strictEqual(getWheelHoliday(date), null, `Should return null for ${t.label}`);
  }
});

test('getWheelHoliday uses current date by default', () => {
  // We can't easily test the exact return value without mocking the system clock,
  // but we can at least verify it returns a string or null.
  const result = getWheelHoliday();
  assert.ok(result === null || typeof result === 'string');
});
