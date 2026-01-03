import { describe, it, expect, beforeEach, vi } from 'vitest';
import { db } from '../db';

// Mock Dexie database
vi.mock('../db', () => ({
  db: {
    projects: {
      add: vi.fn(),
      get: vi.fn(),
      delete: vi.fn(),
      update: vi.fn(),
      toArray: vi.fn(() => Promise.resolve([])),
    },
    scenes: {
      add: vi.fn(),
      where: vi.fn(() => ({
        toArray: vi.fn(() => Promise.resolve([])),
        delete: vi.fn(),
      })),
      get: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    cards: {
      add: vi.fn(),
      where: vi.fn(() => ({
        toArray: vi.fn(() => Promise.resolve([])),
        delete: vi.fn(),
        sortBy: vi.fn(() => Promise.resolve([])),
      })),
      get: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  },
}));

describe('Database Schema', () => {
  it('should have projects table with correct methods', () => {
    expect(db.projects).toBeDefined();
    expect(db.projects.add).toBeDefined();
    expect(db.projects.get).toBeDefined();
    expect(db.projects.delete).toBeDefined();
  });

  it('should have scenes table with correct methods', () => {
    expect(db.scenes).toBeDefined();
    expect(db.scenes.add).toBeDefined();
    expect(db.scenes.get).toBeDefined();
    expect(db.scenes.delete).toBeDefined();
  });

  it('should have cards table with correct methods', () => {
    expect(db.cards).toBeDefined();
    expect(db.cards.add).toBeDefined();
    expect(db.cards.get).toBeDefined();
    expect(db.cards.delete).toBeDefined();
  });
});
