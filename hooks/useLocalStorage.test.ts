import { test, beforeEach } from 'node:test';
import assert from 'node:assert';
import { getValue } from './useLocalStorage.ts';

// Mock localStorage globally
const store = new Map<string, string>();
globalThis.localStorage = {
  getItem: (key: string) => store.has(key) ? store.get(key)! : null,
  setItem: (key: string, value: string) => store.set(key, value),
  removeItem: (key: string) => store.delete(key),
  clear: () => store.clear(),
  length: 0,
  key: (index: number) => null,
};

beforeEach(() => {
  store.clear();
});

test('getValue returns initialValue when localStorage is empty', () => {
  const result = getValue('test-key', 'initial');
  assert.strictEqual(result, 'initial');
});

test('getValue returns result of initialValue function when localStorage is empty', () => {
  const result = getValue('test-key', () => 'initial-from-fn');
  assert.strictEqual(result, 'initial-from-fn');
});

test('getValue returns parsed JSON when localStorage has valid data', () => {
  store.set('test-key', JSON.stringify({ a: 1 }));
  const result = getValue('test-key', { a: 2 });
  assert.deepStrictEqual(result, { a: 1 });
});

test('getValue returns initialValue when localStorage has invalid JSON (fallback mechanism)', () => {
  store.set('test-key', 'invalid-json');
  const result = getValue('test-key', 'fallback');
  assert.strictEqual(result, 'fallback');
});

test('getValue returns result of initialValue function when localStorage has invalid JSON (fallback mechanism)', () => {
  store.set('test-key', 'invalid-json');
  const result = getValue('test-key', () => 'fallback-from-fn');
  assert.strictEqual(result, 'fallback-from-fn');
});
