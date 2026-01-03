import Dexie, { type Table } from "dexie";

export type Project = {
  id: string;
  title: string;
  genre?: string;
  cast: { id: string; name: string }[];
  themesRecent: string[];
  sceneOrder: string[];
  createdAt: number;
  updatedAt: number;
};

export type Scene = {
  id: string;
  projectId: string;
  title?: string;
  text: string;
  tags: { characters: string[]; locations: string[]; tones: string[] };
  createdAt: number;
  updatedAt: number;
};

export type Card = {
  id: string;
  projectId: string;
  type: "stream" | "dialogue" | "remix" | "skeleton" | "setting" | "line" | "wordCluster";
  content: string;
  contentMeta?: { words?: string[]; stitched?: string };
  source: { gameType: string; sessionId: string };
  tags?: { characters?: string[]; location?: string; tone?: string; theme?: string };
  status: "inbox" | "pinned" | "used";
  createdAt: number;
};

class NovelToyDB extends Dexie {
  projects!: Table<Project, string>;
  scenes!: Table<Scene, string>;
  cards!: Table<Card, string>;

  constructor() {
    super("NovelToyDB");
    this.version(1).stores({
      projects: "id, updatedAt",
      scenes: "id, projectId, updatedAt",
      cards: "id, projectId, status, createdAt"
    });
  }
}

export const db = new NovelToyDB();
