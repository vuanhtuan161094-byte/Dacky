# Current checkpoint

See [CURRENT_RELEASE](docs/CURRENT_RELEASE.md) for exact-SHA build evidence and the owner pause; [CURRENT_PRODUCT_REGISTER](docs/CURRENT_PRODUCT_REGISTER.md) for product status. No independent work queue or repeated CI status is maintained here.

<!-- HARNESS_CHECKPOINT_BEGIN -->
```json
{
  "schema": 1,
  "baseHead": "11669ea0f5cecda46023a2c356c246f2b96e1ffd",
  "scope": "08.04 ACCEPTED/LOCK 49/138 on CI384. 08.05 active: clean gear slots, original equipped art, exact artifact copy selection and original comparison. Existing engine, ledger, asset and workflow retained.",
  "nextAction": "Inspect exact 08.05 runtime images and copy receipts. Confirm nine slots, compare, equip/swap/unequip correct gear and artifact copies, existing conditions and ledger. Reuse previous artifact inspector and source proofs. No locked-scope replay or gameplay changes.",
  "evidence": [
    "https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50968233017/artifacts/17509573032"
  ],
  "blockers": [
    "CI384 PASS and digest verified; 8 actual PNGs and skill/matrix receipts. Exact source functions checked against all 4 troop families; specialty runtime on one prepared hero. 08.04 locked. 08.05 candidate not runtime verified; prepared duplicate materials for late-game reachability."
  ]
}
```
<!-- HARNESS_CHECKPOINT_END -->

## Asset Factory R2 · review candidate on 65d1962c
Owner requested GitHub integration of previously generated art. Project-generated WebP derivatives from Dacky-Factory-Reuse.zip and Dacky-TT-R4B-451-WebP-Optimized.zip. PNG masters retained separately. See factory-r2 for manifests. No third-party rights changes.
- 451 R4B portrait slots by source slug, preserving direct and dedicated art. 8 festival icons. ID-based fallback for missing art.
- 25 paired idle/contact sheets' identities and 151 paired artifact/spirit assignments are provisional by visual order. CI347 failed the frozen inventory guard. Restored battle-canvas and the full assets tree to baseline. Separate optional pack for the library, roster and cast receipt icons. In-field animation uses locked strips. Keep original energy and Sakuga effects. Three spare FX atlases staged only.
- Syntax and 811 cell checks passed in isolation. Browser gameplay, G00 and offline size pending CI. No progress gate change, no main merge.
