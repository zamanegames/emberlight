<h1 align="center">Oruun Sleeps: Emberlight</h1>

<p align="center"><b>A turn-based fantasy RPG for phones · Lantern Gothic pixel art · made by a director, ChatGPT (art) and Claude (code)</b></p>

<p align="center"><img src="art/showcase/v083-game.png" alt="The title screen, Emberfall by night, the cathedral of glass, a loading painting, and Nhal in her hall" width="100%"></p>
<p align="center"><sub>Playable browser prototype <b>v0.88</b> · 27 December 2026 · every picture on this page is from the game itself</sub></p>

<p align="center">
<a href="PROJECT_CONTEXT.md">Project brief</a> ·
<a href="game/">Play / code</a> ·
<a href="art/">Art</a> ·
<a href="docs/game-bible.md">Game bible</a> ·
<a href="game/CHANGELOG.md">What changed</a> ·
<a href="notes/QUESTIONS_AND_DECISIONS.md">Decisions &amp; open questions</a>
</p>

---

## The game in 30 seconds

> The gods sleep. Twelve demigods keep twelve seals on the Gate under the lake. Beat each one and **take what it fought with**. When the last seal breaks, face **Oruun, the Sleeper**, before his dream swallows the village of **Emberfall**.

| | |
|---|---|
| **You** | Explore a hand-made land, fight on a grid, collect loot, grow a talent web, bring a village back to life |
| **Classes** | Warrior (Heavy), Ranger (Pinning shot), Mage (Spellburst), mixing into Rogue, Battlemage and Sentinel on one talent web |
| **Fights** | Melee beats ranged, ranged beats magic, magic beats melee. Every big move is warned one turn before. Read the enemy and choose |
| **The one clock** | **The Stir** (0 to 100) rises every night and with every broken seal. At 100, Emberfall falls asleep |
| **The land** | 65 x 65 tiles: Emberfall in the south-west, Oruun in the far north-east, a land of its own for every demigod. Some lands are maps you enter; the Deep lies below. Quiet places nothing points to |
| **Look** | **Lantern Gothic**: flat top-down pixel art, slate roofs, warm windows, autumn trees, a creeping violet dream |
| **Size** | The free core game first: one map, 12 demigods, one last boss, about 3 to 4 hours. Three difficulties, no permadeath |
| **Plays on** | Phones, portrait, one thumb. Today in the browser |

## See it

**Oruun, the last fight.** He wakes in four stages, the sleeper, the blade, the storm and the burning glass, and the whole place changes with him. He weaves the tricks of all twelve demigods into his own.
<p align="center"><img src="art/showcase/v073-oruun.png" alt="The card before the fight, Oruun in four stages, and his end" width="100%"></p>

**Emberfall comes back.** It starts half empty. Every family you bring home restores a house; the next one waits in scaffolding.
<p align="center"><img src="art/showcase/v083-village.png" alt="Emberfall at the start, half way, full, and full by night" width="100%"></p>

**The demigods**, each in an arena of its own, with a trick you can turn against it.
<p align="center"><img src="art/showcase/v073-demigods.png" alt="Hob Mire, Brakka Thornhide, Skarn Stormcrow, Mother Silk and Nhal in their arenas" width="100%"></p>

**A land for each boss, redrawn in v0.88.**
<p align="center"><img src="art/showcase/v088-lands-1.png" alt="Mill Road, the Reed Marsh, the Ashlands, Huntsman's Mere, the Sunken Chapel, the Webwood, Stormcrow's Perch, the Rustfield" width="100%"></p>
<p align="center"><img src="art/showcase/v088-lands-2.png" alt="The Thornwood, Echo Quarry, the Rootwood, Oruun's Shore, the gate of glass, the Glass Fields, the cathedral" width="100%"></p>
<p align="center"><img src="art/showcase/v088-lands-night.png" alt="The lands by night and the two loading paintings" width="100%"></p>

**Four quiet places.** No quest leads here and nothing marks them; you find them by walking.
<p align="center"><img src="art/showcase/v069-quiet-places.png" alt="Pinefall and the room behind its waterfall, the Empty Landing at night, the Broken Court with nine lights, Orchard Spring after dark" width="100%"></p>

**The world remembers.** What you did in the orchard stands outside the inn the next morning. When Hob falls, his marsh sinks, and something old comes up.
<p align="center"><img src="art/showcase/v078-the-world-remembers.png" alt="A row of boots outside the inn, a pair full of apples under a tree, the marsh as Hob falls, and the old boat the morning after" width="100%"></p>

**Weather of their own:** mist at Pinefall, low sun at the spring, rain at the landing.
<p align="center"><img src="art/showcase/v070-weather.png" alt="Pinefall at dawn, Orchard Spring in low sun, the Empty Landing in the rain at night" width="100%"></p>

**The menus.**
<p align="center"><img src="art/showcase/v069-menus.png" alt="The village, the smith, the talent web, the Stir and the twelve seals" width="100%"></p>

## Where we are

**In the game and playable from start to finish:** the land and the Deep, all twelve demigods and Oruun, quests, loot, talents, the village, three classes with their own special attack, a title screen, music and sound. All large art is our own (batches 1 to 19B and 21, [`art/`](art/)).

| Lately | Version |
|---|---|
| Emberfall's square is clear, with room for everyone | v0.83 |
| Lands you enter: the Glass Fields and their cathedral are maps of their own | v0.82 |
| The new world: every demigod has a land of its own, Emberfall and Oruun stand at opposite ends, and meeting a boss is an event | v0.81 |
| The magnifying glass shows half again as much of the land | v0.80 |
| Monsters that call for help really get it: finish the caller, or fight both | v0.79 |
| The world remembers: boots outside the inn after the orchard; Hob's marsh sinks and shows an old boat | v0.78 |
| Pin a quest, and the line on the map leads you to its next step | v0.77 |
| Keepsakes: two rare finds for each class that make its special better | v0.76 |
| Protect the mill from the moths at dusk; a quest with a choice | v0.75 |
| The last seals hold the Stir: the end is the tensest part | v0.74 |
| Oruun drawn for his own fight; the demigods at map size | v0.73 |
| Emberfall's own houses: abandoned, under repair, restored | v0.72 |
| Oruun's arena made new: one Oruun, on a bed floating over a whirlpool | v0.71 |
| Weather at the quiet places; whatever covers the hero fades | v0.70 |
| Stories, and small sounds, at the four quiet places | v0.69 |
| The map grew to 65 x 65 | v0.67 |

| Next | Who |
|---|---|
| **Batch 20, Emberfall, a living settlement:** roofs and character for each house, night light, things that belong to each home, the watermill, everyday life ([what the game expects](docs/next-art-order.md)) | Art department, in production |
| A full test of the new world; then one trick per monster and second looks at three tempers | Daily run |
| **Batch 22**, the lands redrawn, is in the game (v0.88) and waits for the director's review. **Then batch 24:** the Glass Fields complete, then a way in and a loading painting for every other land ([order](docs/next-art-order.md)) | Art department |
| The next land you enter | Development |
| A check on a real phone | Director |

**Tested:** every version with bots that play whole games and in a phone-sized browser. The new world passed the full test on 27 December (24 of 24 games won), v0.85 (a stronger Pinning shot for the Ranger), v0.86 (longer walks with one tap), v0.87 (a small bonus for completed lands) and v0.88 (the lands redrawn) the quick one and 24 games each. **Not tested:** nothing since v0.43 has been checked on a real phone. There is no deadline; we make this for fun.

## Play it

Download the repository, then:

```
cd game
python3 -m http.server
```

Open `http://localhost:8000` in a phone-sized window (390 x 800). It needs internet for three.js.

## Who does what

```mermaid
flowchart TB
    D["🎬 <b>Director</b><br/>decides · a handover sent is approved"]
    GM["💻 <b>Game Master</b> · Claude, main chat<br/>builds what is asked · puts art in<br/><i>keeps this repository</i>"]
    DR["🔧 <b>Daily run</b> · Claude, scheduled<br/>tests, fixes, builds one job"]
    WR["📋 <b>Weekly review</b> · Claude, scheduled<br/>tests on its own, reviews, plans"]
    G["🎨 <b>Art department</b> · ChatGPT<br/>designs and draws"]
    GA["🖌️ <b>Art Development</b> · ChatGPT, scheduled<br/>helps the art department"]
    CR["🔍 <b>Game Audit</b> · ChatGPT, scheduled<br/>reads the code, finds faults, recommends"]
    R[("📦 <b>This repository</b>")]
    D <--> GM
    D <--> G
    GA --> G
    G -- "one file, via the director" --> GM
    CR -- "findings, via the director" --> GM
    DR -- "new version of the live game" --> GM
    WR -- "plan and questions" --> GM
    GM -- "saves everything" --> R
    G <-- "ideas board" --> R
    R -. "read by all" .-> CR
    R -. "read by all" .-> GA
```

**How art gets in:** the art department draws a whole section and packs it into one file (pictures, sizes, message). The director passes it on, which is the approval. Claude checks it, saves the original unchanged in [`art/source/`](art/source/), builds it into the game, tests it, and writes a report in [`art/`](art/). The rules are in [`AI_WORKFLOW.md`](AI_WORKFLOW.md) and [`docs/art-technical-spec.md`](docs/art-technical-spec.md).

## What's where

| I want to… | Go to |
|---|---|
| Understand the game | [`PROJECT_CONTEXT.md`](PROJECT_CONTEXT.md), then [`docs/game-bible.md`](docs/game-bible.md) (every rule, number and line of text) |
| Work on the code | [`game/README.md`](game/README.md) and [`game/DEV_NOTES.md`](game/DEV_NOTES.md) |
| Draw for it | [`docs/next-art-order.md`](docs/next-art-order.md), [`docs/art-technical-spec.md`](docs/art-technical-spec.md), and the latest report in [`art/`](art/) |
| Review the code | [`docs/code-review-guide.md`](docs/code-review-guide.md); earlier findings in [`notes/CODE_REVIEWS.md`](notes/CODE_REVIEWS.md) |
| See what changed | [`game/CHANGELOG.md`](game/CHANGELOG.md), [`notes/DAILY_LOG.md`](notes/DAILY_LOG.md) |
| See where things stand today | [`notes/think-tank/`](notes/think-tank/README.md) |
| See the plan and the scores | [`notes/WEEKLY_REVIEWS.md`](notes/WEEKLY_REVIEWS.md) |
| See what the two assistants propose | [`ideas/`](ideas/README.md) |
| See what is decided and what is open | [`notes/QUESTIONS_AND_DECISIONS.md`](notes/QUESTIONS_AND_DECISIONS.md) |

## Licences

What you see is our own art, made for this game by ChatGPT. The game still ships some free third-party pixel art (LPC): soft ground under our own tiles, and older drawings that only show if one of ours fails to load. Every third-party piece is credited in [`game/px/CREDITS.txt`](game/px/CREDITS.txt), and the credits must stay with the game. The few that are CC-BY-SA / GPL only (the old graves, statues and campfire sheet) must be gone before any app-store release.

**This repository is public.** Never put passwords, keys, other credentials or anything personal here.
