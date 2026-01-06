import Dexie, { type Table } from 'dexie';
import { type CustomWordPack } from './customWordPacks';

export type Project = {
  id: string;
  title: string;
  genre?: string;
  cast: { id: string; name: string }[];
  themesRecent: string[];
  sceneOrder: string[];
  selectedWordPacks?: string[]; // IDs of selected word packs
  slug?: string;
  createdAt: number;
  updatedAt: number;
};

export type Scene = {
  id: string;
  projectId: string;
  title?: string;
  text: string;
  tags: { characters: string[]; locations: string[]; tones: string[] };
  isPublic?: boolean;
  slug?: string;
  createdAt: number;
  updatedAt: number;
};

export type Card = {
  id: string;
  projectId: string;
  type:
    | 'stream'
    | 'dialogue'
    | 'remix'
    | 'skeleton'
    | 'setting'
    | 'line'
    | 'wordCluster';
  content: string;
  contentMeta?: { words?: string[]; stitched?: string };
  source: { gameType: string; sessionId: string };
  tags?: {
    characters?: string[];
    location?: string;
    tone?: string;
    theme?: string;
  };
  status: 'inbox' | 'pinned' | 'used';
  createdAt: number;
};

class DraftDropDB extends Dexie {
  projects!: Table<Project, string>;
  scenes!: Table<Scene, string>;
  cards!: Table<Card, string>;
  customWordPacks!: Table<CustomWordPack, string>;

  constructor() {
    super('DraftDropDB');
    this.version(1).stores({
      projects: 'id, updatedAt',
      scenes: 'id, projectId, updatedAt',
      cards: 'id, projectId, status, createdAt',
    });
    // Add customWordPacks table in version 2
    this.version(2).stores({
      projects: 'id, updatedAt',
      scenes: 'id, projectId, updatedAt',
      cards: 'id, projectId, status, createdAt',
      customWordPacks: 'id, isPreInstalled',
    });
  }
}

export const db = new DraftDropDB();
