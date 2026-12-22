# Project context

Update this page when durable project facts, priorities, or constraints change.
Use `TBD` where the team has not decided yet.

## Game at a glance

- **Working title:** Oruun Sleeps (first map: Emberlight)
- **One-sentence pitch:** The gods sleep; beat the twelve demigods who keep the seals on the Gate under the lake, take what each fought with, and face Oruun, the Sleeper, before his dream swallows the village of Emberfall.
- **Genre:** Turn-based fantasy RPG: exploration of a hand-made valley, tactical grid fights, loot, a talent web, a village to rebuild.
- **Target platforms:** Phones, portrait, one thumb. Currently a browser prototype.
- **Target audience:** TBD
- **Current development stage:** Browser prototype v0.41 (22 Dec 2026). Free core game first: one map, 12 demigods, one main boss. No deadline.

## Direction

- **Player experience:** Pokémon-style boss moments and type advantages, Into the Breach-style readable tactics, a living world like Stardew Valley. The first map takes about 3 to 4 hours. Difficulty: Gentle, Standard or Nightmare. No permadeath.
- **Core gameplay loop:** Explore the valley turn by turn, fight broods and demigods on the map grid, take a demigod's gift, rebuild Emberfall, and hold back the Stir (the one clock, 0 to 100: at 100 the village falls asleep).
- **Design pillars:** depth over breadth; one clock (the Stir); the style triangle (melee beats ranged beats magic beats melee) with damage types against monster bodies, never telling the player which style is best; "take what they fought with"; each class plays in its own way.
- **Visual direction:** **Lantern Gothic** (confirmed 2026-12-22): flat top-down 2D pixel art, 32 px tiles, dark slate and night blues, warm lamplight and lit windows, autumn trees, a violet dream. ChatGPT leads the art; Claude cuts and builds it in. In the game: ChatGPT's batches 1 to 3 and the weapons; people, ground and most scenery are still free LPC pixel art as a stand-in.
- **Tone and themes:** Quiet folk tale, melancholy but warm, dry humour. Short, odd, warm writing.

## Current priorities

1. Gameplay depth and variety (the daily and weekly development runs).
2. The new art: ChatGPT produces single assets on a flat magenta background; Claude cuts them into game sprites and builds them in.
3. Rolling the pixel-art view out from the surface to the deep and the boss arenas.

## Constraints and conventions

- **Technology / engine:** Browser (HTML, CSS, JavaScript), three.js r128 for the deep and arenas, 2D canvas for the surface. Engine choice for later stays open.
- **Known technical constraints:** 390 × 800 phone screen; the fight buttons Strike and Guard must always stay on screen; the soundtrack is approved and is not changed.
- **Art and asset constraints:** True pixel art; 32 × 32 tiles; characters in 64 × 64 frames (rows up, left, down, right); assets drawn in neutral daylight (light, shadows and night are added in code); transparent or #FF00FF background; only CC0, CC-BY, OGA-BY or our own art. Full spec: [`docs/art-technical-spec.md`](docs/art-technical-spec.md). Brief: [`docs/art-brief-for-chatgpt.md`](docs/art-brief-for-chatgpt.md).
- **Terminology / naming:** the Stir (steps: Quiet, Restless, Waking, Rising, Oruun stirs); Emberlights (lamps the hero lights); broods (monster families); demigods; the Hearth (Emberfall's village system). Full list: [`docs/game-bible.md`](docs/game-bible.md).

## Current state

- **Recently completed:** The pixel-art "new look" on the surface map and surface fights; the art brief and technical spec; ChatGPT's first art batch (cottage, trees, Emberlight) built into the game for review; weapons shown on the hero, with a body per class and per man/woman (all 22 Dec 2026).
- **Approved (22 Dec):** art batches 02 and 03 with the Mothling flutter, now in the game.
- **In progress:** the next art batch (front-facing Emberlight base, more tree shapes, more buildings and props); weapon art (icons and held weapons); class special attacks (daily development run).
- **Blocked:** None.
- **Next milestone:** Way-up stairs, Mothling attack and hurt, idle animations for other broods, deep props; then people and demigods (demigods not started).

## Canon and uncertainty

Treat recorded decisions as current canon unless they are explicitly reopened.
Label ideas that have not been approved as proposals, not facts. Record decisions
and their rationale in `notes/QUESTIONS_AND_DECISIONS.md`.
