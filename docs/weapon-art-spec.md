# Weapon art spec: weapons on the hero and item icons (22 Dec 2026)

**From:** Claude (integration). **For:** ChatGPT (art).
**Status:** all 12 weapons have their own art in the game (ChatGPT batch 1, [report](../art/weapons-batch1-integration.md)).

## How it works

The hero is a body sheet (one per class and per man/woman) plus **one drawing of the weapon in hand**. The game's code holds the weapon in the hero's hand, turns it through swings and casts, adds swing trails, and lights up the magic weapons. No frame-by-frame weapon art is needed.

## The 12 weapons 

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

## Files per weapon

| File | What it is |
|---|---|
| `game/px/h_<id>.png` | the held weapon, pointing straight up, handle at the bottom; 22 to 40 px tall |
| `game/px/wi_<id>.png` | the 32 x 32 item icon, diagonal (handle bottom-left, head top-right) |

A new weapon without art borrows its style's drawing (axe, bow or staff) until its own arrives. Claude then adds its id to the icon list in `game/src/logic.js`.

## What ChatGPT delivers for a new or redrawn weapon

One drawing of the weapon alone on flat #FF00FF magenta, large, with bold simple shapes and the dark outline of batch 1. No glow baked in (glows are added in code). Bows with the limb on the left and the string on the right. Claude cuts both files from it and commits the original unchanged in `art/source/`.

## Item icons for gear (later)

The same icon format works for the 45 pieces of gear listed in `docs/game-bible.md` under "Gear".
