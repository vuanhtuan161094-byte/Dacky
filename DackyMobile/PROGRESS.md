# Current checkpoint

See [CURRENT_RELEASE](docs/CURRENT_RELEASE.md) for exact-SHA build evidence and the owner pause; [CURRENT_PRODUCT_REGISTER](docs/CURRENT_PRODUCT_REGISTER.md) for product status. No independent work queue or repeated CI status is maintained here.

<!-- HARNESS_CHECKPOINT_BEGIN -->
```json
{
  "schema": 1,
  "baseHead": "7a329e12d20c32b7aa8bab81bb2d6c09c0854435",
  "scope": "Owner B: lock existing asset integration baseline and resume player 08.01 only. Combat presentation explicitly deferred. Preserve original master pixels, shared portrait policy, 1063 art, all gameplay and Save v4.",
  "nextAction": "Read only scoped 08.01 runtime receipt and actual 1280x720 progression images, fix observed defects, reuse CI341 cancellation evidence and existing V2 reset receipts. Continue 08.02 only after 08.01 functional acceptance.",
  "evidence": [
    "https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50641524820",
    "https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50641524820/artifacts/17373275975"
  ],
  "blockers": [
    "08.01 scoped progression receipt not yet produced; 4951/4920/8742 coverage still to establish from existing evidence. Asset lock covers existing mapped/labelled baseline, not unique art or unidentified legacy item provenance."
  ],
  "watched": [
    {
      "path": "DackyMobile/src/factory-r2.js",
      "blob": "7c126c4d8208cfc4b6f398acc62fa9bde56058c3"
    },
    {
      "path": "DackyMobile/src/ui.js",
      "blob": "82c19e9d08bb921dde98cf8532e27a158356a723"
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
