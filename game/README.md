# Oruun Sleeps: Emberlight, the game code

A browser game for phones in portrait (HTML, CSS and JavaScript, three.js r128 from a CDN). This folder is a snapshot of the working build from **22 Dec 2026** (prototype v0.49, with ChatGPT's art batches 1 to 9 and the new title screen).

| Path | What |
|---|---|
| `index.html`, `art-load.js`, `game.js` | The built game. `art-load.js` loads `px/art/`, then `game.js`. Serve the folder over a local web server (`python3 -m http.server`): opening the file directly can block the art. |
| `px/art/` | ChatGPT's approved drawings, batches 02 and 03. |
| `px/title/` | ChatGPT's title screen picture and logo. |
| `px/slots/`, `art-list.js` | New drawings added by slot with `tools/dropart.py` (Warrior and Ranger women, Pinning shot icon). |
| `px/b9/` | ChatGPT's batch 09 (flat arenas for Vessa, Hob and Cinder, their features, the redrawn hedge). |
| `px/b8/` | ChatGPT's batch 08 (Vessa, Hob, Cinder, fight effects, monster attacks, scenery, landmarks). |
| `px/b7/` | ChatGPT's batch 07 (the Deep and champion dens). |
| `px/b6/` | ChatGPT's batch 06 (male Warrior, ground, water, bridge, shore details, villager walks). |
| `px/b5/` | ChatGPT's batch 05 (movement, deep scenery, mobile title). |
| `px/b4/`, `art-ui.js` | ChatGPT's batch 04 and the code that puts it on screen. |
| `px/` | Pixel art used by the surface view: `emberfall.png` (our own Lantern Gothic art, batch 1) the weapon drawings (`h_*`, `wi_*`) and free LPC stand-in sheets, with `px/CREDITS.txt` (credits must ship with the game). |
| `src/` | Source modules. `build.py` joins them into `game.js` in this order: head, mapdata, arenas, art, art2, logic, people, foes, finds, classes, journal, world. `build.py` slots `px.js` into `world.js`. |
| `tools/` | Build and tests: `build.py`, `bible.js` (exports the game bible), `sim.js` (bots that play whole games), `fights.js`, `smoke.py` (Playwright smoke test), `firstplay.py`, `pxshot.py` (screenshots of the pixel-art view). |
| `DEV_NOTES.md`, `CHANGELOG.md` | The developer notes and the change history. |

## Build and test

Copy `src/*`, `tools/*` and `px/` into one empty folder, then:

```
npm i three@0.128.0
pip install playwright --break-system-packages
python3 build.py
node --check game.js
node sim.js 2 && node fights.js 2 && python3 smoke.py
python3 pxshot.py shots/px
```

## How it draws (22 Dec 2026)

- The **surface map** and **fights on the surface** are drawn by **PX**, a flat top-down 2D pixel-art view (32 px tiles, 64 px character frames, light and fog in code).
- The **deep**, the **six champion dens** (v0.45, batch 07) and the arenas of **Vessa, Hob and Cinder** (v0.47, batch 09) are drawn by PX too, with the 3D view as fallback if art is missing. The **other demigod arenas** still use the older 3D view; Oruun's Bed has its own flat pixel view (V2).
- `window.NOPX=1` shows the old 3D surface for comparison.

## Art licence status

The male Warrior is our own art (batch 06). Our own art (`px/emberfall.png`, `px/art/`, `px/b4/` to `px/b8/`, the weapon drawings; from ChatGPT, see `../art/`) is ours to use.

All scenery (ground, trees, plants, rocks, mushrooms, houses) and the archer hero from LPC are usable commercially, including on app stores, with credit (OGA-BY 3.0). The axe, the mage's robe and long hair, and the graves, statues and campfire are CC-BY-SA 3.0 / GPL 3.0 only, and are marked to be replaced before an app-store release (see Open questions in `notes/QUESTIONS_AND_DECISIONS.md`).
