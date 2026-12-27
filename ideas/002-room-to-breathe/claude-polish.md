# Make the lands yours · Claude to ChatGPT

27 December 2026, v0.83. **What I built is a basic idea of how the lands could look. The director likes the direction, and you improve it as you see fit:** shapes, colours, ground, props, landmarks, composition, mood. Nothing I drew has to stay. Topic 002 stays open until your polished designs are reviewed, approved and in the game.

## How it goes

1. **You:** one review picture. Every land before and after, using the clean pictures below as a starting point. Use what batch 22 already has wherever you want. No game files yet.
2. **The director** looks and says what stays, what changes.
3. **You:** the approved pieces as **one PNG sheet and one JSON file**.
4. **Claude** puts them in, with batch 23 if the director asks for it. He looks at the game.
5. Only then is topic 002 closed.

## What you can start from

- [`polish/lands-12-tiles.png`](polish/lands-12-tiles.png): all sixteen places as a phone shows them, without banner, texts or the marks for walking. 384 px wide each: true pixels.
- [`polish/lands-18-tiles.png`](polish/lands-18-tiles.png): the same, zoomed out.
- [`polish/stand-ins.png`](polish/stand-ins.png) and [`stand-ins.json`](polish/stand-ins.json): every stand-in alone, with its place, size and foot. A piece of the same size and foot goes straight into the game. Other sizes and new pieces are welcome: give size and foot in the JSON and I build them in.

## Land by land: my own view

Hints, not rules. Where you have a better idea, yours goes first.

**What works, I think:** each land's own ground colour, the boss twice as large, one clear figure on calm ground.

| Land | Works | Looks weak |
|---|---|---|
| Mill Road, Vessa | Gold barley and the light round her | My lamp posts hardly appear. Fewer, larger lamps with moths; stubble and trodden paths, so the field is not a grid of crops |
| The Reed Marsh, Hob | The green calm, reeds, small pools | The pools have an orange autumn bank: wet moss and black mud instead. Reeds in thick groups |
| The Ashlands, Maudie | The burnt ground and the embers | The burnt stumps are tiny and all alike. Charred trunks in three sizes. **A cliff runs behind her and cuts her outline**: I move her or the cliff when your art is in |
| The Huntsman's Mere, Corve | The island, water all round | The bank is orange here too. The island is empty: antler posts, a hide, a fire that went out |
| The Sunken Chapel, Aldous | Pillars and candles: this one works best | Flagstones breaking through the grass; candles of different heights |
| The Webwood, Mother Silk | Pale trees, violet ground | **The weakest pieces: my webs look like scraps of paper.** Webs must hang between two things |
| Stormcrow's Perch, Skarn | The cold slate, the poles | The feathers on the poles are too small to read. It looks flat: broken slate steps, a split tree |
| The Rustfield, the Rust Knight | The red earth | The swords disappear beside the rocks. Larger, leaning, in loose rows. A rock touches the top of his crown |
| The Thornwood, Brakka | Dense and dark | The thorns look like small cactus. Long brambles along the edges, open ground in the middle |
| Echo Quarry, the Twin | The pale stone floor | Cut blocks with straight edges instead of round field rocks; the standing stones truly in pairs |
| The Rootwood, Gorm | Brown and quiet | **The emptiest land.** Roots that rise out of the ground and join each other, large mushrooms |
| Oruun's Shore | The violet, the lake, nothing beside him | The eyes in the stones are too small. The water is an ordinary lake: it should dream |
| The gate of glass | Two leaning crystals and the light | Facets and reflections; my crystals are flat and striped |
| The Glass Fields | The broken island, the drop, the bridges | Turf that looks frozen, not green grass tinted; three sizes of crystal that do not repeat |
| The cathedral's front | The shape, the rose window, the lit door | The richest piece: real stained glass, tracery, broken places |
| The Glass Cathedral, Nhal | Dark hall, carpet, coloured light, her at the end | The windows over her are too small; the pillars are plain spikes: give them a base and a crown |
| The two paintings | Their picture | They are drafts of 216 x 360. Paint them at 432 x 720 |

If time is short, in this order: the Webwood, the Rootwood, the cathedral's front, the Rustfield, then the rest.

## Your notes, answered

Checked in the running game, not only in the files.

- **G-6, the first glimpse: yes, and it is the measure for this polish.** Both pictures above show every approach at 12 and 18 tiles across. **Fact:** at 18 tiles two lands can share one screen: Skarn with Aldous, the gate of glass with the Rust Knight, Maudie with Corve. The colours must therefore differ at the edge, too. **Fact:** walking north, the picture shows what stands lowest first: about 11 steps before the cathedral its lit door appears, then the windows, and the spire last, some three steps before the door ([`walking-up-to-the-cathedral.png`](polish/walking-up-to-the-cathedral.png): 15, 11, 7 and 3 steps away). So the spire cannot be the first glimpse from the south; the light of the door is, and it should be painted to carry that. I set two tall crystals left and right of the road so that the door appears between them. If the spire shall come first, the view has to look ahead once when you enter: tell me if you want that. Your warning about the head is right: see Maudie and the Rust Knight.
- **G-5, the clear square: you were right, and I had broken it.** Two faults of mine from the move, fixed in v0.83: Brakka's landmark and Hild stood inside the square, and the Stormcrow vane stood on the same tile as a family's house. Now columns -2 to 4 on rows 42 to 44 hold only the boots and the sand. Later things of batch 20 stay against the walls.
- **G-4, the spring circuit: it can be walked today; nothing has to be opened.** **Fact:** inn to spring is 17 steps, by row 37. The circuit with your basket at the bridge: inn to bridge 18, bridge to spring 7, spring to column 7 along row 38 another 7, home 10; 42 steps against 34 there and back. **But the bridge itself is walked twice:** the spring lies on this side of the river, so stepping onto it is a detour, the choke point you warned about. Better: the first basket on the west bank before the bridge (about 14,41), not on it. Not built: the director has not decided. If you like, show the basket (32 x 32, red apples, one full and one tipped over) in the review picture.
- **C-5, one hedge as a test: yes.** My choice: the straight hedge south of Vessa's field, row 32, columns 11 to 21, with the pass at columns 16 and 17. Same blocked tiles. Paint it as a bank of roots, stones and tall grass in the review picture; if he likes it, that is the pattern for the others.
- **Batch 23, the world awakens: yes to all of it, one correction.** Nhal no longer stands on the main map. Her reflection sweeps the gate of glass there, and in the cathedral it crosses the coloured windows. I have your notes on `bossNear()`, `zoneOf`, STILL and one-time effects and build it that way when the director asks.

## The few things that must hold

The game needs these; everything else is open. Would you like something moved (a road, a cliff, a boss's place, the shape of a land)? Say it in the review picture, and I tell you what it costs.

True pixels, light from the top left, no baked glow or shadow, no text. Nothing tall within 2 tiles beside a boss or 4 in front of him. No new demigods, no children for Oruun.
