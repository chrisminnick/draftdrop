# NovelToy — Writing-as-Play Game (MERN)

_Last updated: 2026-01-02 (America/Los_Angeles)_

## 1) What we’re building (and why)

### The idea

A “Guitar Hero for writing novels,” but without gamification clutter. The game should be **fun to play** and should **produce real draft material**. Players end up with a novel draft because play continuously generates text they can assemble into scenes.

### The problem it solves

Many people believe they can write a book, but don’t take the steps. Traditional tools feel like work. This project uses **playful, creativity-forward activities** that still count as legitimate writing. The philosophy is:

- **You can’t edit what doesn’t exist.**
- **Writing anything is better than writing nothing.**
- **Make it easy to generate raw material, then fix it later.**

### What it is NOT

- Not a quests/costumes/prizes/streaks gamification site.
- Not a “write the novel for me” AI generator.
- Not a productivity tracker disguised as a game.

---

## 2) Product principles (non-negotiables)

1. **Play produces prose**  
   Every minute of play creates text or text components that can land in the manuscript.

2. **No fake progression**  
   The only meaningful progress is **more story on the page**.

3. **Write first, judge later**  
   The game never blocks the player for quality.

4. **Frictionless capture**  
   Any generated output becomes an **Inbox card** that can be moved into the novel quickly.

5. **Local-first feel**  
   The core play loop must stay responsive even with bad/no network.

---

## 3) Core experience & UI structure

### Minimal flow

1. Pick a **scene slot** (or “Free Play”).
2. Play a **mini-game** for 2–8 minutes.
3. Output goes to **Inbox** as cards (raw text + fragments).
4. Drag/insert cards from Inbox into scenes (manuscript).
5. Repeat.

### Screens (v1)

- **Project Picker**: open/create project.
- **New Project**: minimal setup (title/genre optional; two characters required).
- **Play**: choose scene target + play a mini-game; output becomes cards.
- **Write**: scene list + editor; insert cards into scenes (Inbox integration planned next).

### Primary objects

- **Project**: novel container (cast, theme history, scene order).
- **Scene**: ordered list item with text.
- **Card**: generated output from a mini-game (Inbox item).

---

## 4) The 5 mini-games (v1 set)

> The v1 goal: five mini-games that reliably generate pasteable draft material.

### (1) Falling Words (implemented in repo)

**Purpose:** raw momentum, imagery, surprising phrasing  
**Play:** words fall; you type to capture. Captured words build a stream.  
**Controls:** theme input, mode toggle (Loose / Light stitch), start/end/reset  
**Output:**

- Stream card: raw token stream + optional “light stitched” paragraph
- WordCluster card: top 20 captured words

### (2) Dialogue Duel (planned)

**Purpose:** character voice + conflict  
**Play:** alternating dialogue lines between two characters; occasional “pressure prompts.”  
**Output:** dialogue block card (pasteable into a scene)

### (3) Cut-Up Lab (planned, Burroughs-style)

**Purpose:** surprise + new phrasing  
**Play:** take source text (scene text or a card), slice into chunks, reorder like tiles, optionally “twist.”  
**Output:** remixed paragraph card + “keeper line” cards

### (4) Scene Smash (planned)

**Purpose:** plot momentum without outlining  
**Play:** 5 beat cards (Arrival, Pressure, Reveal, Choice, Exit). Write 1–3 sentences each.  
**Output:** skeleton card (a scene scaffold)

### (5) Sensory Spark (planned)

**Purpose:** texture/setting that makes scenes readable  
**Play:** deal texture/sound/smell/temperature prompt; write 4 quick lines.  
**Output:** setting paragraph card

---

## 5) “Cards to Manuscript” mechanics (critical UX)

### Inbox card behaviors (v1 target)

- Cards appear instantly after play.
- One-click actions:
  - **Send to Scene** (append)
  - **Insert at Cursor** (when editor focused)
  - **Pin**
  - **Tag** (character/location/tone/theme)
  - **Mark used** (never delete by default; “used” is just a state)

### v1 repo status

- Cards are generated and stored locally (IndexedDB).
- Write page exists with scene editor.
- **✅ IMPLEMENTED: Inbox UI with full insert-at-cursor functionality**

**New Features (Milestone A - COMPLETE):**

- **InboxDrawer Component**: Sliding drawer with card list, filter tabs (All/Pinned/Unused/Used)
- **Card Actions**: Pin/unpin, insert at cursor, append to scene, edit tags
- **Tag Management**: Edit theme, characters, location, and tone tags inline
- **Smart Status**: Cards automatically marked as "used" when inserted
- **Visual Feedback**: Inbox badge shows unread count, success notifications after game sessions
- **Cursor Position**: Insert content at exact textarea cursor position or append to end

---

## 6) Architecture (MERN, local-first)

### Why MERN

- React client handles high-frequency play input (smooth, responsive).
- Node/Express backend supports auth, persistence, sync, export (later).
- MongoDB fits flexible card/session schemas.

### Local-first approach

- **Client is the source of truth during play**.
- Persist immediately to IndexedDB (Dexie).
- Server sync can be added once UX is validated.

---

## 7) Data model (canonical fields)

### Project

- id, title, genre
- cast: [{ id, name }]
- themesRecent: string[]
- sceneOrder: string[]
- createdAt, updatedAt

### Scene

- id, projectId
- title (optional)
- text
- tags: { characters[], locations[], tones[] }
- createdAt, updatedAt

### Card

- id, projectId
- type: stream | dialogue | remix | skeleton | setting | line | wordCluster
- content: string
- contentMeta: { words?: string[], stitched?: string }
- source: { gameType, sessionId }
- tags: { characters?, location?, tone?, theme? }
- status: inbox | pinned | used
- createdAt

---

## 8) Monorepo status (what exists today)

### Repo structure

```
noveltoy/
  client/   (Vite + React)
  server/   (Express + Mongo + JWT)
  shared/   (zod schemas/types)
  package.json (workspaces + concurrently dev)
  README.md
```

### Client (implemented)

- Vite + React + React Router
- Zustand store
- IndexedDB via Dexie
- Pages:
  - ProjectPickerPage
  - NewProjectPage
  - PlayPage (Falling Words)
  - WritePage (scene editor)
- Seed logic creates a demo project locally on first run
- Games:
  - FallingWordsGame (playable) + word packs + light stitch

### Server (implemented)

- Express API with:
  - JWT auth routes: `/auth/register`, `/auth/login`, `/auth/me`
  - Project routes: `/projects`
  - Scene routes: `/scenes`
  - Card routes: `/cards`
- Mongo models: User, Project, Scene, Card
- CORS configured for client origin
- Note: current client uses local storage only; server is ready for later sync

### Shared (implemented)

- Zod schema/types for Card

---

## 9) Running the monorepo

### Prereqs

- Node 18+ (or 20+)
- MongoDB running locally

### Install

```bash
npm install
```

### Server env

Create `server/.env`:

```bash
MONGO_URL=mongodb://localhost:27017/noveltoy
JWT_SECRET=dev-secret-change-me
CLIENT_ORIGIN=http://localhost:5173
PORT=4000
```

### Dev

```bash
npm run dev
```

- Server health: `http://localhost:4000/health`
- Client: `http://localhost:5173`

---

## 10) Immediate next work for the dev team (recommended order)

### Milestone A — Inbox UI + insert into scene (✅ COMPLETED)

1. ✅ Build `InboxDrawer`:
   - list cards by newest
   - pin/unpin
   - filter (All / Pinned / Unused / Used)
   - tag edit (theme, character, location, tone)
2. ✅ Wire "Send to Scene (append)" and "Insert at Cursor"
3. ✅ Mark cards as `used` when inserted (don't remove)

**Acceptance criteria: MET**

- After a Falling Words session, player can move output into Scene 1 in under 5 seconds.
- Complete workflow: Play → notification → "Go to Write" → Inbox → "Insert at Cursor"

**What was built:**

- Full-featured `InboxDrawer` component with sliding drawer animation
- Extended Zustand store with: `toggleCardPin`, `markCardUsed`, `updateCardTags`, `insertCardIntoScene`, `appendCardToScene`
- Inbox button with unread badge in Write page and Play page
- Card type icons, content previews, tag display and editing
- Insert at exact cursor position or append to scene end
- Auto-mark cards as "used" when inserted
- Success notifications after game sessions

### Milestone B — Dialogue Duel mini-game

- Implement simple alternating-turn UI
- Pressure prompts deck (small list)
- Output a formatted dialogue card

### Milestone C — Expand play variety

- Cut-Up Lab (tile-based reorder)
- Scene Smash (beat cards)
- Sensory Spark (prompt dealer)

### Milestone D — Export (v1)

- Add client-side export to `.txt` (concatenate scenes in order)
- Later: server export endpoint and `.docx`

### Milestone E — Sync (optional, only after UX works)

- Client → server sync for projects/scenes/cards
- Conflict strategy: last-write-wins per document for v1

---

## 11) Notes on feel (important for implementation)

- No hard failure states.
- Generous input handling (especially Falling Words).
- Keep UI calm and minimal; make the “toy” the fun part.
- Optimize for “I played for 10 minutes and I have stuff to paste into my book.”

---

## 12) Deliverables summary

- **Playable prototype** with Falling Words generating draft material into persistent local storage.
- **Monorepo** with server groundwork for auth + persistence.
- **Clear v1 roadmap**: Inbox → card insertion → additional mini-games → export → optional sync.
