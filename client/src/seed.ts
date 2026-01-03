import { db } from "./db";
import { id } from "./utils/id";

export async function seedIfEmpty(): Promise<string | null> {
  const count = await db.projects.count();
  if (count > 0) return null;

  const projectId = id("proj-");
  const now = Date.now();
  await db.projects.put({
    id: projectId,
    title: "Demo Novel",
    genre: "noir-ish",
    cast: [{ id: "a", name: "Mara" }, { id: "b", name: "Jules" }],
    themesRecent: ["neon rain"],
    sceneOrder: [],
    createdAt: now,
    updatedAt: now
  });

  const sceneId = id("scene-");
  await db.scenes.put({
    id: sceneId,
    projectId,
    title: "Scene 1",
    text: "",
    tags: { characters: [], locations: [], tones: [] },
    createdAt: now + 1,
    updatedAt: now + 1
  });

  const proj = await db.projects.get(projectId);
  if (proj) {
    await db.projects.put({ ...proj, sceneOrder: [sceneId], updatedAt: Date.now() });
  }

  return projectId;
}
