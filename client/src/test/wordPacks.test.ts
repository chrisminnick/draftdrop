import { describe, it, expect } from 'vitest';
import { COMMON_WORDS, defaultWordPack } from '../games/wordPacks';

describe('Word Packs', () => {
  describe('COMMON_WORDS', () => {
    it('should contain exactly 100 words', () => {
      expect(COMMON_WORDS).toHaveLength(100);
    });

    it('should contain expected high-frequency words', () => {
      expect(COMMON_WORDS).toContain('the');
      expect(COMMON_WORDS).toContain('be');
      expect(COMMON_WORDS).toContain('to');
      expect(COMMON_WORDS).toContain('of');
      expect(COMMON_WORDS).toContain('and');
    });

    it('should not contain duplicates', () => {
      const uniqueWords = new Set(COMMON_WORDS);
      expect(uniqueWords.size).toBe(COMMON_WORDS.length);
    });

    it('should only contain lowercase words', () => {
      const allLowercase = COMMON_WORDS.every(
        (word) => word === word.toLowerCase() || word === 'I'
      );
      expect(allLowercase).toBe(true);
    });
  });

  describe('defaultWordPack', () => {
    it('should have all required word categories', () => {
      expect(defaultWordPack).toHaveProperty('nouns');
      expect(defaultWordPack).toHaveProperty('verbs');
      expect(defaultWordPack).toHaveProperty('adjectives');
      expect(defaultWordPack).toHaveProperty('adverbs');
      expect(defaultWordPack).toHaveProperty('prepositions');
      expect(defaultWordPack).toHaveProperty('pronouns');
      expect(defaultWordPack).toHaveProperty('conjunctions');
      expect(defaultWordPack).toHaveProperty('interjections');
      expect(defaultWordPack).toHaveProperty('symbols');
    });

    it('should have non-empty arrays for each category', () => {
      expect(defaultWordPack.nouns.length).toBeGreaterThan(0);
      expect(defaultWordPack.verbs.length).toBeGreaterThan(0);
      expect(defaultWordPack.adjectives.length).toBeGreaterThan(0);
      expect(defaultWordPack.adverbs.length).toBeGreaterThan(0);
      expect(defaultWordPack.prepositions.length).toBeGreaterThan(0);
      expect(defaultWordPack.pronouns.length).toBeGreaterThan(0);
      expect(defaultWordPack.conjunctions.length).toBeGreaterThan(0);
      expect(defaultWordPack.interjections.length).toBeGreaterThan(0);
      expect(defaultWordPack.symbols.length).toBeGreaterThan(0);
    });

    it('should not have duplicate nouns', () => {
      const uniqueNouns = new Set(defaultWordPack.nouns);
      expect(uniqueNouns.size).toBe(defaultWordPack.nouns.length);
    });

    it('should not have duplicate verbs', () => {
      const uniqueVerbs = new Set(defaultWordPack.verbs);
      expect(uniqueVerbs.size).toBe(defaultWordPack.verbs.length);
    });

    it('should contain expected creative writing words', () => {
      expect(defaultWordPack.nouns).toContain('shadow');
      expect(defaultWordPack.nouns).toContain('darkness');
      expect(defaultWordPack.verbs).toContain('walk');
      expect(defaultWordPack.adjectives).toContain('dark');
    });

    it('should have interjections with correct format', () => {
      expect(defaultWordPack.interjections.length).toBeGreaterThan(0);
      defaultWordPack.interjections.forEach((interjection) => {
        expect(interjection).toMatch(/^[a-z]+$/i);
      });
    });

    it('should have symbols with correct format', () => {
      expect(defaultWordPack.symbols.length).toBeGreaterThan(0);
      defaultWordPack.symbols.forEach((symbol) => {
        expect(symbol.length).toBe(1);
      });
    });
  });
});
