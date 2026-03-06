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

test('getLunarPhase identifies all 8 lunar phases correctly', () => {
  const knownNewMoon = new Date('2024-01-11T11:57:00Z').getTime();
  const dayMs = 86400000;

  const tests = [
    { offsetDays: 0, expected: 'New Moon' },
    { offsetDays: 3, expected: 'Waxing Crescent' },
    { offsetDays: 7, expected: 'First Quarter' },
    { offsetDays: 11, expected: 'Waxing Gibbous' },
    { offsetDays: 15, expected: 'Full Moon' },
    { offsetDays: 18, expected: 'Waning Gibbous' },
    { offsetDays: 22, expected: 'Last Quarter' },
    { offsetDays: 25, expected: 'Waning Crescent' },
    // Wrap around
    { offsetDays: 29.530588, expected: 'New Moon' }
  ];

  for (const t of tests) {
    const date = new Date(knownNewMoon + t.offsetDays * dayMs);
    assert.strictEqual(getLunarPhase(date), t.expected, `Should return ${t.expected} at offset ${t.offsetDays} days`);
  }
});

test('getLunarPhase handles dates before the known new moon', () => {
  const knownNewMoon = new Date('2024-01-11T11:57:00Z').getTime();
  const dayMs = 86400000;

  // -5 days from new moon -> roughly day 24.5 of previous cycle -> Waning Crescent
  const date = new Date(knownNewMoon - 5 * dayMs);
  assert.strictEqual(getLunarPhase(date), 'Waning Crescent', 'Should correctly calculate phase for past dates');
});

test('getLunarPhase uses current date by default', () => {
  const result = getLunarPhase();
  assert.ok(typeof result === 'string');
  const validPhases = [
    'New Moon', 'Waxing Crescent', 'First Quarter', 'Waxing Gibbous',
    'Full Moon', 'Waning Gibbous', 'Last Quarter', 'Waning Crescent'
  ];
  assert.ok(validPhases.includes(result), 'Default parameter should return a valid phase string');
});
