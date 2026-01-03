import { describe, it, expect } from 'vitest';
import nlp from 'compromise';

// Copy the functions from FallingWords to test them
function simpleStem(word: string): string {
  const lower = word.toLowerCase();

  // Handle double consonants before -ing, -ed (running -> run, stopped -> stop)
  if (lower.length >= 6 && /([bcdfghjklmnpqrstvwxyz])\1(ing|ed)$/.test(lower)) {
    return lower.replace(/([bcdfghjklmnpqrstvwxyz])\1(ing|ed)$/, '$1');
  }

  // Handle -ies -> -y (must check before other patterns)
  if (lower.length >= 5 && /ies$/.test(lower)) {
    const stem = lower.replace(/ies$/, 'y');
    if (stem.length >= 3) {
      return stem;
    }
  }

  const patterns = [
    { regex: /ing$/, minLen: 6 },
    { regex: /ed$/, minLen: 5 },
    { regex: /es$/, minLen: 5 },
    { regex: /s$/, minLen: 4 },
    { regex: /ly$/, minLen: 5 },
    { regex: /er$/, minLen: 5 },
    { regex: /est$/, minLen: 6 },
  ];

  for (const { regex, minLen } of patterns) {
    if (regex.test(lower) && lower.length >= minLen) {
      const stem = lower.replace(regex, '');
      if (stem.length >= 3) {
        return stem;
      }
    }
  }

  return lower;
}

function wordsMatch(word1: string, word2: string): boolean {
  const w1 = word1.toLowerCase();
  const w2 = word2.toLowerCase();

  if (w1 === w2) return true;

  const w1Doc = nlp(w1);
  const w2Doc = nlp(w2);

  const w1Stem =
    w1Doc.verbs().toInfinitive().text() || w1Doc.nouns().toSingular().text();
  const w2Stem =
    w2Doc.verbs().toInfinitive().text() || w2Doc.nouns().toSingular().text();

  if (w1Stem && w2Stem && w1Stem === w2Stem) return true;
  if (w1Stem && w1Stem === w2) return true;
  if (w2Stem && w2Stem === w1) return true;

  const w1Simple = simpleStem(w1);
  const w2Simple = simpleStem(w2);

  if (w1Simple === w2Simple) return true;
  if (w1Simple === w2 || w2Simple === w1) return true;

  if (w1Simple.startsWith(w2Simple) && w2Simple.length >= 3) return true;
  if (w2Simple.startsWith(w1Simple) && w1Simple.length >= 3) return true;

  return false;
}

describe('Word Matching Logic', () => {
  describe('simpleStem', () => {
    it('should remove -ing suffix', () => {
      expect(simpleStem('running')).toBe('run');
      expect(simpleStem('walking')).toBe('walk');
      expect(simpleStem('burning')).toBe('burn');
      expect(simpleStem('conjuring')).toBe('conjur');
    });

    it('should remove -ed suffix', () => {
      expect(simpleStem('walked')).toBe('walk');
      expect(simpleStem('burned')).toBe('burn');
      expect(simpleStem('jumped')).toBe('jump');
    });

    it('should remove -s suffix', () => {
      expect(simpleStem('runs')).toBe('run');
      expect(simpleStem('dogs')).toBe('dog');
      expect(simpleStem('cats')).toBe('cat');
    });

    it('should handle -es suffix', () => {
      expect(simpleStem('boxes')).toBe('box');
      expect(simpleStem('wishes')).toBe('wish');
    });

    it('should handle -ies to -y', () => {
      expect(simpleStem('cries')).toBe('cry');
      expect(simpleStem('flies')).toBe('fly');
      expect(simpleStem('tries')).toBe('try');
    });

    it('should handle -ly suffix', () => {
      expect(simpleStem('quickly')).toBe('quick');
      expect(simpleStem('slowly')).toBe('slow');
    });

    it('should handle comparative forms', () => {
      expect(simpleStem('faster')).toBe('fast');
      expect(simpleStem('fastest')).toBe('fast');
    });

    it('should not stem words that are too short', () => {
      expect(simpleStem('is')).toBe('is');
      expect(simpleStem('it')).toBe('it');
      expect(simpleStem('run')).toBe('run');
    });

    it('should preserve words without common suffixes', () => {
      expect(simpleStem('house')).toBe('house');
      expect(simpleStem('magic')).toBe('magic');
    });
  });

  describe('wordsMatch', () => {
    it('should match exact words', () => {
      expect(wordsMatch('run', 'run')).toBe(true);
      expect(wordsMatch('walk', 'walk')).toBe(true);
      expect(wordsMatch('house', 'house')).toBe(true);
    });

    it('should match case-insensitively', () => {
      expect(wordsMatch('Run', 'run')).toBe(true);
      expect(wordsMatch('WALK', 'walk')).toBe(true);
      expect(wordsMatch('House', 'HOUSE')).toBe(true);
    });

    it('should match verb forms with -ing', () => {
      expect(wordsMatch('run', 'running')).toBe(true);
      expect(wordsMatch('walk', 'walking')).toBe(true);
      expect(wordsMatch('burn', 'burning')).toBe(true);
      expect(wordsMatch('decay', 'decaying')).toBe(true);
      expect(wordsMatch('conjure', 'conjuring')).toBe(true);
    });

    it('should match verb forms with -ed', () => {
      expect(wordsMatch('walk', 'walked')).toBe(true);
      expect(wordsMatch('jump', 'jumped')).toBe(true);
      expect(wordsMatch('burn', 'burned')).toBe(true);
    });

    it('should match plural forms', () => {
      expect(wordsMatch('dog', 'dogs')).toBe(true);
      expect(wordsMatch('cat', 'cats')).toBe(true);
      expect(wordsMatch('box', 'boxes')).toBe(true);
    });

    it('should match possessive forms', () => {
      expect(wordsMatch('their', 'theirs')).toBe(true);
    });

    it('should match -ies plurals', () => {
      expect(wordsMatch('cry', 'cries')).toBe(true);
      expect(wordsMatch('fly', 'flies')).toBe(true);
    });

    it('should match adverb forms', () => {
      expect(wordsMatch('quick', 'quickly')).toBe(true);
      expect(wordsMatch('slow', 'slowly')).toBe(true);
    });

    it('should match comparative forms', () => {
      expect(wordsMatch('fast', 'faster')).toBe(true);
      expect(wordsMatch('fast', 'fastest')).toBe(true);
    });

    it('should work bidirectionally', () => {
      expect(wordsMatch('running', 'run')).toBe(true);
      expect(wordsMatch('walked', 'walk')).toBe(true);
      expect(wordsMatch('dogs', 'dog')).toBe(true);
      expect(wordsMatch('theirs', 'their')).toBe(true);
    });

    it('should not match unrelated words', () => {
      expect(wordsMatch('run', 'walk')).toBe(false);
      expect(wordsMatch('cat', 'dog')).toBe(false);
      expect(wordsMatch('house', 'home')).toBe(false);
    });

    it('should handle irregular verbs via compromise', () => {
      // compromise should handle these
      expect(wordsMatch('go', 'went')).toBe(true);
      expect(wordsMatch('go', 'gone')).toBe(true);
    });
  });
});
