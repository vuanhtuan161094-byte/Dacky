# Current checkpoint

See [CURRENT_RELEASE](docs/CURRENT_RELEASE.md) for exact-SHA build evidence and the owner pause; [CURRENT_PRODUCT_REGISTER](docs/CURRENT_PRODUCT_REGISTER.md) for product status. No independent work queue or repeated CI status is maintained here.

<!-- HARNESS_CHECKPOINT_BEGIN -->
```json
{
  "schema": 1,
  "baseHead": "f01cccc746f21f0e61403af4dca03cc57467afd5",
  "scope": "Combat R2 a797411 · four active roles and 25 D02 bindings. Prior 45/138 unchanged",
  "nextAction": "Review multi-squad, duel, retreat, Boss and full arrival-to-return coverage. Inspect partial control bounds and siege frame pacing. Verify file protocol and branch CI, retain 08.01 as paused player pointer.",
  "evidence": [
    "https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50588946806"
  ],
  "blockers": [
    "Inherited file boot passed. Verify R2 CI, atlas motion, retreat, duel, Boss and frame pacing before acceptance."
  ],
  "watched": [
    {
      "path": "DackyMobile/src/battle-presentation.js",
      "blob": "739142bd15d38639a4893facf29eac9ecba306d4"
    },
    {
      "path": "DackyMobile/src/battle-canvas.js",
      "blob": "bb1d38ae1e2f276a1816c5c4666efa8b0c88e19c"
    },
    {
      "path": "DackyMobile/src/ui.js",
      "blob": "01744f344afa849ffc31b6ec7c98c3f2956a6fd1"
    },
    {
      "path": "DackyMobile/src/main.js",
      "blob": "0b685520074a48ac8857b13f2d05afc0cdb6d5e7"
    },
    {
      "path": "DackyMobile/src/operations-ui.js",
      "blob": "447cdb99dc15a057bed0aacea1fbcbdf39122358"
    },
    {
      "path": "DackyMobile/src/visual-studio.js",
      "blob": "7a08752ee67e318f0b98ce5bef9fe4c97b2fc7c8"
    },
    {
      "path": "DackyMobile/scripts/combat-atlas.json",
      "blob": "f0d52ad8b8eee59f38ab3f36eb2fef7b610c97d4"
    },
    {
      "path": "DackyMobile/native-ui.css",
      "blob": "67900ebafb9ea0ebb88d5ae7c3b5f656dedb4753"
    },
    {
      "path": "DackyMobile/scripts/build.mjs",
      "blob": "c4c3d5e5f29cdeb3f125dd5f186c530b4fe25914"
    },
    {
      "path": "DackyMobile/docs/PLAYER_ACCEPTANCE_CHECKLIST.md",
      "blob": "133d11e0aebf04818f19011f572263663947ccc9"
    },
    {
      "path": "DackyMobile/src/troop-art-r121.js",
      "blob": "2f862a52518cc550f4625c7632bb41600c30d0dc"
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
