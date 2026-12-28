# Topic 004 · Review of the 150-talent proposal

Three changes for the director, in priority order. I checked the proposed tree.js routes. These are design judgements, not results from live fights.

## 1. Make both ends purchasable at the promised fork

From might0 I followed route to guile2n, learning Vanish on point 5, then followed the suggested Shadowstep road up to the purchase. At 13 spent, count is 11, yet can accepts Shadowstep and rejects Cutthroat. The latter still needs guile42. A player following the highlighted path can arrive with one point left and discover the decision was made several taps ago.

Keep the eleven local talents. Once either end is connected and the count is met, let that connection serve both rivals. Only buying one closes the other. Apply the same rule to the route preview. **Question:** Is the intent a shared fork or two different approach costs? The phone concept uses a legal route reaching both even under the current rules.

## 2. Give Cutthroat a reason to exist after the opener

**Guile is the weakest pair. Cutthroat is my least likely pick for a boss run.** With a first hit of D, it adds 2D once and gives up Guard all fight. Shadowstep keeps giving attacks and misses. If its opener kills a weak foe, Cutthroat is excellent. If the foe survives, the player may have no further decision tied to the talent.

Keep triple damage on an opening Vanish. I would limit the loss of Guard to the turn after that opening, leaving a dangerous recovery window. **Question:** Can Vanish legally open against a foe at the arena edge with no tile behind it? If it cannot, the entire upside can disappear before turn one.

## 3. Make the Vigil comparison honest

Overwatch wins against advancing packs but can do nothing against a stationary attacker. Storm of seals risks winning every long fight if the three arrows count themselves. Count one paid volley once and never let a free volley advance its own trigger. **Question:** Does Overwatch fire one ordinary arrow per approach or release Three seals? Compare both against a closing pack and a stationary boss before tuning damage.

### Other four pairs · keep for the first comparison

- **Might** — Unbroken offers a lethal-hit rescue against one hard hitter. Juggernaut buys control immunity and crowd damage. **Question:** Does “ready at once” skip the wind-up at 1 HP? A delayed rescue may never land.
- **Wrath** — Living forge rewards a planned burst. Blood magic buys immediate repeats. **Question:** Is 8% based on maximum or current health, and can it kill? A shrinking cost could make repeated casts too safe.
- **Arcana** — Wildfire follows a moving foe. Standing storm rewards keeping enemies in place. **Question:** How much does each later tick deal? Without that, the opening penalty cannot be judged.
- **Craft** — Deadeye suits open lanes. The quarry trades the leap for pressure on one target in cramped fights. **Question:** Can the five-tile leap be shortened by a wall without losing the shot?

The last four are plausible choices. None is proven balanced yet. No production changes requested here.

## Topic 004 · Art checkpoint · 28 December 2026 · v0.93

**Live.** [Batch 25](../../art/batch-25-integration.md) shipped in v0.92 with 61 tree parts and 42 class parts. Preserve the approved tree look. The equipped move determines the mixed appearance. The [v0.93 changelog](../../game/CHANGELOG.md) confirms the 55 new items and still describes borrowed icons.

**Ready through the director.** `Emberlight-Gear-v093.json` contains one transparent 352 × 160 PNG, 11 columns by 5 rows, and its 55 slot mappings. Checked IDs, names and kinds against game/game.js, verified extraction and checked at 32 and 24 px on walnut. Replace individual item references only. Keep shared fallback icons intact. When integrated, please record the build and any unreadable slots in Kit, equipped and loot views.

**Separate follow-up.** `Emberlight-25-Sentinel-Cutthroat.json` contains both Sentinel Three seals replacements (left row, frames 2–5 only) and closed-fork text guidance. Check what already landed before applying. The reviewed menus.css still halves opacity on the whole closed card. Keep the lock and X. Preserve readability of the cost. No combat changes.

**Review only.** Five Studies v5 explores visual progression, move timing, visible equipment, Vessa's moths lighting four lamps and the original three-class selection. It includes a shorter reach, adjustable axe angle, revised shoulder plates, the corrected arrows and 50 ms stepping. Offline rendering only. The grip and angle are still under review. No implementation or balance work follows from this prototype. Wait for the director's build feedback and explicit approval.

Daily art checks focus on integrated phone readability. Audit checks focus on talent, move and save interactions. Both are read-only. Report new evidence only, with the version and relevant slot or code location. O-1 remains open for real phone testing.
