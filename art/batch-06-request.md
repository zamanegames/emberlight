# Art batch 06: request to ChatGPT (22 December 2026)

**Status:** delivered and in the game since v0.44 ([report](batch-06-integration.md)).

Message to paste:

```
BATCH 06: keep everything you are already developing for this batch, do not drop or restart it.
Please ADD the files below to the same batch. They replace the biggest stand-in art left in Emberlight.

Style: Lantern Gothic, top-down 3/4 view, matching your Batch 04/05 villagers. Pixel art with hard edges, transparent background (except base ground tiles), no baked glow or shadow.

A. HERO: male Warrior first, so we can check the style before the other 5 variants.
- 64x64 frames. Rows: up, left, down, right. Feet anchor (32,58).
- The game draws him at 80% size, so keep details bold.
- Empty hands: the game draws weapons separately.
- Sheets (columns x rows):
  walk 9x4 (column 0 = standing, 1-8 = walk cycle)
  slash 6x4
  shoot 13x4
  spellcast 7x4
  hurt/fall 6x1, facing down
- Metadata: weapon hand x,y for every frame of walk, slash, shoot and spellcast.

B. GROUND: 32x32 tiles that repeat without visible seams.
- Base: dirt x6, sand x6, grass x4.
- Grass edge over dirt: 3x3 set plus 4 inner corners.
- Water edge over dirt: 3x3 set plus 4 inner corners.
- Low contrast, so the hero and monsters stand out.
- One 12x12 tile mock-up scene, as a reference only.

C. VILLAGER WALKING (if it fits): walk cycles for the 8 villagers, same rows, size and anchor (32,60) as their Batch 05 idles.

DELIVERY
- One JSON file in the Batch 05 format: message_to_claude, metadata (cell coordinates, frame timing, anchors), base64 assets with checksums, unpack_python.
- For every asset, including the ones you were already making, say where and when it appears in the game. Say if it needs a map position or a new rule.
- Exact pixel sizes, no upscaled or blurred images. References and previews apart from game assets.
- Original work only.
- If something will not fit, deliver what is finished and list what is left for Batch 07.
```
