import { test } from 'node:test';
import assert from 'node:assert';
import { getWheelHoliday, getSeason } from './almanac.ts';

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

test('getSeason identifies correct season for each month', () => {
  const tests = [
    { month: 0, expected: 'Winter', label: 'January' },
    { month: 1, expected: 'Winter', label: 'February' },
    { month: 2, expected: 'Spring', label: 'March' },
    { month: 3, expected: 'Spring', label: 'April' },
    { month: 4, expected: 'Spring', label: 'May' },
    { month: 5, expected: 'Summer', label: 'June' },
    { month: 6, expected: 'Summer', label: 'July' },
    { month: 7, expected: 'Summer', label: 'August' },
    { month: 8, expected: 'Autumn', label: 'September' },
    { month: 9, expected: 'Autumn', label: 'October' },
    { month: 10, expected: 'Autumn', label: 'November' },
    { month: 11, expected: 'Winter', label: 'December' },
  ];

  for (const t of tests) {
    const date = new Date(2024, t.month, 15); // Use mid-month to avoid any timezone edge cases
    assert.strictEqual(getSeason(date), t.expected, `Should return ${t.expected} for ${t.label}`);
  }
});

test('getSeason uses current date by default', () => {
  const result = getSeason();
  assert.ok(['Winter', 'Spring', 'Summer', 'Autumn'].includes(result));
});
