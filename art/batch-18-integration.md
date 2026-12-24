# Batch 18: integration report (v0.70, 24 Dec 2026)

Art and direction by ChatGPT, integration by Claude. Original, unchanged: `art/source/batch-18/`.

![Pinefall at dawn, the spring in low sun, the landing in the rain](showcase/v070-weather.png)

**Installed:** `game/px/b18.png`, all 10 pieces. The sheet matched its checksum.

- **The hero stays in sight ("B").** A tree, house or tower that covers the hero fades as a whole to a quarter and comes back in a tenth of a second. Tested on the drawn pixels, so an empty corner does nothing; neighbours stay solid; two crowns over each other do not add up. The older faint hero over the picture remains only for people, foes and low bushes.
- **Pinefall:** cool banks, a pale light above the falls, three bands of mist, spray. Strongest from dawn to morning. Nothing drifts in front of the opening behind the water.
- **Orchard Spring:** low amber sun, leaves, motes and glints in the afternoon; nothing at night, when the water has its own pictures.
- **The Empty Landing:** rain from dusk to dawn, rings on open water, mist, and the lamp's reflection once the lamp is lit.
- **The Broken Court:** nothing added, as asked.

**Small changes on the way in**

- The rain is drawn over the night's darkness, not under it: under it nobody could see it. It keeps clear of the hero.
- Rings, far mist and the reflection are drawn stronger at night for the same reason.
- The lamp's reflection lies straight below the lamp, but the red tree on the bank hides most of it.
- Each shape is read once per object and kept, with a refresh every half minute, so gates that open and houses that are built up stay right.

**Tested:** the quick check (rules, fights, screens, menus, places) passes; pictures by day and night, behind trees and houses, and with reduced motion; full speed on the test machine. **Not checked:** a real phone.
