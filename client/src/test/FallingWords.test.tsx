import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { FallingWords } from '../games/FallingWords';

// Mock the wordPacks module
vi.mock('../games/wordPacks', () => ({
  getAllWords: vi.fn(() => ['write', 'story', 'novel', 'character', 'plot']),
  COMMON_WORDS: [
    'the',
    'be',
    'to',
    'of',
    'and',
    'a',
    'in',
    'that',
    'have',
    'I',
  ],
}));

// Mock compromise for testing
vi.mock('compromise', () => ({
  default: vi.fn((word: string) => ({
    verbs: () => ({
      toInfinitive: () => ({ text: () => '' }),
    }),
    nouns: () => ({
      toSingular: () => ({ text: () => '' }),
    }),
  })),
}));

describe('FallingWords Component', () => {
  let mockOnAddText: ReturnType<typeof vi.fn>;
  let mockOnGameEnd: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockOnAddText = vi.fn();
    mockOnGameEnd = vi.fn();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  describe('Initial Render', () => {
    it('should render the start button', () => {
      render(<FallingWords onAddText={mockOnAddText} />);
      expect(screen.getByText(/▶ Start/i)).toBeInTheDocument();
    });

    it('should show instructions when not playing', () => {
      render(<FallingWords onAddText={mockOnAddText} />);
      expect(
        screen.getByText(
          /Type falling words, then press SPACE or punctuation to capture/i
        )
      ).toBeInTheDocument();
    });

    it('should display speed control', () => {
      render(<FallingWords onAddText={mockOnAddText} />);
      const speedSlider = screen.getByRole('slider');
      expect(speedSlider).toBeInTheDocument();
      expect(speedSlider).toHaveAttribute('min', '0.5');
      expect(speedSlider).toHaveAttribute('max', '2');
    });

    it('should show captured word count', () => {
      render(<FallingWords onAddText={mockOnAddText} />);
      expect(screen.getByText(/Captured:/i)).toBeInTheDocument();
      expect(screen.getByText('0')).toBeInTheDocument();
    });
  });

  describe('Game Controls', () => {
    it('should start the game when start button is clicked', () => {
      render(<FallingWords onAddText={mockOnAddText} />);

      const startButton = screen.getByText(/▶ Start/i);
      fireEvent.click(startButton);

      expect(screen.queryByText(/▶ Start/i)).not.toBeInTheDocument();
      expect(screen.getByText(/⏹ End & Save/i)).toBeInTheDocument();
    });

    it('should end the game when end button is clicked', () => {
      render(
        <FallingWords onAddText={mockOnAddText} onGameEnd={mockOnGameEnd} />
      );

      const startButton = screen.getByText(/▶ Start/i);
      fireEvent.click(startButton);

      const endButton = screen.getByText(/⏹ End & Save/i);
      fireEvent.click(endButton);

      expect(screen.queryByText(/⏹ End & Save/i)).not.toBeInTheDocument();
      expect(screen.getByText(/▶ Start/i)).toBeInTheDocument();
      expect(mockOnGameEnd).toHaveBeenCalled();
    });

    it('should allow speed adjustment', () => {
      render(<FallingWords onAddText={mockOnAddText} />);

      const speedSlider = screen.getByRole('slider');
      fireEvent.change(speedSlider, { target: { value: '1.5' } });

      expect(screen.getByText('1.5x')).toBeInTheDocument();
    });

    it('should disable speed control when not playing', () => {
      render(<FallingWords onAddText={mockOnAddText} />);

      const speedSlider = screen.getByRole('slider');
      expect(speedSlider).toBeDisabled();
    });

    it('should enable speed control when playing', () => {
      render(<FallingWords onAddText={mockOnAddText} />);

      const startButton = screen.getByText(/▶ Start/i);
      fireEvent.click(startButton);

      const speedSlider = screen.getByRole('slider');
      expect(speedSlider).not.toBeDisabled();
    });
  });

  describe('Word Spawning', () => {
    it('should spawn words when game starts', async () => {
      vi.useRealTimers(); // Need real timers for this test
      const { container } = render(<FallingWords onAddText={mockOnAddText} />);

      const startButton = screen.getByText(/▶ Start/i);
      fireEvent.click(startButton);

      // Should spawn initial words
      await waitFor(
        () => {
          const fallingWords = container.querySelectorAll(
            '[style*="position: absolute"]'
          );
          expect(fallingWords.length).toBeGreaterThan(0);
        },
        { timeout: 1000 }
      );
    });

    it('should spawn special words (common words)', async () => {
      vi.useRealTimers(); // Need real timers for this test
      const { container } = render(
        <FallingWords
          onAddText={mockOnAddText}
          specialWords={['hero', 'villain']}
        />
      );

      const startButton = screen.getByText(/▶ Start/i);
      fireEvent.click(startButton);

      await waitFor(
        () => {
          const fallingWords = container.querySelectorAll(
            '[style*="position: absolute"]'
          );
          expect(fallingWords.length).toBeGreaterThan(0);
        },
        { timeout: 1000 }
      );
    });
  });

  describe('Keyboard Input', () => {
    it('should handle ESC key to stop the game', () => {
      render(
        <FallingWords onAddText={mockOnAddText} onGameEnd={mockOnGameEnd} />
      );

      const startButton = screen.getByText(/▶ Start/i);
      fireEvent.click(startButton);

      fireEvent.keyDown(window, { key: 'Escape' });

      expect(screen.getByText(/▶ Start/i)).toBeInTheDocument();
      expect(screen.queryByText(/⏹ End & Save/i)).not.toBeInTheDocument();
    });

    it('should handle Enter key to commit captured words', () => {
      render(<FallingWords onAddText={mockOnAddText} />);

      const startButton = screen.getByText(/▶ Start/i);
      fireEvent.click(startButton);

      // Simulate capturing some words (this would normally happen through gameplay)
      // For now, test that Enter doesn't crash when no words are captured
      fireEvent.keyDown(window, { key: 'Enter' });

      // Should not call onAddText if no words captured
      expect(mockOnAddText).not.toHaveBeenCalled();
    });

    it('should handle Backspace to delete current input', () => {
      render(<FallingWords onAddText={mockOnAddText} />);

      const startButton = screen.getByText(/▶ Start/i);
      fireEvent.click(startButton);

      fireEvent.keyDown(window, { key: 'a' });
      fireEvent.keyDown(window, { key: 'Backspace' });

      // Current input should be cleared (tested indirectly)
      expect(screen.queryByText(/Typing:/i)).not.toBeInTheDocument();
    });

    it('should handle letter keys for typing', () => {
      render(<FallingWords onAddText={mockOnAddText} />);

      const startButton = screen.getByText(/▶ Start/i);
      fireEvent.click(startButton);

      fireEvent.keyDown(window, { key: 'w' });

      // Should show typing indicator (if there are matching words)
      // This is dependent on having matching words spawned
    });
  });

  describe('Word Clicking', () => {
    it('should capture word when clicked', async () => {
      vi.useRealTimers(); // Need real timers for this test
      const { container } = render(<FallingWords onAddText={mockOnAddText} />);

      const startButton = screen.getByText(/▶ Start/i);
      fireEvent.click(startButton);

      await waitFor(
        () => {
          const fallingWords = container.querySelectorAll(
            '[style*="position: absolute"]'
          );
          expect(fallingWords.length).toBeGreaterThan(0);
        },
        { timeout: 1000 }
      );

      const firstWord = container.querySelector(
        '[style*="position: absolute"]'
      );
      if (firstWord) {
        fireEvent.click(firstWord);

        await waitFor(() => {
          expect(screen.getByText(/Captured words:/i)).toBeInTheDocument();
        });
      }
    });
  });

  describe('Captured Words Display', () => {
    it('should show captured words section when words are captured', async () => {
      vi.useRealTimers(); // Need real timers for this test
      const { container } = render(<FallingWords onAddText={mockOnAddText} />);

      const startButton = screen.getByText(/▶ Start/i);
      fireEvent.click(startButton);

      await waitFor(
        () => {
          const fallingWords = container.querySelectorAll(
            '[style*="position: absolute"]'
          );
          expect(fallingWords.length).toBeGreaterThan(0);
        },
        { timeout: 1000 }
      );

      // Click a word to capture it
      const firstWord = container.querySelector(
        '[style*="position: absolute"]'
      );
      if (firstWord) {
        fireEvent.click(firstWord);

        await waitFor(() => {
          expect(screen.getByText(/Captured words:/i)).toBeInTheDocument();
        });
      }
    });

    it('should call onAddText with captured words when ending game', async () => {
      vi.useRealTimers(); // Need real timers for this test
      const { container } = render(<FallingWords onAddText={mockOnAddText} />);

      const startButton = screen.getByText(/▶ Start/i);
      fireEvent.click(startButton);

      await waitFor(
        () => {
          const fallingWords = container.querySelectorAll(
            '[style*="position: absolute"]'
          );
          expect(fallingWords.length).toBeGreaterThan(0);
        },
        { timeout: 1000 }
      );

      // Click a word to capture it
      const firstWord = container.querySelector(
        '[style*="position: absolute"]'
      );
      if (firstWord) {
        fireEvent.click(firstWord);

        await waitFor(() => {
          expect(screen.getByText(/Captured words:/i)).toBeInTheDocument();
        });

        // End the game
        const endButton = screen.getByText(/⏹ End & Save/i);
        fireEvent.click(endButton);

        expect(mockOnAddText).toHaveBeenCalled();
        expect(mockOnAddText).toHaveBeenCalledWith(
          expect.stringContaining(' ')
        );
      }
    });
  });

  describe('Custom Words and Word Packs', () => {
    it('should accept custom words', () => {
      const customWords = ['magic', 'wizard', 'spell'];
      render(
        <FallingWords onAddText={mockOnAddText} customWords={customWords} />
      );

      expect(screen.getByText(/▶ Start/i)).toBeInTheDocument();
    });

    it('should accept special words', () => {
      const specialWords = ['Harry', 'Hermione', 'Hogwarts'];
      render(
        <FallingWords onAddText={mockOnAddText} specialWords={specialWords} />
      );

      expect(screen.getByText(/▶ Start/i)).toBeInTheDocument();
    });

    it('should accept custom word packs', () => {
      const customWordPacks = [
        {
          words: {
            nouns: ['dragon', 'castle'],
            verbs: ['fly', 'fight'],
            adjectives: ['brave', 'fierce'],
            adverbs: ['quickly', 'silently'],
          },
        },
      ];

      render(
        <FallingWords
          onAddText={mockOnAddText}
          customWordPacks={customWordPacks}
        />
      );

      expect(screen.getByText(/▶ Start/i)).toBeInTheDocument();
    });
  });

  describe('Game State Management', () => {
    it('should reset captured words when starting new game', async () => {
      vi.useRealTimers(); // Need real timers for this test
      const { container } = render(<FallingWords onAddText={mockOnAddText} />);

      // Start game
      fireEvent.click(screen.getByText(/▶ Start/i));

      // Wait for words to spawn
      await waitFor(
        () => {
          const fallingWords = container.querySelectorAll(
            '[style*="position: absolute"]'
          );
          expect(fallingWords.length).toBeGreaterThan(0);
        },
        { timeout: 1000 }
      );

      // Capture a word
      const firstWord = container.querySelector(
        '[style*="position: absolute"]'
      );
      if (firstWord) {
        fireEvent.click(firstWord);
        await waitFor(() => {
          expect(screen.getByText(/Captured words:/i)).toBeInTheDocument();
        });
      }

      // End game
      fireEvent.click(screen.getByText(/⏹ End & Save/i));

      // Start new game
      fireEvent.click(screen.getByText(/▶ Start/i));

      // Captured should be reset
      expect(screen.queryByText(/Captured words:/i)).not.toBeInTheDocument();
    });

    it('should clear words when game ends', async () => {
      vi.useRealTimers(); // Need real timers for this test
      const { container } = render(<FallingWords onAddText={mockOnAddText} />);

      // Start game
      fireEvent.click(screen.getByText(/▶ Start/i));

      // Wait for words to spawn
      await waitFor(
        () => {
          const fallingWords = container.querySelectorAll(
            '[style*="position: absolute"]'
          );
          expect(fallingWords.length).toBeGreaterThan(0);
        },
        { timeout: 1000 }
      );

      // End game
      fireEvent.click(screen.getByText(/⏹ End & Save/i));

      // Instructions should be visible again (game stopped)
      expect(
        screen.getByText(
          /Type falling words, then press SPACE or punctuation to capture/i
        )
      ).toBeInTheDocument();
    });
  });

  describe('Visual States', () => {
    it('should hide instructions when playing', () => {
      render(<FallingWords onAddText={mockOnAddText} />);

      const startButton = screen.getByText(/▶ Start/i);
      fireEvent.click(startButton);

      expect(
        screen.queryByText(
          /Type falling words, then press SPACE or punctuation to capture/i
        )
      ).not.toBeInTheDocument();
    });

    it('should show instructions when not playing', () => {
      render(<FallingWords onAddText={mockOnAddText} />);

      expect(
        screen.getByText(
          /Type falling words, then press SPACE or punctuation to capture/i
        )
      ).toBeInTheDocument();
    });
  });
});
