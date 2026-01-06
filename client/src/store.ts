import { create } from 'zustand';
import { db, type Project, type Scene, type Card } from './db';
import { id } from './utils/id';

type State = {
  activeProjectId: string | null;
  projects: Project[];
  scenes: Scene[];
  cards: Card[];

  setActiveProjectId: (id: string | null) => void;

  loadProjectData: (projectId: string) => Promise<void>;
  createCard: (card: Card) => Promise<void>;
  updateSceneText: (sceneId: string, text: string) => Promise<void>;
  createScene: (projectId: string, title?: string) => Promise<void>;

  // Card management
  toggleCardPin: (cardId: string) => Promise<void>;
  markCardUsed: (cardId: string) => Promise<void>;
  updateCardTags: (cardId: string, tags: Card['tags']) => Promise<void>;
  insertCardIntoScene: (
    sceneId: string,
    cardId: string,
    cursorPos?: number
  ) => Promise<void>;
  appendCardToScene: (sceneId: string, cardId: string) => Promise<void>;

  // Project metadata
  updateProjectMetadata: (
    projectId: string,
    updates: Partial<Pick<Project, 'title' | 'genre' | 'selectedWordPacks'>>
  ) => Promise<void>;
  deleteProject: (projectId: string) => Promise<void>;

  // Scene metadata
  updateSceneMetadata: (
    sceneId: string,
    updates: Partial<Pick<Scene, 'title' | 'tags' | 'isPublic'>>
  ) => Promise<void>;
  deleteScene: (sceneId: string) => Promise<void>;

  // Card deletion
  deleteCard: (cardId: string) => Promise<void>;

  // Character management
  addCharacter: (projectId: string, name: string) => Promise<void>;
  updateCharacter: (
    projectId: string,
    characterId: string,
    name: string
  ) => Promise<void>;
  deleteCharacter: (projectId: string, characterId: string) => Promise<void>;
};

export const useAppStore = create<State>((set, get) => ({
  activeProjectId: null,
  projects: [],
  scenes: [],
  cards: [],

  setActiveProjectId: (id) => set({ activeProjectId: id }),

  loadProjectData: async (projectId) => {
    const [projects, scenes, cards] = await Promise.all([
      db.projects.toArray(),
      db.scenes.where('projectId').equals(projectId).toArray(),
      db.cards.where('projectId').equals(projectId).sortBy('createdAt'),
    ]);
    set({
      activeProjectId: projectId,
      projects,
      scenes: scenes.sort((a, b) => a.createdAt - b.createdAt),
      cards: cards.sort((a, b) => b.createdAt - a.createdAt),
    });
  },

  createCard: async (card) => {
    await db.cards.put(card);
    const { activeProjectId } = get();
    if (activeProjectId) await get().loadProjectData(activeProjectId);
  },

  updateSceneText: async (sceneId, text) => {
    const scene = await db.scenes.get(sceneId);
    if (!scene) return;
    await db.scenes.put({ ...scene, text, updatedAt: Date.now() });
    const { activeProjectId } = get();
    if (activeProjectId) await get().loadProjectData(activeProjectId);
  },

  createScene: async (projectId, title) => {
    const sceneId = id('scene-');
    const now = Date.now();
    const existingScenes = await db.scenes
      .where('projectId')
      .equals(projectId)
      .toArray();
    const sceneNumber = existingScenes.length + 1;

    await db.scenes.put({
      id: sceneId,
      projectId,
      title: title || `Scene ${sceneNumber}`,
      text: '',
      tags: { characters: [], locations: [], tones: [] },
      createdAt: now,
      updatedAt: now,
    });

    const project = await db.projects.get(projectId);
    if (project) {
      await db.projects.put({
        ...project,
        sceneOrder: [...project.sceneOrder, sceneId],
        updatedAt: now,
      });
    }

    await get().loadProjectData(projectId);
  },

  toggleCardPin: async (cardId) => {
    const card = await db.cards.get(cardId);
    if (!card) return;
    const newStatus = card.status === 'pinned' ? 'inbox' : 'pinned';
    await db.cards.put({ ...card, status: newStatus });
    const { activeProjectId } = get();
    if (activeProjectId) await get().loadProjectData(activeProjectId);
  },

  markCardUsed: async (cardId) => {
    const card = await db.cards.get(cardId);
    if (!card) return;
    await db.cards.put({ ...card, status: 'used' });
    const { activeProjectId } = get();
    if (activeProjectId) await get().loadProjectData(activeProjectId);
  },

  updateCardTags: async (cardId, tags) => {
    const card = await db.cards.get(cardId);
    if (!card) return;
    await db.cards.put({ ...card, tags });
    const { activeProjectId } = get();
    if (activeProjectId) await get().loadProjectData(activeProjectId);
  },

  insertCardIntoScene: async (sceneId, cardId, cursorPos) => {
    const [scene, card] = await Promise.all([
      db.scenes.get(sceneId),
      db.cards.get(cardId),
    ]);
    if (!scene || !card) return;

    const content =
      card.type === 'stream' && card.contentMeta?.stitched
        ? card.contentMeta.stitched
        : card.content;

    let newText: string;
    if (typeof cursorPos === 'number') {
      // Insert at cursor position
      const before = scene.text.slice(0, cursorPos);
      const after = scene.text.slice(cursorPos);
      newText = before + '\n\n' + content + '\n\n' + after;
    } else {
      // Append if no cursor position
      newText = scene.text + (scene.text ? '\n\n' : '') + content;
    }

    await db.scenes.put({ ...scene, text: newText, updatedAt: Date.now() });
    await db.cards.put({ ...card, status: 'used' });

    const { activeProjectId } = get();
    if (activeProjectId) await get().loadProjectData(activeProjectId);
  },

  appendCardToScene: async (sceneId, cardId) => {
    const [scene, card] = await Promise.all([
      db.scenes.get(sceneId),
      db.cards.get(cardId),
    ]);
    if (!scene || !card) return;

    const content =
      card.type === 'stream' && card.contentMeta?.stitched
        ? card.contentMeta.stitched
        : card.content;

    const newText = scene.text + (scene.text ? '\n\n' : '') + content;
    await db.scenes.put({ ...scene, text: newText, updatedAt: Date.now() });
    await db.cards.put({ ...card, status: 'used' });

    const { activeProjectId } = get();
    if (activeProjectId) await get().loadProjectData(activeProjectId);
  },

  // Project metadata
  updateProjectMetadata: async (projectId, updates) => {
    const project = await db.projects.get(projectId);
    if (!project) return;
    await db.projects.put({ ...project, ...updates, updatedAt: Date.now() });
    const { activeProjectId } = get();
    if (activeProjectId) await get().loadProjectData(activeProjectId);
  },

  deleteProject: async (projectId) => {
    await db.scenes.where('projectId').equals(projectId).delete();
    await db.cards.where('projectId').equals(projectId).delete();
    await db.projects.delete(projectId);
    const { activeProjectId } = get();
    if (activeProjectId === projectId) {
      set({ activeProjectId: null, scenes: [], cards: [] });
    }
  },

  // Scene metadata
  updateSceneMetadata: async (sceneId, updates) => {
    const scene = await db.scenes.get(sceneId);
    if (!scene) return;
    await db.scenes.put({ ...scene, ...updates, updatedAt: Date.now() });
    const { activeProjectId } = get();
    if (activeProjectId) await get().loadProjectData(activeProjectId);
  },

  deleteScene: async (sceneId) => {
    const scene = await db.scenes.get(sceneId);
    if (!scene) return;

    const project = await db.projects.get(scene.projectId);
    if (project) {
      await db.projects.put({
        ...project,
        sceneOrder: project.sceneOrder.filter((id) => id !== sceneId),
        updatedAt: Date.now(),
      });
    }

    await db.scenes.delete(sceneId);
    const { activeProjectId } = get();
    if (activeProjectId) await get().loadProjectData(activeProjectId);
  },

  // Card deletion
  deleteCard: async (cardId) => {
    await db.cards.delete(cardId);
    const { activeProjectId } = get();
    if (activeProjectId) await get().loadProjectData(activeProjectId);
  },

  // Character management
  addCharacter: async (projectId, name) => {
    const project = await db.projects.get(projectId);
    if (!project) return;
    const newCharacter = { id: id('char-'), name: name.trim() };
    await db.projects.put({
      ...project,
      cast: [...project.cast, newCharacter],
      updatedAt: Date.now(),
    });
    const { activeProjectId } = get();
    if (activeProjectId) await get().loadProjectData(activeProjectId);
  },

  updateCharacter: async (projectId, characterId, name) => {
    const project = await db.projects.get(projectId);
    if (!project) return;
    await db.projects.put({
      ...project,
      cast: project.cast.map((c) =>
        c.id === characterId ? { ...c, name: name.trim() } : c
      ),
      updatedAt: Date.now(),
    });
    const { activeProjectId } = get();
    if (activeProjectId) await get().loadProjectData(activeProjectId);
  },

  deleteCharacter: async (projectId, characterId) => {
    const project = await db.projects.get(projectId);
    if (!project) return;
    if (project.cast.length <= 1) return; // Keep at least 1 character
    await db.projects.put({
      ...project,
      cast: project.cast.filter((c) => c.id !== characterId),
      updatedAt: Date.now(),
    });
    const { activeProjectId } = get();
    if (activeProjectId) await get().loadProjectData(activeProjectId);
  },
}));
