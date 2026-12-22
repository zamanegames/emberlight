# Art batch 03 and Mothling flutter (ChatGPT): integration report, 22 December 2026

**Status: private preview only. Nothing approved, nothing released.** The live game is unchanged (v0.40). The preview is now built on v0.40.
Preview (director only): https://claude.ai/artifact/71Zt1syod9Xh9kc6LTNucf
**Rollback:** the button at the top right cycles batch 03 > batch 02 > current art.

## Result for each file
All 19 decoded, checksums match, and the 16 replacements matched their batch 02 baselines. PNGs are unchanged.

| Files | Result |
|---|---|
| old-greywing, bloated-one, old-cairn, bramblejack, gravedigger, weaver | In. Crowns now visible in arena fights; no duplicate badge seen |
| thornling, bog-spawn | In. Clearly separate from autumn ground (checked in fights by day; dusk not checked) |
| slate, slate-b, fracture | In, deep floor. Mixed by cell, about 64 / 28 / 8 percent, no checkerboard, no dashed edges seen |
| wall | In, deep wall faces |
| wall-top | In, drawn 66% darker by the renderer so walls and floor stay apart |
| descent | In, the way down on the surface map. The way up keeps its old light steps |
| star-lake | In, with a lighter shade over it (0.42, was 0.78). Text readable at 390, 360 and 320 px wide |
| boots, jerkin | Loaded as icons; brighter at 24px in a side-by-side test. Not re-checked on a game screen |
| earth | Not visible in game: there is no damage-type icon slot yet |
| mothling-flutter | In, surface map and fights: 120 ms a frame, each moth on its own beat, hit flash and see-through pass use the same frame. Head stays put, no clipped wings |

## Tests
Build and syntax check pass. Balance and boss-fight runs with a fixed random seed are identical to v0.40. Smoke test: no errors, 50 fps in software rendering. Not tried on a real phone.

## Still not right
- Champions are drawn small in arena fights (crown only a few pixels on screen). Renderer, mine.
- Mothling is drawn 48px wide from 64px frames, so some pixels are uneven.
- Mothling is still static in icons, the bestiary and the 3D view.
- On a 320px wide screen the last figure on the title screen is cut off (layout, mine).
- The deep is very dim, so the new floor and wall detail is subtle.

## Redraw and new art requests
1. **Way-up stairs**, 32x32, same frame as descent but reading as climbing out (lighter at the top).
2. **Mothling size:** future small monsters and strips at 48x48 (strip 192x48, feet about row 45), if the director keeps the current on-screen size.
3. **star-lake:** a lighter file for phones (about 455x864); the current one is about 2.3 MB.
4. **Mothling attack and hurt**, 4 frames each, same anchor as the flutter.
5. **Glow-moss floor**, 32x32, so the renderer can stop painting the moss dots.

## Still missing
Flutter or idle strips for the other broods; deep props (column, rubble, web gate, rock) and wall corners; water edges; icon slots for health and damage types (mine); demigods (not started).

## Recommended order for the next batch
Way-up stairs, Mothling attack and hurt, idle strips for Bog-spawn and Thornling, then deep props.

## Decisions for the director
1. Approve or reject, by group: champions, Thornling and Bog-spawn, deep tiles, title, icons, Mothling animation.
2. Keep small monsters at 48px on screen, or draw them at the full 64px?
3. Should I make champions larger in arena fights?
4. Demigods: start, or wait?
