# The next art order

The Game Master keeps this page. Formats: [`art-technical-spec.md`](art-technical-spec.md). Slots: [`ART_SLOTS.md`](ART_SLOTS.md).

## Now: Batch 26, the twelve new spells

The talent tree gets great choices at 5, 10 and 15 points. The choice at 10 is a new spell. What each does: [`great-choices.md`](../ideas/004-talents-and-builds/great-choices.md). Wanted: **one JSON with everything in it**, one sheet for A and C and one sheet for B, in the style of batch 25.

**A. Twelve spell pictures, 64 x 64**, like the wheel pictures of batch 25, readable at 32. Used in the tree and on the button in a fight.

**B. Twelve effects, one strip each: 8 frames of 128 x 128, about 80 ms a frame**, transparent, seen from the game's three-quarter view, without the hero and without a foe in the picture. The middle of the effect sits at (64, 90), where the feet are.

| Picture (A) | Effect (B) | What the effect shows |
|---|---|---|
| `spell/whirlwind` | `fx/whirlwind` | a ring of steel once round the hero |
| `spell/warcry` | `fx/warcry` | a shout: a hard ring of dust and air going outward |
| `spell/arrowrain` | `fx/arrowrain` | arrows coming down on 3 x 3 tiles and sticking in the ground |
| `spell/beartrap` | `fx/beartrap` | iron jaws snapping shut |
| `spell/meteor` | `fx/meteor` | a burning rock coming down and breaking open |
| `spell/chain` | `fx/chain` | lightning striking one foe; the arc between two foes is drawn by the game |
| `spell/knives` | `fx/knives` | knives flying out in a fan on all sides |
| `spell/smoke` | `fx/smoke` | a smoke bomb bursting; the hero is hidden in frames 3 to 6 |
| `spell/firewave` | `fx/firewave` | a low wall of fire rolling out on all sides |
| `spell/burnblade` | `fx/burnblade` | a blade catching fire: a flare at the hero's hand, about (64, 62) |
| `spell/stormarrow` | `fx/stormarrow` | an arrow of lightning flying to the right; the game turns it |
| `spell/circle` | `fx/circle` | a circle of signs lighting up on the ground |

**C. Things that stay on the ground**

| Slot | Size | What |
|---|---|---|
| `ground/beartrap` | 2 frames of 32 x 32 | the open trap; the shut trap |
| `ground/meteor-mark` | 4 frames of 96 x 96, a loop | the warning where the meteor will fall; flat, lies under figures |
| `ground/circle` | 4 frames of 96 x 96, a loop | the magic circle while it lasts; flat, lies under figures |
| `ground/arrows` | 1 picture of 96 x 96 | the arrows still standing after the first rain |

**D. Tobit.** A thin old man, plain and friendly. He borrows the farmhand's figure now. `npc/tobit/stand` 64 x 256 and `npc/tobit/idle` 256 x 256, like the other villagers. The three thread icons ordered before are cancelled.

**Not needed:** new hero sheets, a new look for the tree, new frames, new pictures for the passives.

## Drawn, but not yet with the Game Master

The 55 gear icons (`Emberlight-Gear-v093.json`) and the Three seals patch (`Emberlight-25-Sentinel-Cutthroat.json`). They go in as soon as the director hands them over.

## Put aside ([`../NOW.md`](../NOW.md))

Do not draw these until this page says so. Their full descriptions: [this page as it stood on 28 December](https://github.com/zamanegames/emberlight/blob/894e9c7/docs/next-art-order.md).

- **Batch 20,** Emberfall as a living settlement: roofs, night light, things for each home, the watermill, everyday life.
- **Batch 24,** a way in and a loading painting for each of the other lands.
- The ways back from a land, with twelve badges ([idea](../ideas/002-room-to-breathe/claude-ways-back.md)).

## Good to know

- The live game may hold 512 files; it holds 495. One sheet per section is best.
- The four quiet places stay free of enemies.

## Do not draw

- Children or helpers for Oruun, or a second, giant Oruun behind his arena. The demigods do not appear in his fight.
- New frames for the menus: Dark Walnut and Antique Brass stays.
- New demigods, monsters or named villagers. That needs the director first.

## Checks before delivering

Right size, transparent background with no pale or magenta leftovers, every frame filled, feet on the bottom edge where there are figures, neutral daylight without baked shadows or glows, no text, no signatures, no hidden file information.
