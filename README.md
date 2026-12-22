<p align="center"><img src="art/showcase/game-v041.png" alt="Oruun Sleeps on a phone (historical v0.41 screens): title screen, Emberfall village, a champion fight and a fight on the map" width="100%"></p>
<p align="center"><sub>Historical screens from v0.41; the game has changed since.</sub></p>

<h1 align="center">Oruun Sleeps: Emberlight</h1>

<p align="center"><b>A turn-based fantasy RPG for phones · Lantern Gothic pixel art · built by a director, ChatGPT (art) and Claude (code)</b></p>

<p align="center">
<a href="PROJECT_CONTEXT.md">Project brief</a> ·
<a href="game/">Play / code</a> ·
<a href="art/">Art</a> ·
<a href="docs/game-bible.md">Game bible</a> ·
<a href="notes/DAILY_LOG.md">Daily log</a> ·
<a href="notes/WEEKLY_REVIEWS.md">Weekly reviews</a> ·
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
| **Scope** | The free core game first: one valley (Emberlight), 12 demigods, one main boss. About 3 to 4 hours, three difficulties, no permadeath |
| **Stage** | Playable browser prototype, **v0.45** (22 December 2026). No deadline |

## Where we are now (22 December 2026, v0.45)

| Area | Status |
|---|---|
| Valley, 12 demigods and Oruun, quests, loot, talents, village | ✅ Playable, improved by daily development runs |
| Surface map and surface fights in pixel art | ✅ Done |
| Our own art: cottage, trees, 12 weapons (batch 1) | ✅ In the game |
| Our own art: monsters, champions, quest bosses, village buildings, deep floor and walls, icons, title, Mothling flutter (batches 02 and 03) | ✅ Approved and in the game ([02](art/batch-02-integration.md), [03](art/batch-03-integration.md)) |
| Our own art: villagers, interface frames, meters, icons, cave floor edges (batch 04) | ✅ In the game ([04](art/batch-04-integration.md)) |
| Movement and Deep scenery (batch 05): villager and monster idles, Mothling attack and hurt, deep props, stairs, moss, wall corners | 🟡 In the game, not yet play-tested ([05](art/batch-05-integration.md)) |
| Male Warrior, ground, water, bridge, shore details, villager walks (batch 06) | 🟡 In the game, not yet play-tested ([06](art/batch-06-integration.md)) |
| Class special attacks | 🟡 Warrior's Heavy done; Ranger skills and Mage area spells next |
| Demigod counter-moves and a much harder Oruun | ⏳ This week's plan |
| Deep and champion dens in flat pixel art (batch 07) | 🟡 In the game, not yet play-tested ([07](art/batch-07-integration.md)) |
| Demigod arenas in flat pixel art | ⏳ Still the older 3D view (Oruun's Bed has its own pixel view) |
| Other five hero variants and remaining scenery in our own art | ⏳ After feedback on the male Warrior |
| Demigods in our own art | ⏳ Not started |

**Next art:** batch 08 is being drawn by ChatGPT: demigods (starting with Vessa, Hob and Cinder), fight effects, monster attack and hurt frames, and remaining stand-in scenery and village pieces.

**Not verified:** v0.45 has had build checks only; the daily and weekly runs test it. It has not been checked on a real phone.

<p align="center"><img src="art/screenshots/batch-04-in-game.png" alt="Version 0.42: the village, the deep and a fight with the new art" width="100%"></p>
<p align="center"><sub>Version 0.42. There are no screenshots of v0.43 to v0.45 yet.</sub></p>

## The art

<p align="center"><img src="art/showcase/batch-02-03-gallery.png" alt="Monsters, champions, quest bosses and village buildings, shown at 2x" width="100%"></p>

Designed by ChatGPT, approved by the director, built in by Claude. Originals are in [`art/source/`](art/source/); the whole art record is in [`art/`](art/).

## Who does what

```mermaid
flowchart TB
    D["🎬 <b>Director</b><br/>direction · a handover sent is approved"]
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
    C2 --> C3["5 · Built into the game,<br/>build-checked"]
    C3 --> C4["6 · Integration report;<br/>daily and weekly runs test<br/>art/"]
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
| Play it | Download the repository, run `python3 -m http.server` inside `game/`, open `http://localhost:8000` in a phone-size window (needs internet for three.js) |
| Make art for it | [`docs/art-brief-for-chatgpt.md`](docs/art-brief-for-chatgpt.md) and [`docs/art-technical-spec.md`](docs/art-technical-spec.md), then the latest report in [`art/`](art/) |
| See what changed recently | [`notes/DAILY_LOG.md`](notes/DAILY_LOG.md), [`game/CHANGELOG.md`](game/CHANGELOG.md) |
| See the plan and how the game scores | [`notes/WEEKLY_REVIEWS.md`](notes/WEEKLY_REVIEWS.md) |
| See what's decided and what's open | [`notes/QUESTIONS_AND_DECISIONS.md`](notes/QUESTIONS_AND_DECISIONS.md) |
| Work on the code | [`game/README.md`](game/README.md) |

## Notes and rules

- Add a dated entry to `notes/DAILY_LOG.md` after meaningful work; a weekly summary goes to `notes/WEEKLY_REVIEWS.md`.
- Questions stay **Open** until the director answers; only the director's answers count as decisions. New ideas are labelled **proposal**.
- Keep durable facts and current priorities in `PROJECT_CONTEXT.md`.

## Licences

The game mixes our own art (ChatGPT's batches, made for this game) with free third-party pixel art (LPC) for the other five hero variants and some scenery until our own replaces it. Every third-party piece is credited in [`game/px/CREDITS.txt`](game/px/CREDITS.txt); the credits must stay with the game. Some stand-ins (the mage's robe and long hair, graves, statues, campfire) are CC-BY-SA / GPL only and are marked to be replaced before any app-store release.

**Visibility:** this repository is **public** (checked 2026-12-22): anyone can read it. Never put passwords, keys, other credentials or anything personal here.
