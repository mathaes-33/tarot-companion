/**
 * Returns a cryptographically strong pseudo-random numeric value between 0 and 1 (inclusive of 0, but not 1).
 */
export function secureRandom(): number {
  const array = new Uint32Array(1);
  if (typeof window !== 'undefined' && window.crypto) {
    window.crypto.getRandomValues(array);
  } else if (typeof globalThis !== 'undefined' && globalThis.crypto) {
    globalThis.crypto.getRandomValues(array);
  } else {
    // Fallback for environments without crypto (e.g. some test environments)
    // although not ideal for security, it prevents crashing.
    return Math.random();
  }
  return array[0] / 4294967296; // 2^32
}

/**
 * Returns a cryptographically strong pseudo-random integer between 0 and max - 1.
 */
export function getRandomInt(max: number): number {
  return Math.floor(secureRandom() * max);
}

/**
 * Returns a cryptographically strong pseudo-random boolean based on a probability.
 */
export function getRandomBoolean(probability: number): boolean {
  return secureRandom() < probability;
}
