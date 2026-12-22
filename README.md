<p align="center"><img src="art/showcase/banner.png" alt="Oruun Sleeps: Emberfall by day, at night, and a fight on the map" width="100%"></p>

<h1 align="center">Oruun Sleeps: Emberlight</h1>

<p align="center"><b>A turn-based fantasy RPG for phones · Lantern Gothic pixel art · built by a director, ChatGPT (art) and Claude (code)</b></p>

<p align="center">
<a href="PROJECT_CONTEXT.md">Project brief</a> ·
<a href="game/">Play / code</a> ·
<a href="art/">Art</a> ·
<a href="docs/game-bible.md">Game bible</a> ·
<a href="notes/DAILY_LOG.md">Daily log</a> ·
<a href="notes/QUESTIONS_AND_DECISIONS.md">Decisions &amp; open questions</a>
</p>

---

## The game in 30 seconds

> The gods sleep. Twelve demigods keep twelve seals on the Gate under the lake. Beat each one and **take what it fought with**. When the last seal breaks, face **Oruun, the Sleeper**, before his dream swallows the village of **Emberfall**.

| | |
|---|---|
| **Genre** | Turn-based fantasy RPG: explore a hand-made valley, tactical fights on a grid, loot, a talent web, a village to rebuild |
| **Platform** | Phones, portrait, one thumb. Currently a browser prototype |
| **The one clock** | **The Stir** (0 to 100) rises every night and with every broken seal. At 100, Emberfall falls asleep |
| **Fights** | Melee beats ranged, ranged beats magic, magic beats melee. Damage types against monster bodies; read the enemy and choose |
| **Classes** | Warrior (axe), Ranger (bow), Mage (staff), blending into Rogue, Battlemage and Sentinel on one talent web |
| **Look** | **Lantern Gothic**: flat top-down pixel art, slate roofs, warm windows, autumn trees, a creeping violet dream |
| **Stage** | Prototype v0.41 with ChatGPT's art in the game (December 2026). No deadline |

## Where we are now

<p align="center"><img src="art/showcase/before-after.png" alt="Emberfall before and after the new art" width="80%"></p>

| Area | Status |
|---|---|
| Game rules, bosses, village, talents | ✅ Playable, improved by daily development runs |
| Surface map and fights in pixel art | ✅ Done (22 Dec 2026) |
| Our own art, batch 1: cottage, trees, Emberlight | ✅ In the game, **preliminary** ([report](art/emberfall-batch1-integration.md)) |
| Emberlight base, front-facing redraw | 🟡 Open ([Q4](notes/QUESTIONS_AND_DECISIONS.md)) |
| Weapons on the hero | ✅ Posed in every direction, with swing trails and staff glows ([weapon art spec](docs/weapon-art-spec.md)) |
| Weapon art (all 12, ChatGPT batch 1) | ✅ In the game: each weapon's own look in the hand and its own icon ([report](art/weapons-batch1-integration.md)) |
| ChatGPT art batches 02 and 03: monsters, champions, quest bosses, village buildings, deep floor and walls, icons, title, Mothling flutter | ✅ In the game, approved 22 Dec ([02](art/batch-02-integration.md), [03](art/batch-03-integration.md)) |
| Class special attacks (Warrior heavy, Ranger skills, Mage area spells) | ⏳ Decided, being built by the daily run |
| Way-up stairs, more animations, deep props | ⏳ Next art batch |
| People and demigods in our own art | ⏳ Later (heroes are still free stand-in art) |
| The underground and boss arenas | 🟡 New deep tiles in; still the older 3D view |

## The art so far

<p align="center"><img src="art/showcase/emberfall-batch1-gallery.png" alt="Batch 1 sprites at game size, shown at 3x" width="85%"></p>

Designed by ChatGPT, cut to game size and built in by Claude. Originals: [`art/source/emberfall/`](art/source/emberfall/) · game-size sprites: [`art/processed/emberfall/`](art/processed/emberfall/).

## Who does what

```mermaid
flowchart TB
    D["🎬 <b>Director</b><br/>direction · approves art"]
    G["🎨 <b>ChatGPT</b> · art department<br/>artwork · visual design · asset production"]
    C["💻 <b>Claude</b> · development department<br/>code · game design · asset integration · tests<br/><i>commits everything to this repo</i>"]
    R[("📦 <b>This repository</b><br/>code · art · notes")]
    D --> G
    D --> C
    G -- "art files + handover note<br/>(via the director)" --> C
    C -- "screenshots + integration report" --> G
    C -- "commits & pushes" --> R
    G -. "reads" .-> R
```

ChatGPT can read this repository but cannot write to it yet, so Claude commits for both. Claude's scheduled **daily** run improves the game and pushes a copy here; the **weekly** run reviews the week and records the plan.

## How new art gets into the game

```mermaid
flowchart LR
    A["1 · ChatGPT draws<br/>one object per image<br/>large, on magenta"] --> B["2 · Director passes<br/>the files to Claude"]
    B --> C1["3 · Claude commits<br/>originals to<br/>art/source/"]
    C1 --> C2["4 · Claude cuts them<br/>to game size<br/>art/processed/"]
    C2 --> C3["5 · Built into the game,<br/>tested"]
    C3 --> C4["6 · Screenshots +<br/>integration report<br/>art/"]
    C4 --> A
```

The rules for game-ready art (sizes, views, backgrounds) are in [`docs/art-technical-spec.md`](docs/art-technical-spec.md).

## What's where

```
emberlight/
├── README.md               ← you are here
├── PROJECT_CONTEXT.md      ← the game brief: pitch, pillars, constraints, current state
├── AI_WORKFLOW.md          ← how both assistants work, the art handover
├── CLAUDE.md, CHATGPT.md   ← each assistant's own instructions
├── game/                   ← the game: build, sources, tools, in-game art      → game/README.md
├── art/                    ← originals, game-size sprites, screenshots, reports → art/README.md
├── docs/                   ← game bible, art brief, art spec, reviews          → docs/README.md
└── notes/                  ← daily log, weekly reviews, questions & decisions
```

| I want to… | Go to |
|---|---|
| Understand the game | [`PROJECT_CONTEXT.md`](PROJECT_CONTEXT.md), then [`docs/game-bible.md`](docs/game-bible.md) |
| Play it | [`game/index.html`](game/index.html) (download `game/` and open it in a browser, phone-size window) |
| Make art for it | [`docs/art-brief-for-chatgpt.md`](docs/art-brief-for-chatgpt.md) and [`docs/art-technical-spec.md`](docs/art-technical-spec.md), then the latest report in [`art/`](art/) |
| See what changed recently | [`notes/DAILY_LOG.md`](notes/DAILY_LOG.md) |
| See what's decided and what's open | [`notes/QUESTIONS_AND_DECISIONS.md`](notes/QUESTIONS_AND_DECISIONS.md) |
| Work on the code | [`game/README.md`](game/README.md) |

## Notes and rules

- Add a dated entry to `notes/DAILY_LOG.md` after meaningful work; a weekly summary goes to `notes/WEEKLY_REVIEWS.md`.
- Questions stay **Open** until the director answers; only the director's answers count as decisions. New ideas are labelled **proposal**.
- Keep durable facts and current priorities in `PROJECT_CONTEXT.md`.

## Licences

The game's art is our own (ChatGPT's batches) plus free third-party pixel art (LPC) used as a stand-in until our own replaces it. Every third-party piece is credited in [`game/px/CREDITS.txt`](game/px/CREDITS.txt); the credits must stay with the game.

**Visibility:** this repository is **public** (checked 2026-12-22): anyone can read it. Never put passwords, keys, other credentials or anything personal here.
