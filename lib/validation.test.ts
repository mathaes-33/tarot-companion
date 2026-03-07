import { test } from 'node:test';
import assert from 'node:assert';
import { isValidJournalEntry } from './validation.ts';

const validEntry = {
  id: "123",
  dateISO: "2024-03-07",
  question: "What is my path?",
  drawnCards: [
    {
      card: {
        id: "c1",
        name: "The Fool",
        arcana: "Major",
        suit: "None"
      },
      reversed: false,
      position: "Present"
    }
  ],
  impression: "A new beginning.",
  interpretation: {
    outer: "Start of journey.",
    inner: "Trust yourself.",
    whispers: ["Leap of faith."]
  },
  almanac: {
    lunarPhase: "Full Moon",
    season: "Spring",
    holiday: null
  },
  createdAt: "2024-03-07T12:00:00Z"
};

test('isValidJournalEntry - valid entry', () => {
  assert.strictEqual(isValidJournalEntry(validEntry), true);
});

test('isValidJournalEntry - missing required field', () => {
  const invalidEntry = { ...validEntry };
  delete (invalidEntry as any).id;
  assert.strictEqual(isValidJournalEntry(invalidEntry), false);
});

test('isValidJournalEntry - invalid nested field type', () => {
  const invalidEntry = JSON.parse(JSON.stringify(validEntry));
  invalidEntry.drawnCards[0].card.arcana = "NotAnArcana";
  assert.strictEqual(isValidJournalEntry(invalidEntry), false);
});

test('isValidJournalEntry - array type mismatch', () => {
  const invalidEntry = JSON.parse(JSON.stringify(validEntry));
  invalidEntry.drawnCards = "not an array";
  assert.strictEqual(isValidJournalEntry(invalidEntry), false);
});

test('isValidJournalEntry - whispers array mismatch', () => {
  const invalidEntry = JSON.parse(JSON.stringify(validEntry));
  invalidEntry.interpretation.whispers = [123, 456]; // Should be array of strings
  assert.strictEqual(isValidJournalEntry(invalidEntry), false);
});

test('isValidJournalEntry - non-object', () => {
  assert.strictEqual(isValidJournalEntry(null), false);
  assert.strictEqual(isValidJournalEntry("string"), false);
  assert.strictEqual(isValidJournalEntry(123), false);
  assert.strictEqual(isValidJournalEntry([]), false);
});
