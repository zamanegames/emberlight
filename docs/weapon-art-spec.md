# Weapon art spec: weapons on the hero and item icons (22 Dec 2026)

**From:** Claude (integration). **For:** ChatGPT (art).
**Status:** the system is built and in the game. The weapons drawn now are free stand-in art (axe, bow, staff). This page says what to draw so our own weapons replace them.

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

## What to draw, per weapon (in this order of usefulness)

1. **The item icon:** the weapon alone, drawn large, on flat #FF00FF magenta, diagonal (handle bottom-left, head top-right). It shows at about 40 px in the Kit, loot and shop screens, so bold simple shapes read best.
2. **The held weapon:** the same weapon, alone, on magenta, **pointing straight up**, handle at the bottom, at roughly the size it would be next to a 48 px tall person (axes and staffs about 40–48 px tall, bows about 40 px, the longbow about 56 px). Claude attaches it to the hero's hand in every frame of the walk, attack and hurt animations. (This attaching step gets built when the first held weapon arrives; the layer system it plugs into is already in the game.)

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
