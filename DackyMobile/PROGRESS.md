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

## MAP11 owner geometry revision — 2026-12-23

Owner approved removing local D06 artificial road bands and multi-cell auxiliary reservations. Retain 512x512 coordinate space, capital/city/shrine IDs and anchors, reserved encounter self-anchors, rivers/crossings and ridge rules. Existing saves retain their shrine registry (no re-placement), territory records, persisted troop orders/routes/clocks and convoy ledgers. Release auxiliary landmarkCells entries where key differs from owner; migration is idempotent, no Save version or store change. New worlds reserve only actual anchors. Newly generated former road cells follow the existing deterministic resource distribution; no claimed recovery of original server terrain. New route quotes may change because road discounts no longer apply; existing order route clocks are not rewritten. CI416 full accidentally ran because marker was [11.01]; use [player 11.01] [map-art] [world-geometry] and existing scoped visual/navigation receipt. CI412/413 convoy receipts retained, no repeat settlement. Original server geometry remains unverified; no combat/report/assets/main changes. Runtime acceptance pending.

## MAP11 CI417 acceptance follow-up

CI 51270845451 at 7b6bf897: 13 real runtime captures inspected; artificial grass voids resolved in sampled scenes, capital/shrine anchor and compact level badges visually improved. 73 unique cities and 624 unique shrines, supply 100 and 10 escorts returned, reload receipt PASS. The event-payload dependent geometry assertion did not run (receipt omitted geometry); fix scope marker lookup from checkout SHA, seed a disposable legacy auxiliary reservation before browser boot, verify exact shrine registry/owned identity/garrison and persistence on reload, and capture actual recovering plot. Increase only the state overlay derivative display detail from existing troop/ruins raster; leave original terrain/city masters unchanged. No repeat supply transaction for this map-art scope. In-flight pre-migration army route not covered by CI417; do not claim full migration acceptance until evidence. No combat/report/main changes.
