# Current checkpoint

See [CURRENT_RELEASE](docs/CURRENT_RELEASE.md) for exact-SHA build evidence and the owner pause; [CURRENT_PRODUCT_REGISTER](docs/CURRENT_PRODUCT_REGISTER.md) for product status. No independent work queue or repeated CI status is maintained here.

<!-- HARNESS_CHECKPOINT_BEGIN -->
```json
{
  "schema": 1,
  "baseHead": "2725dd8696ba3adf46a240f2804ffa55ecdd94cd",
  "scope": "MAP11 source-footprint visual candidate; actual D06 reserved capital/city/shrine cells previously rendered as empty grass. Native source raster visually aligned to real reserved footprint; original hitboxes, IDs and gameplay unchanged. Source battle-wreckage raster recovery, no synthetic resource cells. Restore semantic metadata without overpowering source texture.",
  "nextAction": "Inspect only 11.01 scoped map art captures at exact new SHA; compare CI410 original visual and CI414 regression. Do not repeat supply transaction, do not certify visual LOCK without actual runtime inspection. New forest/lake/mine/shrine master replacements rejected for now: source composites did not clearly improve existing art.",
  "evidence": [
    "https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/51247920419",
    "https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/51244804067",
    "https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/51243513670",
    "https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/51240211256"
  ],
  "blockers": [
    "CI414 broad scope FAIL: legacy hidden-control selectors and G00; not equivalent to scoped map acceptance. No gameplay changes authorized. Actual art comparison pending scoped Chromium. Local Chromium navigation blocked by environment. No new independent Blender master certified. Combat/report and main untouched."
  ]
}
```
<!-- HARNESS_CHECKPOINT_END -->

## Asset Factory R2 · review candidate on 65d1962c
Owner requested GitHub integration of previously generated art. Project-generated WebP derivatives from Dacky-Factory-Reuse.zip and Dacky-TT-R4B-451-WebP-Optimized.zip. PNG masters retained separately. See factory-r2 for manifests. No third-party rights changes.
- 451 R4B portrait slots by source slug, preserving direct and dedicated art. 8 festival icons. ID-based fallback for missing art.
- 25 paired idle/contact sheets' identities and 151 paired artifact/spirit assignments are provisional by visual order. CI347 failed the frozen inventory guard. Restored battle-canvas and the full assets tree to baseline. Separate optional pack for the library, roster and cast receipt icons. In-field animation uses locked strips. Keep original energy and Sakuga effects. Three spare FX atlases staged only.
- Syntax and 811 cell checks passed in isolation. Browser gameplay, G00 and offline size pending CI. No progress gate change, no main merge.
