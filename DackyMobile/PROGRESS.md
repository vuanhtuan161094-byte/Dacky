# Current checkpoint

See [CURRENT_RELEASE](docs/CURRENT_RELEASE.md) for exact-SHA build evidence and the owner pause; [CURRENT_PRODUCT_REGISTER](docs/CURRENT_PRODUCT_REGISTER.md) for product status. No independent work queue or repeated CI status is maintained here.

<!-- HARNESS_CHECKPOINT_BEGIN -->
```json
{
  "schema": 1,
  "baseHead": "68f2b800597196cc3fbb064f9efd97971134acd2",
  "scope": "CI351 runtime visual acceptance; 55 decoded offline atlases, 151 artifact pixel checks and 20 native VFX captures. Correct observed RGB black matte in fx18 on transparent arena.; repair observed commander portrait adjacent-cell bleed using exact cell pixel crop",
  "nextAction": "Inspect latest exact-SHA CI for 5040 matte and Trần Ngô commander portrait; no new broad QA, no gameplay changes. Remaining 25-ID animation coverage, 5 boss identity rows and unused HUD semantics stay open.",
  "evidence": [
    "https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50635091599",
    "https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50635091599/artifacts/17370710867",
    "https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50635091599/artifacts/17370122696"
  ],
  "blockers": [
    "New visual correction unverified in browser. CI351 gallery is isolated; not full 25-ID combat playthrough. Five boss rows use unconfirmed shared Tiễn/Tiền Đại Tiên identity; nine HUD symbols lack confirmed consumers."
  ],
  "watched": [
    {
      "path": "DackyMobile/src/battle-canvas.js",
      "blob": "d5edf3f6aca18c3f581e310e4efef5eeaaf47abf"
    },
    {
      "path": "DackyMobile/src/ui.js",
      "blob": "0a16278f00272949481c8acd15ca8e4a0c1f898f"
    }
  ]
}
```
<!-- HARNESS_CHECKPOINT_END -->

## Asset Factory R2 · review candidate on 65d1962c
Owner requested GitHub integration of previously generated art. Project-generated WebP derivatives from Dacky-Factory-Reuse.zip and Dacky-TT-R4B-451-WebP-Optimized.zip. PNG masters retained separately. See factory-r2 for manifests. No third-party rights changes.
- 451 R4B portrait slots by source slug, preserving direct and dedicated art. 8 festival icons. ID-based fallback for missing art.
- 25 paired idle/contact sheets' identities and 151 paired artifact/spirit assignments are provisional by visual order. CI347 failed the frozen inventory guard. Restored battle-canvas and the full assets tree to baseline. Separate optional pack for the library, roster and cast receipt icons. In-field animation uses locked strips. Keep original energy and Sakuga effects. Three spare FX atlases staged only.
- Syntax and 811 cell checks passed in isolation. Browser gameplay, G00 and offline size pending CI. No progress gate change, no main merge.
