# Current checkpoint

See [CURRENT_RELEASE](docs/CURRENT_RELEASE.md) for exact-SHA build evidence and the owner pause; [CURRENT_PRODUCT_REGISTER](docs/CURRENT_PRODUCT_REGISTER.md) for product status. No independent work queue or repeated CI status is maintained here.

<!-- HARNESS_CHECKPOINT_BEGIN -->
```json
{
  "schema": 1,
  "baseHead": "bab2e50d2093aeafc139ebbd4f4369de56de1833",
  "scope": "Factory R2 runtime integration candidate: eight atlas paths, combat grid frames, contact energy, governor layout, HUD and replay capture navigation",
  "nextAction": "Read exact push CI and inspect live/replay 1280x720. Verify all catalog and boss consumer mappings, do not lock Combat or resume 08.01 until evidence.",
  "evidence": [
    "https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50622629024"
  ],
  "blockers": [
    "New CI and visual evidence pending. Full catalog and boss runtime parity not independently accepted."
  ],
  "watched": [
    {
      "path": "DackyMobile/src/factory-r2.js",
      "blob": "e1bbaea1477201b647b2f4ed022c0e6244e36818"
    },
    {
      "path": "DackyMobile/src/battle-canvas.js",
      "blob": "73a374fcff39b61fea659dd0fd92d1b666e624bb"
    },
    {
      "path": "DackyMobile/src/battle-energy.js",
      "blob": "bc67e0988234c5187c77ec049bdd27b07ef6d9e2"
    },
    {
      "path": "DackyMobile/scripts/build.mjs",
      "blob": "c753ff1d05d779e812cff683c7f0f98a12860aba"
    },
    {
      "path": "DackyMobile/src/ui.js",
      "blob": "8bc3779088463cf229000c31c3bfe9d35e430242"
    },
    {
      "path": "DackyMobile/native-ui.css",
      "blob": "8960daafa0f0b02a45c2d98cc2ed663e402cd2ec"
    },
    {
      "path": "DackyMobile/qa/premium-vfx-chromium.py",
      "blob": "7016c4d09c34df7a450e684cb397e9371e2143e3"
    },
    {
      "path": "DackyMobile/tests/factory-r2.test.js",
      "blob": "f94e09f6266615013325dc212a586794758f1cae"
    },
    {
      "path": ".github/workflows/dacky-premium-runtime-sync.yml",
      "blob": "c0b4460ba30dc4225e7e44ba9943da9eb1f9f733"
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
