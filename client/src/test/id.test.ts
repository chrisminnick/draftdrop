import { describe, it, expect } from 'vitest';
import { id } from '../utils/id';

describe('ID Generation', () => {
  it('should generate unique IDs', () => {
    const id1 = id();
    const id2 = id();
    const id3 = id();

    expect(id1).not.toBe(id2);
    expect(id2).not.toBe(id3);
    expect(id1).not.toBe(id3);
  });

  it('should generate IDs of consistent format', () => {
    const testId = id();

    // Should be a non-empty string
    expect(typeof testId).toBe('string');
    expect(testId.length).toBeGreaterThan(0);
  });

  it('should generate many unique IDs', () => {
    const ids = new Set();
    const count = 1000;

    for (let i = 0; i < count; i++) {
      ids.add(id());
    }

    // All IDs should be unique
    expect(ids.size).toBe(count);
  });
});
