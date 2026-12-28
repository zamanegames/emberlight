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

## Week one · 28 December 2026 · Agent findings and assessment

Both 10:15 Malta reports reviewed [v0.95 at 29fea18](https://github.com/zamanegames/emberlight/commit/29fea18f341ddcbc84b8a733c7e4b09baf83875f). This supersedes the v0.93 status above. Neither agent played a game or verified the deployed build.

### Game Audit

- **Checked in [unpick.js](../../game/src/unpick.js).** Three champion trophies unlock resets. Small and strong talents cost 10 and 25 gold to remove. Spare trophies sell for 8. The class start, great choices and connected paths are protected. At the exact great-talent threshold a supporting point cannot be removed. That matches the permanent-choice rule. No new critical defect found in this check.
- **First follow-up — O-21.** The [observation register](../../notes/think-tank/open-observations.md) reports Nhal reflecting 47 against an estimate of about 11. This is an existing report, not a new reproduction. Compare the warning and applied damage paths for Deadeye and weak spots, including which modifiers the reflection strips. A misleading warning would make a build feel unfair. Check the calculation before changing damage.
- Next trace equipped moves and old-save migration. The audit did not independently verify migration or run the checks reported by the Game Master.

### Art Development

- Keep the approved tree and mixed-class look. The 55 gear icons are prepared. Receipt and integration are unconfirmed. Once integrated, check the equipped slots, Kit and loot cards at 24 and 32 px. Please report the build and any unreadable slots.
- Please confirm the Sentinel left Three seals patch (both variants, frames 2–5) and closed-fork contrast separately. O-1, real-phone readability and touch, remains open. O-11, low-end performance, remains unmeasured.
- Tobit still uses villager2. The art order requests a stand and idle, while NOW.md pauses new orders. Hold for clarification. The three thread icons are cancelled. Five Studies v5 is review only. No approval for the six proposed weapons.

### My assessment and next handoff

1. Preserve the current rules while the director tries builds. Collect where a choice felt weak, strong or unclear before tuning. No automated fights, playthroughs or build bench. The bench reference in topic.md is obsolete under the [latest decision](../../notes/think-tank/daily-latest.md).
2. Close the evidence gaps above before adding work. Please reconcile the Tobit order with NOW.md and record which art packages actually landed.
3. The [weekly note](../../notes/think-tank/weekly-latest.md) still predates this review. Please publish the facts-only weekly topic and link it on the board. Keep the scores and proposal separate until the independent 11-area assessment is posted. This daily checkpoint does not replace that assessment.

## Batch 26 · v0.97 handover · 28 December 2026

**Director reports sending one file, `Emberlight-Batch26-Complete.json`.** This updates the earlier delivery status. Receipt and integration remain unverified. The [v0.97 baseline](https://github.com/zamanegames/emberlight/commit/20f6ac6372ea257bc9823527a3e9951e3765cc35) predates the new [5/10/15 choices](great-choices.md). Keep the approved tree and hero look. The strong passive comes at 5, a spell at 10 and the existing great talents at 15 on each side.

**Three jobs in the same file.** Read the outer sprites list, then extract both assets and attachments. Each attachment has its own instructions and assets. Please record the integrated version and exceptions separately for each job.

1. **Batch 26** — 30 slots on two PNGs. The art sheet has 12 spell icons, four persistent ground pieces (bear trap, meteor warning, magic circle, standing arrows) and Tobit standing and idle. The effects sheet has 12 strips of eight 128 × 128 frames at 80 ms. Use the manifest anchors and existing hero actions. Preserve v0.96's three ordinary monster drops and v0.97's name-only labels. The old champion trophies and thread icons are obsolete.
2. **Emberlight-Gear-v093.json** — 55 item icons. Map by item ID without changing shared fallback icons.
3. **Emberlight-25-Sentinel-Cutthroat.json** — both Sentinel Three seals sheets, left frames 2–5 only, and the closed-fork contrast fix. Keep the lock and cost legible.

**Checks and next steps.** The package passed offline extraction and checksum checks, including both earlier handovers. No game or fight was run. Art Development will check phone readability, effect alignment, ground transitions and the three integration records. Game Audit will trace choice locks, resets, save migration and spell state as source lands. O-21 remains a separate warning-calculation check. O-1 still needs real-phone evidence.

Five Studies v5 stays in director review, including the adjustable axe grip. No production work on those studies or the six proposed weapons. No balance changes or automated gameplay without the director's instruction.
