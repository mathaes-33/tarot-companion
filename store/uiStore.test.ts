import { test, beforeEach } from 'node:test';
import assert from 'node:assert';
import { useUiStore } from './uiStore.ts';

beforeEach(() => {
  // Reset the store before each test to ensure tests are isolated
  useUiStore.setState({ activeView: 'home', toastMessage: null });
});

test('useUiStore: initial state should have activeView as home and toastMessage as null', () => {
  const state = useUiStore.getState();
  assert.strictEqual(state.activeView, 'home');
  assert.strictEqual(state.toastMessage, null);
});

test('useUiStore: setActiveView should update the active view', () => {
  useUiStore.getState().setActiveView('journal');
  assert.strictEqual(useUiStore.getState().activeView, 'journal');

  useUiStore.getState().setActiveView('settings');
  assert.strictEqual(useUiStore.getState().activeView, 'settings');

  useUiStore.getState().setActiveView('calendar');
  assert.strictEqual(useUiStore.getState().activeView, 'calendar');
});

test('useUiStore: showToast should set the toast message', () => {
  useUiStore.getState().showToast('Testing toast message');
  assert.strictEqual(useUiStore.getState().toastMessage, 'Testing toast message');
});

test('useUiStore: hideToast should clear the toast message', () => {
  useUiStore.getState().showToast('Temporary message');
  assert.strictEqual(useUiStore.getState().toastMessage, 'Temporary message');

  useUiStore.getState().hideToast();
  assert.strictEqual(useUiStore.getState().toastMessage, null);
});
