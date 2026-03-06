import { test, describe } from 'node:test';
import assert from 'node:assert';
import { generateCardImage } from './geminiService.ts';

describe('generateCardImage', () => {
  test('should throw an error with a specific message', async () => {
    // Mock console.error to avoid polluting test output
    const originalConsoleError = console.error;
    let consoleErrorCalled = false;
    console.error = () => {
      consoleErrorCalled = true;
    };

    try {
      await generateCardImage('The Fool');
      assert.fail('Expected error was not thrown');
    } catch (error: any) {
      assert.strictEqual(error.message, 'Image generation is not available.');
    } finally {
      // Restore console.error
      console.error = originalConsoleError;
    }

    assert.strictEqual(consoleErrorCalled, true, 'Expected console.error to be called');
  });
});
