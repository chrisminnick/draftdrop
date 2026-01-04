# DraftDrop - Quick Start Guide

## Overview

DraftDrop is a "Guitar Hero for writing novels" - a playful tool that generates real draft material through mini-games.

## The Workflow (5-second card insertion!)

### 1. Play Page

```
┌─────────────────────────────────────────────┐
│ Play    [Scene 1 ▼]    [Go to Write (2 new)]│
├─────────────────────────────────────────────┤
│                                             │
│  Theme: neon rain    Mode: Light stitch     │
│  [Start]  [Reset]                           │
│                                             │
│  ┌──────────────────────────────────┐      │
│  │     🎮 Falling Words Game        │      │
│  │                                  │      │
│  │    shadow     light     rain     │      │
│  │     door      glass     night    │      │
│  │                                  │      │
│  │  Type highlighted words ↑        │      │
│  └──────────────────────────────────┘      │
│                                             │
│  Captured: 45 words • Missed: 3             │
│  [End + Send to Inbox]                      │
└─────────────────────────────────────────────┘
```

**Actions:**

- Enter theme (e.g., "neon rain", "desert sunset")
- Choose mode (Loose or Light stitch)
- Click Start
- Type falling words to capture them
- Click "End + Send to Inbox" when done
- See success notification: "✓ 2 cards added to Inbox!"

### 2. Write Page with Inbox

```
┌──────────────┬──────────────────────────────┬────────────────┐
│ Write  Play  │  Scene 1          [📥 Inbox 2]│   [X] Close    │
├──────────────┼──────────────────────────────┤                │
│              │                              │ [All][Pinned]  │
│ ┏━━━━━━━━━━┓│  ┌────────────────────────┐ │ [Unused][Used] │
│ ┃ Scene 1  ┃│  │                        │ │                │
│ ┗━━━━━━━━━━┛│  │  Draft here...         │ │ ┌────────────┐│
│  52 words   │  │                        │ │ │📝 Stream   ││
│              │  │  The rain fell on the  │ │ │neon rain   ││
│ ┌──────────┐│  │  empty street...       │ │ │            ││
│ │ Scene 2  ││  │                        │ │ │Shadow fell ││
│ └──────────┘│  │                        │ │ │on empty... ││
│  23 words   │  │                        │ │ │            ││
│              │  │                        │ │ │[Insert] □  ││
│ ┌──────────┐│  └────────────────────────┘ │ └────────────┘│
│ │+ New     ││                              │                │
│ │  Scene   ││                              │ ┌────────────┐│
│ └──────────┘│                              │ │🔤 Words    ││
│              │                              │ │shadow,rain ││
│              │                              │ │light, door ││
└──────────────┴──────────────────────────────┴────────────────┘
```

**Actions:**

- Click "📥 Inbox" button (shows badge with count)
- See filtered cards:
  - **All** - Everything
  - **Pinned** - Important cards you pinned
  - **Unused** - Cards not yet inserted
  - **Used** - Cards already in scenes
- Click any card to:
  - **Insert at Cursor** - Adds content at your cursor position
  - **Append to Scene** - Adds to end of scene
  - **📌/📍** - Pin/unpin
  - **🏷️** - Edit tags
- Content appears in editor instantly
- Card marked as "used" ✓

### 3. Card Management

**Card Types:**

- 📝 **Stream** - Raw captured words (+ optional stitched paragraph)
- 🔤 **Word Cluster** - Top 20 most-used words from session
- 💬 **Dialogue** - (Future: Dialogue Duel game)
- 🔀 **Remix** - (Future: Cut-Up Lab game)
- 🦴 **Skeleton** - (Future: Scene Smash game)
- 🏞️ **Setting** - (Future: Sensory Spark game)

**Tag Editor:**

```
┌─────────────────────────────┐
│ 🎨 Theme: neon rain         │
│ 👤 Characters: Mara, Jules  │
│ 📍 Location: downtown       │
│ 🎭 Tone: noir               │
│ [Save Tags]                 │
└─────────────────────────────┘
```

## Key Features

### ✅ Implemented

- **Falling Words** - Fast-paced word capture game
- **Inbox System** - Full card management with drawer
- **Insert at Cursor** - Precise content placement
- **Pin Cards** - Keep important ones at hand
- **Tag Editor** - Organize by theme, character, location, tone
- **Status Tracking** - See what's used vs unused
- **Scene Creation** - Add new scenes on the fly
- **Success Notifications** - Visual feedback after play
- **Word Counts** - Track scene progress
- **Local Storage** - Everything saved automatically (IndexedDB)

### ⏳ Coming Soon

- Dialogue Duel mini-game
- Cut-Up Lab (Burroughs-style remixing)
- Scene Smash (plot structure tool)
- Sensory Spark (setting descriptions)
- Export to .txt / .docx
- Server sync (optional)

## Tips & Tricks

### For Best Results:

1. **Play in short bursts** - 2-8 minute sessions work best
2. **Use specific themes** - "midnight diner" beats "story"
3. **Try Light stitch mode** - Creates readable sentences
4. **Pin your favorites** - Important cards won't get buried
5. **Tag everything** - Makes finding cards later much easier
6. **Create scenes freely** - One scene per chapter or beat

### Workflow Patterns:

**Exploration Mode:**

- Free Play (no scene selected)
- Experiment with themes
- Pin interesting results
- Review later for scene ideas

**Focused Writing:**

- Select target scene
- Play with relevant theme
- Insert cards immediately
- Build scene incrementally

**Revision Pass:**

- Filter "unused" cards
- Review what wasn't used
- Insert missing pieces
- Mark everything as used

## Keyboard Shortcuts

- **Esc** - Stop Falling Words game
- **Enter** - Add period in Falling Words
- **Backspace** - Undo typing in Falling Words
- Click textarea, then type to position cursor for insertion

## Data & Privacy

- **All data stored locally** in your browser (IndexedDB)
- **No server required** to play and write
- **No account needed** for local use
- **Export coming soon** to save your work
- Server sync optional (future feature)

## Troubleshooting

**Cards not appearing?**

- Make sure you clicked "End + Send to Inbox"
- Check "All" filter tab in Inbox
- Cards appear instantly after game ends

**Insert not working?**

- Click in textarea first to set cursor position
- Or use "Append to Scene" to add at end
- Make sure a scene is selected in sidebar

**Can't find a card?**

- Try "All" filter first
- Check if it's marked as "used"
- Tags help organize - use them!

**Game feels too fast/slow?**

- Normal! Speed increases slightly as you play
- Miss a few words - that's okay
- Focus on rhythm, not perfection

## Philosophy

> **You can't edit what doesn't exist.** > **Writing anything is better than writing nothing.** > **Make it easy to generate raw material, then fix it later.**

DraftDrop is designed to:

- Make writing **fun** (not work)
- Generate **real output** (not just practice)
- Prevent **blank page syndrome**
- Encourage **momentum over perfection**
- Build **raw material** you can shape later

## What's Next?

Check the spec document for the full roadmap:

- More mini-games
- Export functionality
- Optional server sync
- Collaboration features (maybe!)

---

**Ready to play?**

1. `npm run dev` in terminal
2. Open http://localhost:5173
3. Click Play
4. Start capturing words!
5. Go to Write and see your prose appear

🎮 Have fun making something!
