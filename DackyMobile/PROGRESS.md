# Current checkpoint

See [CURRENT_RELEASE](docs/CURRENT_RELEASE.md) for exact-SHA build evidence and the owner pause; [CURRENT_PRODUCT_REGISTER](docs/CURRENT_PRODUCT_REGISTER.md) for product status. No independent work queue or repeated CI status is maintained here.

<!-- HARNESS_CHECKPOINT_BEGIN -->
```json
{
  "schema": 1,
  "baseHead": "6f6d60a581c9fc64f2d34983d9fbbc01755facf9",
  "scope": "08.05 targeted visual closure. CI385 exact functional PASS, two ordinary gear copies and two artifact copies preserved through actual equip/swap/unequip. Fix inherited 1:1 aspect ratio clipping third loadout row; expand existing slot-filtered comparison horizontally only on disclosure. No engine/asset changes.",
  "nextAction": "Inspect exact corrected 1280x720 loadout and both comparison images; reuse CI385 receipts and previous four filled artifact slots evidence. Only close 08.05 when all nine slots and opened comparison fit; then 08.06. Existing scoped runner only, no locked scope replay.",
  "evidence": [
    "https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50969810456/artifacts/17510107172"
  ],
  "blockers": [
    "CI385 PASS at 6f6d60a; verified ZIP SHA256 ceedfe993393ed22c283ac5e085c06c5db3abe5a74f64708031afad944c34c61; ten 1280x720 screenshots inspected. Ordinary gear mobile-good-7232 copies 5/4 and artifact item-1553 copies 4/3 returned; no errors. Images show inherited square sizing hides last three slots below fold and both comparison cards extend below popup. Targeted layout correction and actual viewport assertions, new visual evidence required. 49/138 unchanged; no 08.06 yet. Manual Harness route."
  ]
}
```
<!-- HARNESS_CHECKPOINT_END -->

## Asset Factory R2 · review candidate on 65d1962c
Owner requested GitHub integration of previously generated art. Project-generated WebP derivatives from Dacky-Factory-Reuse.zip and Dacky-TT-R4B-451-WebP-Optimized.zip. PNG masters retained separately. See factory-r2 for manifests. No third-party rights changes.
- 451 R4B portrait slots by source slug, preserving direct and dedicated art. 8 festival icons. ID-based fallback for missing art.
- 25 paired idle/contact sheets' identities and 151 paired artifact/spirit assignments are provisional by visual order. CI347 failed the frozen inventory guard. Restored battle-canvas and the full assets tree to baseline. Separate optional pack for the library, roster and cast receipt icons. In-field animation uses locked strips. Keep original energy and Sakuga effects. Three spare FX atlases staged only.
- Syntax and 811 cell checks passed in isolation. Browser gameplay, G00 and offline size pending CI. No progress gate change, no main merge.
