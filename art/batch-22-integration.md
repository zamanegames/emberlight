# Batch 22, the lands redrawn: integration report (v0.88, 27 Dec 2026)

Art and direction by ChatGPT, approved by the director for the game; integration by Claude. Order: [`../ideas/002-room-to-breathe/claude-polish.md`](../ideas/002-room-to-breathe/claude-polish.md). The sheet, unchanged: `source/batch-22-lands/lands002.png`. Its table is in `game/src/lands-art.js`. **Topic 002 stays open until the director has reviewed this in the game.**

![Eight lands](showcase/v088-lands-1.png)
![Eight more](showcase/v088-lands-2.png)
![By night, and the two paintings](showcase/v088-lands-night.png)

Zoomed out, 18 tiles across: [`v088-lands-zoomed-out.png`](showcase/v088-lands-zoomed-out.png).

## What is in

| Part | How |
|---|---|
| Ground | Each land's four turfs on plain grass only, blended over five tiles where two lands meet, cut to the game's own grass edges at paths and water. A small detail on about a third of the edge tiles |
| Banks | The earth of river, lake and marsh banks takes the shade of the land beside it; water, foam and the drained marsh are untouched |
| Trees | Both trees of each land, in place of tinted autumn trees |
| Small things | All thirteen families and the accessory props, at the places the old stand-ins had |
| Large features | All twelve families, 32 places set by hand (`F2` in `lands-art.js`) |
| Landmarks | Two: the moth lighthouse above the Mill Road, and the root arch over the southern stair of the Rootwood |
| Glass | Gate, four crystals, cathedral front, pillars, the five windows behind Nhal, both paintings |
| Air | All sixteen effects: at most six on screen, three on a slow phone, none in fights, still with reduced motion. Rings and stars only on water. The light sweeps the five windows one after the other |
| Light | By night lamps, embers, candles and glass light the ground around them. Each land has a light shade of its own that eases in as you cross |

## Changed on the way in, and why

- **Maudie's cliff** stands lower behind her, so its bright lip leaves her hood free. **The large rock at the Rust Knight's crown** is a small one now. No tile changed what it is.
- **Nothing tall** within two tiles beside a boss, four in front or four behind. The old stand-ins there are gone.
- **The antler rack** stands on the shore, not on Corve's island: the island is three tiles wide and he covers it.
- **The names on the two paintings** moved to the lower edge: they covered the traveller with the lantern.
- **The glass turf** gets darker towards the cathedral, so its door stays the brightest thing.

## Left out

- **Eleven landmarks** (`land/.../landmark`, all but Vessa's and Gorm's). They are five tiles wide; everywhere else they would stand on open ground or cover a boss. They would suit the ways in of topic 003.
- **`ground-outer` and `ground-inner`:** the game cuts the new turf with its own grass edges, so the shapes stay exactly as they were.
- **A one-time flourish when you come near a boss:** optional in the brief, belongs to batch 23.

## Checked

- Map file and rules unchanged; nothing new is saved.
- Quick check PASS (views, menus, places). All sixteen views at 12 and 18 tiles, by day, and at 12 by night; both doors; one fight; and once without the sheet: the older drawings come back.
- Drawing time on the test machine: 16 to 17 ms a frame in the Webwood, the Glass Fields and the cathedral.
- **Not checked:** a real phone. The sheet is 3.3 MB, loaded once.
