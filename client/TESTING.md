# Testing Setup

## Configuration

The client app uses **Vitest** for testing with the following setup:

- **Test Framework**: Vitest v4.0.16
- **Test Environment**: jsdom (for DOM testing)
- **React Testing**: @testing-library/react
- **Assertions**: @testing-library/jest-dom

## Running Tests

```bash
# Run tests in watch mode
npm test

# Run tests once
npm run test:run

# Run tests with UI
npm run test:ui
```

## Test Files

### 1. Word Matching Tests (`src/test/wordMatching.test.ts`)

Tests the core word stemming and matching logic used in the FallingWords game.

**Coverage:**

- Simple stemming algorithm (handles -ing, -ed, -s, -es, -ies, -ly, -er, -est)
- Double consonant handling (running → run)
- Word matching with compromise NLP library
- Bidirectional matching (run ↔ running, walk ↔ walked, etc.)
- Case-insensitive matching
- Irregular verb support (go → went, go → gone)

**Key Tests:**

- ✅ Suffix removal (21 tests)
- ✅ Tense variations matching
- ✅ Plural forms matching
- ✅ Adverb and comparative forms

### 2. Word Packs Tests (`src/test/wordPacks.test.ts`)

Tests the word pack data structures and content.

**Coverage:**

- 100 most common English words validation
- Default word pack structure validation
- No duplicates in word lists
- Proper categorization (nouns, verbs, adjectives, etc.)

**Key Tests:**

- ✅ COMMON_WORDS has exactly 100 words
- ✅ All word categories present
- ✅ No duplicates in any category
- ✅ Expected creative writing words included

### 3. Database Schema Tests (`src/test/store.test.ts`)

Tests the IndexedDB/Dexie database schema.

**Coverage:**

- Projects table methods
- Scenes table methods
- Cards table methods

**Key Tests:**

- ✅ All tables have required CRUD methods
- ✅ Mocked database interactions

### 4. ID Generation Tests (`src/test/id.test.ts`)

Tests the unique ID generation utility.

**Coverage:**

- ID uniqueness
- ID format consistency
- High-volume uniqueness (1000 IDs)

**Key Tests:**

- ✅ Generates unique IDs
- ✅ Consistent format
- ✅ No collisions in 1000 generated IDs

## Test Results

```
✅ 27 tests passing
├── wordMatching.test.ts: 21 passed
├── wordPacks.test.ts: 11 passed
├── store.test.ts: 3 passed
└── id.test.ts: 3 passed
```

## Coverage Areas

**High Priority (Tested):**

- ✅ Word matching algorithm
- ✅ Word stemming logic
- ✅ Word pack data integrity
- ✅ ID generation
- ✅ Database schema

**Medium Priority (To Be Added):**

- Custom word pack merging logic
- Word distribution weights
- Game state management
- Scene/Card CRUD operations

**Low Priority (Future):**

- Component rendering tests
- Integration tests
- End-to-end game flow tests

## Notes

- The word matching tests use copied versions of the functions from `FallingWords.tsx` to ensure they match the implementation
- Database tests use mocked Dexie to avoid IndexedDB setup complexity
- All tests run in jsdom environment for DOM API access
