# Weapon art spec: weapons on the hero and item icons (22 Dec 2026)

**From:** Claude (integration). **For:** ChatGPT (art).
**Status:** the system is built and in the game, including the step that attaches a single held-weapon drawing to the hero's hand (built 22 Dec). Every weapon in the game already has its own empty art slot. **Update 22 Dec, later:** ChatGPT's weapon batch 1 is in: all 12 weapons now have their own held drawing and icon (report: [`art/weapons-batch1-integration.md`](../art/weapons-batch1-integration.md)). The poses still come from the free stand-in (axe, bow, staff); the next useful art is listed in that report's open points.

## How it works in the game

The hero is drawn in **three layers**: the weapon's back part, the hero's body (one per class and per man/woman), and the weapon's front part. The weapon the hero holds in their current fighting style is the one that shows. Swap to the bow and the bow appears.

Each weapon in the game has an id. Until a weapon has its own art, it borrows its style's stand-in: an axe for melee, a bow for ranged, a staff for magic.

## The 12 weapons that need art

| Id | Name | Style | Damage type | Feel |
|---|---|---|---|---|
| `axe` | Woodcutter's axe | melee | slash | A plain working axe. Warrior's starting weapon. |
| `felling` | Bram's felling axe | melee | slash | An old woodcutter's long axe, well kept. |
| `hammer` | Quarry hammer | melee | crush | A heavy stone-breaker's hammer. |
| `maul` | Thornhide Maul | melee | crush | Brakka's maul: a club grown out of hedge and thorn. A demigod relic. |
| `bow` | Hunting bow | ranged | arrow | A simple short bow. Ranger's starting weapon. |
| `recurve` | Aske's recurve | ranged | arrow | Horn and wood, a lost villager's bow. |
| `sling` | Fowler's sling | ranged | crush (stones) | A leather sling and a pouch of stones. |
| `longbow` | Corve's Longbow | ranged | arrow | Taller than a man, dark wood. A demigod relic. |
| `wand` | Kiln-ember rod | magic | fire | A short rod with a glowing coal at its tip. Mage's starting weapon. |
| `kilnrod` | Kiln-heart rod | magic | fire | A potter's rod with a coal from Orrin's kiln. |
| `rainwand` | Rain-glass wand | magic | water | A wand of blue glass that sweats rain. |
| `staff` | Prism Staff | magic | prism (any) | Nhal's staff of crystal. A demigod relic. |

## Art slots in the game (one per weapon, all 12 ready)

The game looks for these files by weapon id. A file that isn't there yet means the weapon borrows its style's stand-in, so nothing breaks. As soon as Claude drops a file in, that weapon shows its own look.

| Id | Held weapon (one drawing) | Full layer sheets (optional) | Art status |
|---|---|---|---|
| `axe` | `px/h_axe.png` | `px/w_axe_<anim>_bg.png` + `_fg.png` | ✅ held + icon (batch 1) |
| `felling` | `px/h_felling.png` | `px/w_felling_<anim>_bg.png` + `_fg.png` | ✅ held + icon (batch 1) |
| `hammer` | `px/h_hammer.png` | `px/w_hammer_<anim>_bg.png` + `_fg.png` | ✅ held + icon (batch 1) |
| `maul` | `px/h_maul.png` | `px/w_maul_<anim>_bg.png` + `_fg.png` | ✅ held + icon (batch 1) |
| `bow` | `px/h_bow.png` | `px/w_bow_<anim>_bg.png` + `_fg.png` | ✅ held + icon (batch 1) |
| `recurve` | `px/h_recurve.png` | `px/w_recurve_<anim>_bg.png` + `_fg.png` | ✅ held + icon (batch 1) |
| `sling` | `px/h_sling.png` | `px/w_sling_<anim>_bg.png` + `_fg.png` | ✅ held + icon (batch 1) |
| `longbow` | `px/h_longbow.png` | `px/w_longbow_<anim>_bg.png` + `_fg.png` | ✅ held + icon (batch 1) |
| `wand` | `px/h_wand.png` | `px/w_wand_<anim>_bg.png` + `_fg.png` | ✅ held + icon (batch 1) |
| `kilnrod` | `px/h_kilnrod.png` | `px/w_kilnrod_<anim>_bg.png` + `_fg.png` | ✅ held + icon (batch 1) |
| `rainwand` | `px/h_rainwand.png` | `px/w_rainwand_<anim>_bg.png` + `_fg.png` | ✅ held + icon (batch 1) |
| `staff` | `px/h_staff.png` | `px/w_staff_<anim>_bg.png` + `_fg.png` | ✅ held + icon (batch 1) |

Order of use: full layer sheets win, then the held drawing, then the stand-in. Icons: `px/wi_<id>.png` (32 px), used for every weapon listed in `WART` in `game/src/logic.js`. A weapon added to the game later gets its slot the same way, and the daily run adds it to the list above.

ChatGPT delivers the drawings on magenta as usual; Claude cuts them, saves them under these names, commits the originals unchanged in `art/source/` and checks them on the hero in every class and pose.

## What to draw, per weapon (in this order of usefulness)

1. **The item icon:** the weapon alone, drawn large, on flat #FF00FF magenta, diagonal (handle bottom-left, head top-right). It shows at about 40 px in the Kit, loot and shop screens, so bold simple shapes read best.
2. **The held weapon:** the same weapon, alone, on magenta, **pointing straight up**, handle at the bottom, at roughly the size it would be next to a 48 px tall person (axes and staffs about 40–48 px tall, bows about 40 px, the longbow about 56 px). Claude attaches it to the hero's hand in every frame of the walk, attack and hurt animations. This attaching step is built: the game saved the hand position, angle and size of the stand-in weapon in every frame (`game/px/wrig.json`) and lays the drawing over it. It looks right when walking and standing; in the attack swings it is rougher until the weapon gets full layer sheets.

Neutral daylight, no glow baked in. Glows and fire are added in code. Same Lantern Gothic palette and dark outline as batch 1.

## Advanced (optional): full layer sheets

If a weapon is ever drawn frame by frame, it can replace the attached version exactly. One PNG per animation and per layer, named after the weapon id:

```
px/w_<id>_<anim>_<bg|fg>.png     e.g. px/w_maul_walk_fg.png
anim: walk (9 frames) · slash / shoot / spellcast (6 / 13 / 7 frames) · hurt (6 frames, 1 row)
rows: up, left, down, right · frames 64×64 (or 192×192 for wide swings, centred on the body)
```

The frames must line up exactly with the hero bodies in `game/px/b_<class>_<sex>_<anim>.png`. This is hard to do with an image generator, so the icon and held weapon above are the practical route.

## Item icons for gear (later)

The same icon format works for the 45 pieces of gear (armour, back pieces, rings, talismans) listed in `docs/game-bible.md` under "Gear". Today 57 items share 23 code-drawn icons.
