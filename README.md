# DraftDrop (MERN prototype)

Local-first React mini-game prototype for generating novel draft material.

**✨ NEW: Milestone A Complete - Inbox UI + Insert Functionality**

## What's New

### Inbox Drawer (Milestone A - Complete)

- **Slide-out drawer** with full card management
- **Filter tabs**: All / Pinned / Unused / Used
- **Card actions**: Pin, Insert at Cursor, Append to Scene
- **Tag editor**: Edit theme, characters, location, tone inline
- **Auto-status**: Cards marked as "used" when inserted
- **Visual feedback**: Inbox badge with unread count, success notifications
- **Smart insertion**: Insert at exact cursor position or append to scene

### Enhanced Workflow

1. Play Falling Words → capture words
2. End session → cards auto-saved to Inbox
3. Success notification appears
4. Navigate to Write page
5. Open Inbox drawer (shows unread badge)
6. Click "Insert at Cursor" or "Append to Scene"
7. Content appears in scene editor
8. Card marked as "used" ✓

**Time to insert cards: < 5 seconds** (target met!)

## Prereqs

- Node 18+ (or 20+)
- MongoDB running locally

## Setup

```bash
npm install
```

## Configure server env

Create `server/.env`:

```bash
MONGO_URL=mongodb://localhost:27017/noveltoy
JWT_SECRET=dev-secret-change-me
CLIENT_ORIGIN=http://localhost:5173
PORT=4000
```

## Run dev

```bash
npm run dev
```

- Server: http://localhost:4000/health
- Client: http://localhost:5173

## What’s included

### Core Features (Implemented)

- **Play Page**: Falling Words mini-game with theme selection
- **Write Page**: Scene editor with sidebar navigation
- **Inbox System**: Full card management with drawer UI
- **Local Storage**: IndexedDB via Dexie for instant persistence
- **Card Types**: Stream cards (stitched prose) + Word Cluster cards
- **Scene Management**: Create new scenes, edit text, word count tracking

### Backend (Ready for sync)

- Express + Mongo + JWT auth (minimal)
- Mongo models: User, Project, Scene, Card
- API routes: /auth, /projects, /scenes, /cards
- CORS configured for client origin

### Current State

- ✅ Falling Words game (playable)
- ✅ Inbox drawer with filters
- ✅ Insert at cursor / append to scene
- ✅ Pin/unpin cards
- ✅ Tag management
- ✅ Success notifications
- ✅ Scene creation
- ⏳ Server sync (next milestone)
- ⏳ Additional mini-games (Dialogue Duel, Cut-Up Lab, etc.)

## What’s next (suggested)

- **Milestone B**: Dialogue Duel mini-game (character voice + conflict)
- **Milestone C**: Additional games (Cut-Up Lab, Scene Smash, Sensory Spark)
- **Milestone D**: Export to .txt / .docx
- **Milestone E**: Server sync (optional, after UX validation)
