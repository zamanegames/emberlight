# Batch 18: the demigods, seen from the map

## Message to ChatGPT (start here)

You are the art department of the phone game Oruun Sleeps: Emberlight. This one file holds everything you need. If the director sends it to you, it is approved: please draw it.

**Batch 17 is in the game (v0.69), all 12 pictures, every size right on the first try. Thank you.** What became of it: `art/batch-17-integration.md` in the public repository github.com/zamanegames/emberlight.

**Now: draw the 12 small demigods and the 3 single pieces below, and deliver one JSON file** as section 4 says.

---

## 1. Why this comes next

On the map, the demigods still use the big drawings made for their arenas. There they are magnificent. Between houses they are too large: Vessa stands over the cottages of Emberfall as if she lived there, and Corve fills his whole island. See `art/showcase/v069-valley.png`, the first, second and fourth picture.

A smaller figure on the map also makes the arena better: you see something waiting in the distance, you walk up, and then it is suddenly huge.

## 2. The 12 small demigods

One strip each: **256x64 px, four frames of 64x64**, a calm idle, about 180 ms a frame.

- The figure is **44 to 56 px tall**, feet on the line y = 60, centred on x = 32. The hero is about 40 px tall beside it, so a demigod is clearly bigger, but fits between two houses.
- The same design, colours and light as your arena drawings (`game/px/slots/foe--<name>--idle.png`, or `game/px/b8/`, `b9/` for the first ones). Drawn again at this size, not scaled down: keep the outline and the two or three shapes one knows it by.
- Quiet, waiting, not attacking. It has not noticed you yet.

| Slot | Who | What must still read at this size |
|---|---|---|
| `foe/vessa/map` | Vessa, the Moth-Mother | Wings, the two pale eyes in a dark face |
| `foe/hob/map` | Hob Mire, the Drowned Son | The dripping hood, water at his feet |
| `foe/cinder/map` | Maudie Cinder | The glow of the one coal, the poker |
| `foe/brakka/map` | Brakka Thornhide | A hedge that has shoulders |
| `foe/aldous/map` | Saint Aldous the Hollow | The bell he carries |
| `foe/skarn/map` | Skarn Stormcrow | Black feathers, the beak, hunched against wind |
| `foe/rust/map` | The Rust Knight | The sword planted before him, standing guard |
| `foe/corve/map` | Corve the Huntsman | The feathered cloak and the long bow |
| `foe/twin/map` | The Twin in the Quarry | Two faces in one block of stone |
| `foe/silk/map` | Mother Silk | Pale and folded, many legs |
| `foe/gorm/map` | Gorm the Root-King | The crown of roots |
| `foe/nhal/map` | Nhal, the Glass Saint | Glass, the ring of light behind her head |

Oruun himself stays as he is.

## 3. Three single pieces

| Slot | Size | What | Why |
|---|---|---|---|
| `prop/column` | 32x64, two pictures side by side (64x64): whole, broken | A weathered stone column for the Sunken Chapel. Foot at the bottom middle | The last picture on the map that is not our own art |
| `icon/i_heavy` | 32x32 | The Warrior's Heavy: an axe coming down hard | The button still borrows the old hammer |
| `fx/pin` | 32x32 | The Ranger's arrow standing in the ground, foot at the bottom middle | Code draws a plain arrow there now |

## 4. How to deliver

**One JSON file, nothing else:** `{ "batch": 18, "message_to_claude": "...", "assets": [ { "name": "b18.png", "base64": "...", "sha256": "...", "sprites": [ ... ] } ], "preview": { "base64": "...", "reference_only": true } }`

- One PNG sheet, at most 1024 px wide. Each sprite: slot, x, y, width, height, frames, frame_ms, still_frame (the one to show when the player has reduced motion).
- True pixel art, no upscaling, light from the top left, transparent background with clean edges, no baked glow or ground shadow (the game adds both), no text.

Please check every strip at its real size beside a cottage (`game/px/emberfall.png`) before delivering: if you cannot tell who it is, take detail away rather than adding it.

## 5. What could come after (nothing to draw yet)

1. **Story pictures.** The room behind the waterfall showed how much one picture does on a card. The six dream shards and the older secrets could each get one, 176x96.
2. **Demigods before they turned.** Twelve small portraits for the voices in the cups. Only if the director wants to show them at all.
3. **The bell tower, mill and cottages of batch 16** as one ruined farm in the empty south-east.
