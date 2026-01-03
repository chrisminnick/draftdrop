import { z } from "zod";

export const CardTypeSchema = z.enum([
  "stream",
  "dialogue",
  "remix",
  "skeleton",
  "setting",
  "line",
  "wordCluster"
]);

export type CardType = z.infer<typeof CardTypeSchema>;

export const CardSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  type: CardTypeSchema,
  content: z.string(),
  contentMeta: z
    .object({
      words: z.array(z.string()).optional(),
      stitched: z.string().optional()
    })
    .optional(),
  source: z.object({
    gameType: z.string(),
    sessionId: z.string()
  }),
  tags: z
    .object({
      characters: z.array(z.string()).optional(),
      location: z.string().optional(),
      tone: z.string().optional(),
      theme: z.string().optional()
    })
    .optional(),
  status: z.enum(["inbox", "pinned", "used"]).default("inbox"),
  createdAt: z.number()
});

export type Card = z.infer<typeof CardSchema>;
