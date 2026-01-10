import React, { useState, useEffect, useRef } from 'react';
import { getAllWords, COMMON_WORDS } from './wordPacks';
import nlp from 'compromise';
import { useTheme } from '../contexts/ThemeContext';

// Simple stemming fallback for common suffixes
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

  // Remove common suffixes, ensuring the stem is at least 3 chars
  const patterns = [
    { regex: /ing$/, minLen: 6 }, // running -> run (need 6+ chars)
    { regex: /ed$/, minLen: 5 }, // walked -> walk (need 5+ chars)
    { regex: /es$/, minLen: 5 }, // boxes -> box (need 5+ chars)
    { regex: /s$/, minLen: 4 }, // runs -> run (need 4+ chars)
    { regex: /ly$/, minLen: 5 }, // quickly -> quick
    { regex: /er$/, minLen: 5 }, // faster -> fast
    { regex: /est$/, minLen: 6 }, // fastest -> fast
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

// Check if two words match (exact, stem, or related form)
function wordsMatch(word1: string, word2: string): boolean {
  const w1 = word1.toLowerCase();
  const w2 = word2.toLowerCase();

  // Exact match
  if (w1 === w2) return true;

  // Try compromise stemming
  const w1Doc = nlp(w1);
  const w2Doc = nlp(w2);

  const w1Stem =
    w1Doc.verbs().toInfinitive().text() || w1Doc.nouns().toSingular().text();
  const w2Stem =
    w2Doc.verbs().toInfinitive().text() || w2Doc.nouns().toSingular().text();

  if (w1Stem && w2Stem && w1Stem === w2Stem) return true;
  if (w1Stem && w1Stem === w2) return true;
  if (w2Stem && w2Stem === w1) return true;

  // Fallback to simple stemming
  const w1Simple = simpleStem(w1);
  const w2Simple = simpleStem(w2);

  if (w1Simple === w2Simple) return true;
  if (w1Simple === w2 || w2Simple === w1) return true;

  // Check if stems are close (for cases like "conjure" vs "conjur")
  if (w1Simple.startsWith(w2Simple) && w2Simple.length >= 3) return true;
  if (w2Simple.startsWith(w1Simple) && w1Simple.length >= 3) return true;

  return false;
}

type Word = {
  id: string;
  text: string;
  x: number;
  startTime: number;
  duration: number;
  type: 'regular' | 'special' | 'decorative'; // special = common words, character names, locations; decorative = theme-based non-words
};

export function FallingWords({
  onAddText,
  onGameEnd,
  customWords = [],
  specialWords = [],
  customWordPacks = [],
}: {
  onAddText: (text: string) => void;
  onGameEnd?: () => void;
  customWords?: string[];
  specialWords?: string[]; // common words, character names, locations
  customWordPacks?: Array<{
    words: {
      nouns?: string[];
      verbs?: string[];
      adjectives?: string[];
      adverbs?: string[];
    };
  }>;
}) {
  const { theme } = useTheme();
  const [words, setWords] = useState<Word[]>([]);
  const WORDS = getAllWords(customWords, customWordPacks);
  const SPECIAL_WORDS = [...COMMON_WORDS, ...specialWords];
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [spawnInterval, setSpawnInterval] = useState(1);
  const [captured, setCaptured] = useState<string[]>([]);
  const [currentInput, setCurrentInput] = useState('');
  const intervalRef = useRef<NodeJS.Timeout>();
  const capturedBoxRef = useRef<HTMLDivElement>(null);

  // Auto-scroll captured words to bottom when new words are added
  useEffect(() => {
    if (capturedBoxRef.current) {
      capturedBoxRef.current.scrollTop = capturedBoxRef.current.scrollHeight;
    }
  }, [captured]);

  // Remove decorative elements when theme changes
  useEffect(() => {
    setWords((prev) => prev.filter((w) => w.type !== 'decorative'));
  }, [theme]);

  // Check if a new word would overlap with existing words
  const wouldOverlap = (newX: number, existingWords: Word[]): boolean => {
    const wordWidth = 15; // Approximate % width of a word box
    return existingWords.some((w) => {
      const distance = Math.abs(newX - w.x);
      return distance < wordWidth;
    });
  };

  const spawnWord = (forceSpecial = false, existingWords = words): Word => {
    // 15% chance of decorative element if available
    if (
      !forceSpecial &&
      theme.decorativeElements &&
      theme.decorativeElements.length > 0 &&
      Math.random() < 0.5
    ) {
      // Find non-overlapping position
      let x = Math.random() * 100;
      let attempts = 0;
      while (wouldOverlap(x, existingWords) && attempts < 10) {
        x = Math.random() * 100;
        attempts++;
      }

      return {
        id: Math.random().toString(36).substr(2, 9),
        text: theme.decorativeElements[
          Math.floor(Math.random() * theme.decorativeElements.length)
        ],
        x,
        startTime: Date.now(),
        duration: 10000 / speed, // Slower fall for decorative elements
        type: 'decorative',
      };
    }

    // 20% chance of spawning special word, or forced
    const isSpecial =
      forceSpecial || (SPECIAL_WORDS.length > 0 && Math.random() < 0.2);
    const wordList = isSpecial ? SPECIAL_WORDS : WORDS;

    // Find non-overlapping position
    let x = Math.random() * 100;
    let attempts = 0;
    while (wouldOverlap(x, existingWords) && attempts < 10) {
      x = Math.random() * 100;
      attempts++;
    }

    return {
      id: Math.random().toString(36).substr(2, 9),
      text: wordList[Math.floor(Math.random() * wordList.length)],
      x,
      startTime: Date.now(),
      duration: 8000 / speed, // Base duration 8 seconds, adjusted by speed
      type: isSpecial ? 'special' : 'regular',
    };
  };

  useEffect(() => {
    if (!playing) {
      setWords([]);
      return;
    }

    // Spawn initial words with staggered start
    // Ensure at least 1 is a special word
    const initial: Word[] = [];
    for (let i = 0; i < 5; i++) {
      const word = spawnWord(i < 1 && SPECIAL_WORDS.length > 0, initial);
      word.startTime = Date.now() - i * 1000; // Stagger by 1 second each
      initial.push(word);
    }
    setWords(initial);

    // Cleanup old words and spawn new ones at variable rate
    intervalRef.current = setInterval(() => {
      setWords((prev) => {
        const now = Date.now();
        // Remove words that have finished falling
        let updated = prev.filter((w) => now - w.startTime < w.duration + 500);

        // Add new word (limit to 20 max to prevent overwhelming)
        if (updated.length < 20) {
          // Check if we need more special words
          const specialCount = updated.filter(
            (w) => w.type === 'special'
          ).length;
          const needsSpecial = SPECIAL_WORDS.length > 0 && specialCount < 1;
          updated = [...updated, spawnWord(needsSpecial)];
        }

        return updated;
      });
    }, spawnInterval * 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [playing, speed, spawnInterval, theme]);

  // Force re-render every frame for smooth animation
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!playing) return;

    let frameId: number;
    const animate = () => {
      setTick((t) => t + 1);
      frameId = requestAnimationFrame(animate);
    };
    frameId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frameId);
  }, [playing]);

  useEffect(() => {
    if (!playing) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPlaying(false);
        return;
      }

      // Enter commits words to manuscript and starts new paragraph
      if (e.key === 'Enter') {
        e.preventDefault();
        if (captured.length > 0) {
          const text = captured.join('');
          onAddText(text);
          setCaptured([]);
        }
        return;
      }

      if (e.key === 'Backspace') {
        e.preventDefault();
        setCurrentInput((prev) => prev.slice(0, -1));
        return;
      }

      // Space bar or punctuation completes the current word
      if (e.key === ' ' || (e.key.length === 1 && /[.,!?;:'"-]/.test(e.key))) {
        e.preventDefault();

        // If we have current input, try to match it to a falling word
        if (currentInput.length > 0) {
          // Find exact match or stem match (excluding decorative elements)
          const matchedWord = words.find(
            (w) => w.type !== 'decorative' && wordsMatch(w.text, currentInput)
          );

          if (matchedWord) {
            // Matched! Capture the user's typed version
            if (e.key === ' ') {
              setCaptured((prev) => [...prev, currentInput + ' ']);
            } else if (e.key === '"' || e.key === "'") {
              setCaptured((prev) => [...prev, currentInput + e.key]);
            } else {
              setCaptured((prev) => [...prev, currentInput + e.key + ' ']);
            }
            setWords((prev) => prev.filter((w) => w.id !== matchedWord.id));
            setCurrentInput('');
            return;
          }
        }

        // No match or no current input - just add the space/punctuation to last captured word
        if (e.key === ' ') {
          setCaptured((prev) => {
            if (prev.length === 0) return prev;
            const lastWord = prev[prev.length - 1] || '';
            const updated = [...prev];
            updated[updated.length - 1] = lastWord + ' ';
            return updated;
          });
          setCurrentInput('');
        } else {
          // Punctuation
          setCaptured((prev) => {
            if (prev.length === 0) return [e.key]; // Start with punctuation if no words yet
            const lastWord = prev[prev.length - 1] || '';
            const updated = [...prev];
            if (e.key === '"' || e.key === "'") {
              updated[updated.length - 1] = lastWord.trimEnd() + e.key;
            } else {
              updated[updated.length - 1] = lastWord.trimEnd() + e.key + ' ';
            }
            return updated;
          });
          setCurrentInput('');
        }
        return;
      }

      if (e.key.length === 1 && /[a-z]/i.test(e.key)) {
        e.preventDefault();
        const char = e.key;
        const newInput = currentInput + char;

        // Find words that match either by prefix or by stem (excluding decorative elements)
        const matchingWords = words.filter((w) => {
          if (w.type === 'decorative') return false;

          const wordLower = w.text.toLowerCase();

          // Direct prefix match
          if (wordLower.startsWith(newInput.toLowerCase())) {
            return true;
          }

          // Stem-based match
          return wordsMatch(w.text, newInput);
        });

        if (matchingWords.length > 0) {
          setCurrentInput(newInput);
        } else {
          // No matching words, reset input
          setCurrentInput('');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [playing, words, currentInput]);

  const handleWordClick = (word: Word) => {
    // Only capture non-decorative words
    if (word.type === 'decorative') return;

    setCaptured((prev) => [...prev, word.text + ' ']);
    setWords((prev) => prev.filter((w) => w.id !== word.id));
    setCurrentInput('');
  };

  const handleEnd = () => {
    setPlaying(false);
    if (captured.length > 0) {
      const text = captured.join('');
      onAddText(text);
      setCaptured([]);
    }
    onGameEnd?.();
  };

  const handleStart = () => {
    setPlaying(true);
    setCaptured([]);
    setCurrentInput('');
  };

  return (
    <div
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: theme.background,
      }}
    >
      {/* Controls */}
      <div
        style={{
          padding: 24,
          borderBottom: `1px solid ${theme.border}`,
          display: 'flex',
          gap: 20,
          alignItems: 'center',
          flexWrap: 'wrap',
        }}
      >
        {!playing ? (
          <button
            onClick={handleStart}
            style={{
              padding: '12px 32px',
              background: theme.colors.primary,
              color: theme.colors.primaryText,
              border: 'none',
              borderRadius: 8,
              cursor: 'pointer',
              fontWeight: 700,
              fontSize: 16,
            }}
          >
            ▶ Start
          </button>
        ) : (
          <button
            onClick={handleEnd}
            style={{
              padding: '12px 32px',
              background: theme.accent,
              color: theme.background,
              border: 'none',
              borderRadius: 8,
              cursor: 'pointer',
              fontWeight: 700,
              fontSize: 16,
            }}
          >
            ⏹ End & Save
          </button>
        )}

        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <label style={{ fontSize: 14, opacity: 0.8, color: theme.text }}>
            Speed:
          </label>
          <input
            type="range"
            min="0.5"
            max="4"
            step="0.1"
            value={speed}
            onChange={(e) => setSpeed(parseFloat(e.target.value))}
            style={{ width: 120 }}
          />
          <span style={{ fontSize: 14, minWidth: 40, color: theme.text }}>
            {speed.toFixed(1)}x
          </span>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <label style={{ fontSize: 14, opacity: 0.8, color: theme.text }}>
            Spawn Rate:
          </label>
          <input
            type="range"
            min="0.3"
            max="2"
            step="0.1"
            value={2.3 - spawnInterval}
            onChange={(e) => setSpawnInterval(2.3 - parseFloat(e.target.value))}
            style={{ width: 120 }}
          />
          <span style={{ fontSize: 14, minWidth: 40, color: theme.text }}>
            {spawnInterval.toFixed(1)}s
          </span>
        </div>

        <div
          style={{
            marginLeft: 'auto',
            fontSize: 14,
            opacity: 0.7,
            color: theme.text,
          }}
        >
          Captured: <strong>{captured.length}</strong> words
        </div>
      </div>

      {/* Game Area */}
      <div
        style={{
          flex: 1,
          position: 'relative',
          overflow: 'hidden',
          background: theme.cardBackground,
        }}
      >
        {/* Falling Words */}
        {words.map((word) => {
          const isMatching =
            currentInput.length > 0 &&
            word.type !== 'decorative' &&
            wordsMatch(word.text, currentInput);
          const age = Date.now() - word.startTime;
          const progress = Math.min(age / word.duration, 1);

          // Decorative elements have different styling
          if (word.type === 'decorative') {
            return (
              <div
                key={word.id}
                style={{
                  position: 'absolute',
                  left: `${word.x}%`,
                  top: `${progress * 100}%`,
                  fontSize: 64,
                  opacity: 0.4,
                  userSelect: 'none',
                  pointerEvents: 'none',
                  transform: 'translateX(-50%)',
                  willChange: 'top',
                }}
              >
                {word.text}
              </div>
            );
          }

          return (
            <div
              key={word.id}
              onClick={() => handleWordClick(word)}
              onTouchStart={(e) => {
                e.preventDefault();
                handleWordClick(word);
              }}
              style={{
                position: 'absolute',
                left: `${word.x}%`,
                top: `${progress * 100}%`,
                padding: '16px 24px',
                minWidth: '80px',
                background: isMatching
                  ? theme.colors.accent
                  : word.type === 'special'
                  ? theme.colors.backgroundTertiary
                  : theme.colors.primary,
                color:
                  word.type === 'special'
                    ? theme.colors.textSecondary
                    : '#ffffff',
                borderRadius: 12,
                fontSize: 18,
                fontWeight: 600,
                cursor: 'pointer',
                userSelect: 'none',
                touchAction: 'none',
                WebkitTapHighlightColor: 'transparent',
                border: isMatching
                  ? `2px solid ${theme.colors.accent}`
                  : word.type === 'special'
                  ? `2px solid ${theme.colors.border}`
                  : `2px solid ${theme.colors.primary}`,
                boxShadow: isMatching
                  ? `0 4px 12px ${theme.colors.accent}66`
                  : word.type === 'special'
                  ? `0 4px 12px ${theme.colors.overlay}`
                  : `0 4px 12px ${theme.colors.primary}4D`,
                transition: isMatching ? 'all 0.1s ease' : 'none',
                transform: isMatching
                  ? 'translateX(-50%) scale(1.05)'
                  : 'translateX(-50%)',
                willChange: 'top',
              }}
            >
              {isMatching ? (
                <>
                  <span
                    style={{ color: theme.colors.success, fontWeight: 700 }}
                  >
                    {currentInput}
                  </span>
                  <span style={{ opacity: 0.5, color: theme.background }}>
                    {' '}
                    ({word.text})
                  </span>
                </>
              ) : (
                word.text
              )}
            </div>
          );
        })}

        {/* Instructions */}
        {!playing && (
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              textAlign: 'center',
              opacity: 0.9,
              color: theme.text,
            }}
          >
            <div style={{ fontSize: 24, marginBottom: 12, color: theme.text }}>
              Type falling words, then press SPACE or punctuation to capture
            </div>
            <div style={{ fontSize: 16, color: theme.text }}>
              Or click words to add them instantly
            </div>
            <div style={{ fontSize: 14, marginTop: 20, color: theme.text }}>
              Press ENTER to commit paragraph • Press ESC to stop
            </div>
          </div>
        )}
      </div>

      {/* Captured Words Display */}
      {captured.length > 0 && (
        <div
          ref={capturedBoxRef}
          style={{
            padding: 24,
            borderTop: `1px solid ${theme.border}`,
            background: theme.background,
            minHeight: 80,
            maxHeight: 120,
            overflowY: 'auto',
          }}
        >
          <div
            style={{
              fontSize: 12,
              opacity: 0.6,
              marginBottom: 8,
              color: theme.text,
            }}
          >
            Captured words:
          </div>
          <div style={{ fontSize: 16, lineHeight: 1.6, color: theme.primary }}>
            {captured.join('')}
          </div>
        </div>
      )}

      {/* Current Input Display */}
      {playing && currentInput && (
        <div
          style={{
            position: 'absolute',
            bottom: 100,
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '16px 24px',
            background: theme.cardBackground,
            borderRadius: 12,
            fontSize: 20,
            fontWeight: 600,
            border: `2px solid ${theme.secondary}`,
          }}
        >
          <div
            style={{
              fontSize: 12,
              opacity: 0.6,
              marginBottom: 4,
              color: theme.text,
            }}
          >
            Typing:
          </div>
          <span style={{ color: theme.primary }}>{currentInput}</span>
        </div>
      )}
    </div>
  );
}
