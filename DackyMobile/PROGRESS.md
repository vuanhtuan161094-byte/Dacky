# Current checkpoint

See [CURRENT_RELEASE](docs/CURRENT_RELEASE.md) for exact-SHA build evidence and the owner pause; [CURRENT_PRODUCT_REGISTER](docs/CURRENT_PRODUCT_REGISTER.md) for product status. No independent work queue or repeated CI status is maintained here.

<!-- HARNESS_CHECKPOINT_BEGIN -->
```json
{
  "schema": 1,
  "baseHead": "c25946edcc4413ddc6ee5e20d145a82e02149046",
  "scope": "09.03 targeted source opening correction. CI391 PASS with 13 PNGs and actual restore, XP, ticket, gold, missing target and missing key receipts. Visual inspection revealed source ×N held in weightText instead of quantityText; 6051 gave nine singles rather than source 52. Normalize only explicit supported item multipliers within existing 1–500 range (875 reward entries in 244 chests); keep original weights, provenance, Engine, odds and HOLD unchanged. UI avoids duplicate multiplier display.",
  "nextAction": "Inspect targeted 09.03 runtime only: 6051 must grant nine types totaling 52, 6175 missing key remains blocked, 6185 consumes chest plus key 4679 and grants 5+1 from source. Reuse CI391 non-chest receipts; no registry replay or broad QA. If images and exact debits/credits PASS, lock 09.03 then 09.04. No game-rule design change or main merge.",
  "evidence": [
    "https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50998265551/artifacts/17521187629"
  ],
  "blockers": [
    "CI391 exact PASS and SHA256 8469ba98affad25a3ad4aada2a949b5ec7c7d588014cb6f08c9088766fcb745a verified; 13 1280x720 PNGs inspected. Restore 1→268, XP+1000, ticket+1, gold+6849.72735, missing speed target and key blocked. Chest UI disclosed source quantities but actual 9×1; prior fixture used engine-derived expected output, masking mismatch. Source-conformance correction changes erroneous quantities, not odds/balance rules. 15 ambiguous or unsupported multiplier rows not normalized; existing unsupported troop adapters/HOLD preserved. New exact runtime required; 53/138 unchanged. Manual Harness route."
  ]
}
```
<!-- HARNESS_CHECKPOINT_END -->

## Asset Factory R2 · review candidate on 65d1962c
Owner requested GitHub integration of previously generated art. Project-generated WebP derivatives from Dacky-Factory-Reuse.zip and Dacky-TT-R4B-451-WebP-Optimized.zip. PNG masters retained separately. See factory-r2 for manifests. No third-party rights changes.
- 451 R4B portrait slots by source slug, preserving direct and dedicated art. 8 festival icons. ID-based fallback for missing art.
- 25 paired idle/contact sheets' identities and 151 paired artifact/spirit assignments are provisional by visual order. CI347 failed the frozen inventory guard. Restored battle-canvas and the full assets tree to baseline. Separate optional pack for the library, roster and cast receipt icons. In-field animation uses locked strips. Keep original energy and Sakuga effects. Three spare FX atlases staged only.
- Syntax and 811 cell checks passed in isolation. Browser gameplay, G00 and offline size pending CI. No progress gate change, no main merge.
