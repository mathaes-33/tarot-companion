import { test } from 'node:test';
import assert from 'node:assert';
import { getWheelHoliday, getLunarPhase } from './almanac.ts';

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


test('getLunarPhase correctly identifies moon phases', () => {
  const tests = [
    { date: new Date('2024-01-11T11:57:00.000Z'), expected: 'New Moon', label: 'Jan 11 (New Moon)' },
    { date: new Date('2024-01-15T00:00:00.000Z'), expected: 'Waxing Crescent', label: 'Jan 15' },
    { date: new Date('2024-01-18T00:00:00.000Z'), expected: 'First Quarter', label: 'Jan 18' },
    { date: new Date('2024-01-22T00:00:00.000Z'), expected: 'Waxing Gibbous', label: 'Jan 22' },
    { date: new Date('2024-01-25T17:54:00.000Z'), expected: 'Full Moon', label: 'Jan 25 (Full Moon)' },
    { date: new Date('2024-01-29T00:00:00.000Z'), expected: 'Waning Gibbous', label: 'Jan 29' },
    { date: new Date('2024-02-02T23:18:00.000Z'), expected: 'Last Quarter', label: 'Feb 2' },
    { date: new Date('2024-02-06T00:00:00.000Z'), expected: 'Waning Crescent', label: 'Feb 6' },
    { date: new Date('2024-02-09T22:59:00.000Z'), expected: 'New Moon', label: 'Feb 9 (New Moon)' },
  ];

  for (const t of tests) {
    assert.strictEqual(getLunarPhase(t.date), t.expected, `Should return ${t.expected} for ${t.label}`);
  }
});

test('getLunarPhase handles past and future dates correctly', () => {
  const tests = [
    { date: new Date('1970-01-01T00:00:00.000Z'), expected: 'Last Quarter', label: '1970-01-01' },
    { date: new Date('2100-01-01T00:00:00.000Z'), expected: 'Waning Gibbous', label: '2100-01-01' },
  ];

  for (const t of tests) {
    assert.strictEqual(getLunarPhase(t.date), t.expected, `Should return ${t.expected} for ${t.label}`);
  }
});

test('getLunarPhase uses current date by default', () => {
  const result = getLunarPhase();
  assert.ok(typeof result === 'string');
});
