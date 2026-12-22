# Art batch 02 (ChatGPT): preview report, 22 December 2026

**Status: preview only. Nothing approved, nothing released.** Built on v0.39; the live game has since moved to v0.40, so approved art must be wired onto v0.40 or newer.

- Art, unchanged PNGs: `art/source/batch-02/` (53 files)
- Preview loader: `art/batch-02-preview/b2.js` (needs small hooks in art.js, px.js, people.js and world.js that are not merged)
- Screenshots: `art/screenshots/batch-02-*.png`

**Results:** 31 tested in the preview, 2 imported but not seen on screen (coins, boots), 4 held for redraw (slate, fracture, wall, descent), 16 with no place in the game yet (mothling-folded, moss, cart, cocoon, roots, glass, health, helm, slash, crush, arrow, fire, water, air, earth, stir-study), 0 failed.

**Redraws, in order:** slate and fracture (seamless, no dashed edge); wall face and top (full tile, seamless sideways); champion crowns (bigger, about 12 px); thornling and bog-spawn (stand out from the ground); star-lake (quieter band behind the title); earth, boots and jerkin icons (brighter).

**Tests (v0.39 base):** build and syntax check passed; seeded balance and boss-fight runs identical to the game; smoke test with no errors. Not tried on a real phone.
