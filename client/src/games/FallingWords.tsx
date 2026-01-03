import React, { useState, useEffect, useRef } from 'react';
import { getAllWords, COMMON_WORDS } from './wordPacks';

type Word = {
  id: string;
  text: string;
  x: number;
  startTime: number;
  duration: number;
  type: 'regular' | 'special'; // special = common words, character names, locations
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
  const [words, setWords] = useState<Word[]>([]);
  const WORDS = getAllWords(customWords, customWordPacks);
  const SPECIAL_WORDS = [...COMMON_WORDS, ...specialWords];
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [captured, setCaptured] = useState<string[]>([]);
  const [currentInput, setCurrentInput] = useState('');
  const intervalRef = useRef<NodeJS.Timeout>();

  const spawnWord = (forceSpecial = false): Word => {
    // 10% chance of spawning special word, or forced
    const isSpecial =
      forceSpecial || (SPECIAL_WORDS.length > 0 && Math.random() < 0.1);
    const wordList = isSpecial ? SPECIAL_WORDS : WORDS;

    return {
      id: Math.random().toString(36).substr(2, 9),
      text: wordList[Math.floor(Math.random() * wordList.length)],
      x: Math.random() * 70 + 15, // 15-85%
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
    for (let i = 0; i < 6; i++) {
      const word = spawnWord(i < 1 && SPECIAL_WORDS.length > 0);
      word.startTime = Date.now() - i * 1000; // Stagger by 1 second each
      initial.push(word);
    }
    setWords(initial);

    // Cleanup old words and spawn new ones every second
    intervalRef.current = setInterval(() => {
      setWords((prev) => {
        const now = Date.now();
        // Remove words that have finished falling
        let updated = prev.filter((w) => now - w.startTime < w.duration + 500);

        // Add new word if needed
        if (updated.length < 6) {
          // Check if we need more special words
          const specialCount = updated.filter(
            (w) => w.type === 'special'
          ).length;
          const needsSpecial = SPECIAL_WORDS.length > 0 && specialCount < 1;
          updated = [...updated, spawnWord(needsSpecial)];
        }

        return updated;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [playing, speed]);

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

      // Space bar adds space to last captured word
      if (e.key === ' ') {
        e.preventDefault();
        setCaptured((prev) => {
          if (prev.length === 0) return prev;
          const lastWord = prev[prev.length - 1] || '';
          const updated = [...prev];
          updated[updated.length - 1] = lastWord + ' ';
          return updated;
        });
        return;
      }

      // Allow punctuation at any time
      if (e.key.length === 1 && /[.,!?;:'"-]/.test(e.key)) {
        e.preventDefault();
        setCaptured((prev) => {
          if (prev.length === 0) return [e.key]; // Start with punctuation if no words yet
          const lastWord = prev[prev.length - 1] || '';
          const updated = [...prev];
          // For quotes, add them without trailing space to allow continuing
          if (e.key === '"' || e.key === "'") {
            updated[updated.length - 1] = lastWord.trimEnd() + e.key;
          } else {
            // For other punctuation, remove trailing space, add punctuation, then add space after
            updated[updated.length - 1] = lastWord.trimEnd() + e.key + ' ';
          }
          return updated;
        });
        return;
      }

      if (e.key.length === 1 && /[a-z]/i.test(e.key)) {
        e.preventDefault();
        const char = e.key; // Preserve original case
        const newInput = currentInput + char;

        // Find words that match the current input (case-insensitive)
        const matchingWords = words.filter((w) =>
          w.text.toLowerCase().startsWith(newInput.toLowerCase())
        );

        if (matchingWords.length > 0) {
          setCurrentInput(newInput);

          // Check if we completed any word exactly (case-insensitive)
          const completedWord = matchingWords.find(
            (w) => w.text.toLowerCase() === newInput.toLowerCase()
          );
          if (completedWord) {
            // Word completed! Use the user's capitalization and add space
            setCaptured((prev) => [...prev, newInput + ' ']);
            setWords((prev) => prev.filter((w) => w.id !== completedWord.id));
            setCurrentInput('');
          }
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
        background: '#0a0a0a',
      }}
    >
      {/* Controls */}
      <div
        style={{
          padding: 24,
          borderBottom: '1px solid #333',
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
              background: '#10b981',
              color: '#fff',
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
              background: '#ef4444',
              color: '#fff',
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
          <label style={{ fontSize: 14, opacity: 0.8 }}>Speed:</label>
          <input
            type="range"
            min="0.5"
            max="2"
            step="0.1"
            value={speed}
            onChange={(e) => setSpeed(parseFloat(e.target.value))}
            disabled={!playing}
            style={{ width: 120 }}
          />
          <span style={{ fontSize: 14, minWidth: 40 }}>
            {speed.toFixed(1)}x
          </span>
        </div>

        <div style={{ marginLeft: 'auto', fontSize: 14, opacity: 0.7 }}>
          Captured: <strong>{captured.length}</strong> words
        </div>
      </div>

      {/* Game Area */}
      <div
        style={{
          flex: 1,
          position: 'relative',
          overflow: 'hidden',
          background: 'linear-gradient(180deg, #0a0a0a 0%, #1a1a2e 100%)',
        }}
      >
        {/* Falling Words */}
        {words.map((word) => {
          const isMatching =
            currentInput.length > 0 &&
            word.text.toLowerCase().startsWith(currentInput.toLowerCase());
          const age = Date.now() - word.startTime;
          const progress = Math.min(age / word.duration, 1);

          return (
            <div
              key={word.id}
              onClick={() => handleWordClick(word)}
              style={{
                position: 'absolute',
                left: `${word.x}%`,
                top: `${progress * 100}%`,
                padding: '12px 20px',
                background: isMatching
                  ? '#3b82f6'
                  : word.type === 'special'
                  ? '#333'
                  : '#0d9488',
                color: word.type === 'special' ? '#999' : '#fff',
                borderRadius: 12,
                fontSize: 18,
                fontWeight: 600,
                cursor: 'pointer',
                userSelect: 'none',
                border: isMatching
                  ? '3px solid #fff'
                  : word.type === 'special'
                  ? '2px solid #555'
                  : '2px solid #14b8a6',
                boxShadow: isMatching
                  ? '0 0 20px rgba(59, 130, 246, 0.5)'
                  : word.type === 'special'
                  ? '0 4px 12px rgba(0,0,0,0.3)'
                  : '0 4px 12px rgba(20, 184, 166, 0.3)',
                transition: isMatching ? 'all 0.1s ease' : 'none',
                transform: isMatching ? 'scale(1.1)' : 'scale(1)',
                willChange: 'top',
              }}
            >
              {isMatching ? (
                <>
                  <span style={{ color: '#10b981', fontWeight: 700 }}>
                    {word.text.slice(0, currentInput.length)}
                  </span>
                  <span>{word.text.slice(currentInput.length)}</span>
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
              color: '#fff',
            }}
          >
            <div style={{ fontSize: 24, marginBottom: 12 }}>
              Type falling words to capture them
            </div>
            <div style={{ fontSize: 16 }}>
              Or click words to add them instantly
            </div>
            <div style={{ fontSize: 14, marginTop: 20 }}>
              Press ENTER to commit paragraph • Press ESC to stop
            </div>
          </div>
        )}
      </div>

      {/* Captured Words Display */}
      {captured.length > 0 && (
        <div
          style={{
            padding: 24,
            borderTop: '1px solid #333',
            background: '#111',
            minHeight: 80,
            maxHeight: 120,
            overflowY: 'auto',
          }}
        >
          <div style={{ fontSize: 12, opacity: 0.6, marginBottom: 8 }}>
            Captured words:
          </div>
          <div style={{ fontSize: 16, lineHeight: 1.6, color: '#10b981' }}>
            {captured.join('')}
          </div>
        </div>
      )}

      {/* Current Input Display */}
      {playing && currentInput && (
        <div
          style={{
            position: 'absolute',
            bottom: 24,
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '16px 24px',
            background: 'rgba(0, 0, 0, 0.8)',
            borderRadius: 12,
            fontSize: 20,
            fontWeight: 600,
            border: '2px solid #3b82f6',
          }}
        >
          <div style={{ fontSize: 12, opacity: 0.6, marginBottom: 4 }}>
            Typing:
          </div>
          <span style={{ color: '#10b981' }}>{currentInput}</span>
        </div>
      )}
    </div>
  );
}
