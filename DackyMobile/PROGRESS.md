# Current checkpoint

See [CURRENT_RELEASE](docs/CURRENT_RELEASE.md) for exact-SHA build evidence and the owner pause; [CURRENT_PRODUCT_REGISTER](docs/CURRENT_PRODUCT_REGISTER.md) for product status. No independent work queue or repeated CI status is maintained here.

<!-- HARNESS_CHECKPOINT_BEGIN -->
```json
{
  "schema": 1,
  "baseHead": "99d5871c38459003c100c32250e7f0fb39e144ae",
  "scope": "11.01 ORIGINAL WORLD MAP FIDELITY [map-art]; canonical tile art anchor; compact level badge; resource levels at local zoom; original client renderer/source archive reviewed; local D06 footprint/roads retained and explicitly distinguished from source",
  "nextAction": "Inspect actual local and overview images; confirm no stretched badge or art displacement. Keep CI412/413 convoy evidence; no combat/report/Save changes. HOLD exact original footprint and roads.",
  "evidence": [
    "https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/51251456428",
    "https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/46402796268/artifacts/15370721844"
  ],
  "blockers": [
    "Original server footprint and road geometry unverified. D06 local multi-cell footprint and fixed terrain were owner-locked; changing them is gameplay migration, not visual patch. Runtime visual acceptance pending."
  ]
}
```
<!-- HARNESS_CHECKPOINT_END -->

## Asset Factory R2 · review candidate on 65d1962c
Owner requested GitHub integration of previously generated art. Project-generated WebP derivatives from Dacky-Factory-Reuse.zip and Dacky-TT-R4B-451-WebP-Optimized.zip. PNG masters retained separately. See factory-r2 for manifests. No third-party rights changes.
- 451 R4B portrait slots by source slug, preserving direct and dedicated art. 8 festival icons. ID-based fallback for missing art.
- 25 paired idle/contact sheets' identities and 151 paired artifact/spirit assignments are provisional by visual order. CI347 failed the frozen inventory guard. Restored battle-canvas and the full assets tree to baseline. Separate optional pack for the library, roster and cast receipt icons. In-field animation uses locked strips. Keep original energy and Sakuga effects. Three spare FX atlases staged only.
- Syntax and 811 cell checks passed in isolation. Browser gameplay, G00 and offline size pending CI. No progress gate change, no main merge.
