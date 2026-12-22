# Emberfall source artwork — visual design, 2026-12-22

Source drafts, not integrated or approved as finished sprites. Lantern Gothic selected in the visual-design workspace. Follow [technical spec](../docs/art-technical-spec.md). Claude owns implementation.

| Source under source/emberfall/ | Actual dimensions | Target |
|---|---|---|
| cottage-source.png | 1312×1199 | 96×96 |
| tree-a-source.png | 1199×1312 | 96×112 |
| tree-b-source.png | 1199×1312 | 96×112 |
| emberlight-base-source.png | 1254×1254 | tile anchor per spec |
| emberlight-flame-source.png | 1254×1254 | separate effect |
| production-set-a-reference.png | 1536×1024 | reference only |

Confirmed: one object per image, flat #FF00FF or transparent; buildings front-facing top-down three-quarter only. Neutral daylight, top-left light, no baked ground shadows or glow. Flame separate from base. Claude cuts and integrates.

Open checks: cottage has illuminated windows/lanterns; trees too similar; stone base too isometric. Exact chroma key and native pixel grid unverified. Flame is one frame, not an animation. Validate at target size and in renderer. Q3 remains open. No gameplay changes.
