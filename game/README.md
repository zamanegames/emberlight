# Oruun Sleeps: Emberlight, the game code

A browser game for phones in portrait (HTML, CSS and JavaScript, three.js r128 from a CDN). This folder is the working build, the same version as the live game (see the last line of `CHANGELOG.md`).

| Path | What |
|---|---|
| `index.html`, `art-load.js`, `game.js` | The built game. `art-load.js` loads `px/art/`, then `game.js`. Serve the folder over a local web server (`python3 -m http.server`): opening the file directly can block the art. |
| `px/art/` | ChatGPT's approved drawings, batches 02 and 03. |
| `px/title/` | ChatGPT's title screen picture and logo. |
| `px/slots/`, `art-list.js` | Drawings added by slot with `tools/dropart.py`: heroes, demigods, arenas, Oruun, icons (batches 12 to 15, with later additions). |
| `px/amb15.png`, `px/b16.png`, `px/b17.png`, `px/b18.png` | One sheet a batch since batch 15: ambient life, the 65 x 65 map, the four quiet places, weather. |
| `px/b19b.png`, `px/b19a.png`, `px/b19.png` | Emberfall's houses; the demigods at map size; Oruun's last fight. |
| `px/b6-small.png` | 49 small batch 06 pictures packed into one. |
| `px/b11/`, `px/fx13.png` | The walnut and brass interface (batch 11) and the fight effects (batch 13). |
| `px/b21.png`, `px/lands002.png`, `px/b25a.png`, `px/b25b.png` | What the world remembers; the lands; the talent tree; Rogue, Battlemage and Sentinel. |
| `px/b9/` | ChatGPT's batch 09 (flat arenas for Vessa, Hob and Cinder, their features, the redrawn hedge). |
| `px/b8/` | ChatGPT's batch 08 (Vessa, Hob, Cinder, fight effects, monster attacks, scenery, landmarks). |
| `px/b7/` | ChatGPT's batch 07 (the Deep and champion dens). |
| `px/b6/` | ChatGPT's batch 06 (male Warrior, ground, water, bridge, shore details, villager walks). |
| `px/b5/` | ChatGPT's batch 05 (movement, deep scenery, mobile title). |
| `px/b4/`, `art-ui.js` | ChatGPT's batch 04 and the code that puts it on screen. |
| `px/` | Pixel art used by the surface view: `emberfall.png` (our own Lantern Gothic art, batch 1) the weapon drawings (`h_*`, `wi_*`) and free LPC stand-in sheets, with `px/CREDITS.txt` (credits must ship with the game). |
| `src/` | Source modules. `build.py` joins them into `game.js` (the order stands there), slots `px.js` into `world.js` and `menus.css` into the page. `talents.js` and `art25.js` are made by `mktalents.py` and `mkart25.py`: never edit them by hand. |
| `tools/` | Build and tests: `build.py`, `bible.js` (exports the game bible), `sim.js` (bots that play whole games), `fights.js`, `smoke.py` (Playwright smoke test), `firstplay.py`, `menus.py` (taps through every menu), `placecheck.py` (the four quiet places), `check-tree.py` (every talent and move), `showcase.py` (the pictures in the README), `landgen_glass.py` (draws the maps of the Glass Fields), `check.sh` (all of them with one command), `pxshot.py` (screenshots of the pixel-art view). |
| `DEV_NOTES.md`, `CHANGELOG.md` | The developer notes and the change history. |

## Build and test

Copy `src/*`, `tools/*` and `px/` into one empty folder, then:

```
npm i three@0.128.0
pip install playwright --break-system-packages
python3 build.py
node --check game.js
bash check.sh quick   # about 1 minute, plays no games; "full" only when the director asks
```

## How it draws

- Everything is drawn by **PX** (`src/px.js`), a flat top-down pixel-art view: the surface, the Deep, the champion dens, all twelve demigod arenas and Oruun's Bed.
- The older 3D view in `src/world.js` is only a fallback when art fails to load. `window.NOPX=1` shows the old 3D surface.

## Art licence status

Our own art (from ChatGPT, see `../art/`) is ours to use: `px/emberfall.png`, `px/art/`, `px/b4/` to `px/b11/`, `px/slots/`, `px/fx13.png`, `px/b16.png` to `px/b25b.png`, `px/lands002.png` and the weapon drawings.

What is left of the free LPC scenery is listed with its licence in `px/CREDITS.txt`, which must ship with the game. The LPC heroes were removed in v0.57.
