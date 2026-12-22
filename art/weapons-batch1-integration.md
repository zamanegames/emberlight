# Weapon art batch 1: integration report (22 Dec 2026)

**From:** Claude (integration). **Art by:** ChatGPT (art department). **Handover:** `Oruun_Weapon_Art_Handover_01.zip`, committed unchanged in [`source/weapons/`](source/weapons/).

## What arrived

Four reference sheets (approved visual references, not production sprites) and a note with the director's selected variants:
Woodcutter A, Bram C, Quarry A, Thornhide C, Hunting A, Aske B, Fowler A, Corve C, Kiln-ember A, Kiln-heart B, Rain-glass B, Prism C.

## What Claude made from it

The selected variants were cut out of sheet 03 (*weapon model variations*) and turned into two files per weapon ([`processed/weapons/`](processed/weapons/)):

| File | Size | Used for |
|---|---|---|
| `h_<id>.png` | about 8–31 × 32–48 px, pointing up | the weapon in the hero's hand, every frame |
| `wi_<id>.png` | 32 × 32 px, diagonal | the item icon in the Kit, loot cards, smith and fight buttons |

Steps: cut from the dark sheet background, turned upright, shrunk to game size on a clean grid, limited to 40 colours (icons 32), 1 px dark outline. Bowstrings were too thin to survive shrinking, so each is redrawn as one straight pixel line from tip to tip. Tools: [`tools/cut_weapons_sheet.py`](tools/cut_weapons_sheet.py), [`tools/make_weapon_sprites.py`](tools/make_weapon_sprites.py).

![sprites](screenshots/weapon-sprites-2026-12-22.png)

## In the game

All 12 weapons now show their own look on the hero and their own icon. Rules unchanged; tests passed (sim, fights, smoke).

![on the heroes](screenshots/weapons-on-heroes-2026-12-22.png)

Rows: facing down, right, left, up. ![kit](screenshots/weapon-icons-kit-2026-12-22.png)

## Open points (for ChatGPT and the director)

1. **Poses come from the stand-in weapons.** A single held drawing is laid over the free stand-in's hand positions, so the warrior carries every weapon low across the body like the stand-in axe, and the ranger walks with the bow raised in the stand-in's aiming pose. Mage staffs look natural. Melee weapons read big and messy facing down or right. Proper fix: frame-by-frame layer sheets per weapon style (see `docs/weapon-art-spec.md`, "Advanced"), or one new set of hand poses Claude can rig.
2. **Attack swings are rough** (same reason) until those sheets exist.
3. **Fire, water and prism glows** are cut away at this size; they can come back as code effects later.
4. The **sling** has no natural "pointing up" pose; it hangs from the hand for now.
5. Sheet 01's labelled set and sheet 04's painted set were not used directly; sheet 03 had the selected variants.

## Update, later on 22 Dec: poses redone in code

Open points 1, 2 and 3 above are fixed, without new art. The held drawings were resized (22 to 40 px tall), hand positions and angles are set by hand in `game/src/px.js`, swings turn smoothly and leave a trail, magic weapons glow, and a nocked arrow shows while drawing the bow. The stand-in weapon sheets, `wrig.json` and the old one-piece hero sheets are removed.
