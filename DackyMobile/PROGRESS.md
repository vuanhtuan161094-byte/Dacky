# Current checkpoint

See [CURRENT_RELEASE](docs/CURRENT_RELEASE.md) for exact-SHA build evidence and the owner pause; [CURRENT_PRODUCT_REGISTER](docs/CURRENT_PRODUCT_REGISTER.md) for product status. No independent work queue or repeated CI status is maintained here.

<!-- HARNESS_CHECKPOINT_BEGIN -->
```json
{
  "schema": 1,
  "baseHead": "24f1dcbdbe54be204f624752c579fe67fe9e1dcd",
  "scope": "CB01–11 combat, replay, map, HUD and Studio candidate 2a9f920, 45/138 retained",
  "nextAction": "Review multi-squad, duel, retreat, Boss and full arrival-to-return coverage. Inspect partial control bounds and siege frame pacing. Verify file protocol and branch CI, retain 08.01 as paused player pointer.",
  "evidence": [
    "https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50577897729"
  ],
  "blockers": [
    "Baseline failed grouped Chromium step. Candidate only tested locally. Managed browser blocked file URL. See CURRENT_RELEASE for evidence.",
    "Shared HD roles lack distinct action strips outside spear. Full commercial acceptance pending."
  ],
  "watched": [
    {
      "path": "DackyMobile/src/battle-presentation.js",
      "blob": "739142bd15d38639a4893facf29eac9ecba306d4"
    },
    {
      "path": "DackyMobile/src/battle-canvas.js",
      "blob": "0ba777da0ad6227b70c6f9ba817cc19a20e18465"
    },
    {
      "path": "DackyMobile/src/ui.js",
      "blob": "01744f344afa849ffc31b6ec7c98c3f2956a6fd1"
    },
    {
      "path": "DackyMobile/src/main.js",
      "blob": "54e36e22bc9f0ac9c7064a140e3ec1be1999de10"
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
      "blob": "6a5f5fa1d8fa0a193a8527f98f7759063621b1b3"
    },
    {
      "path": "DackyMobile/native-ui.css",
      "blob": "cfffc48b0880f1975304fcaf6b3b456af7ac78c4"
    },
    {
      "path": "DackyMobile/scripts/build.mjs",
      "blob": "ff2cab99d7a12ad295c340932ba7023769e4bedd"
    },
    {
      "path": "DackyMobile/docs/PLAYER_ACCEPTANCE_CHECKLIST.md",
      "blob": "133d11e0aebf04818f19011f572263663947ccc9"
    }
  ]
}
```
<!-- HARNESS_CHECKPOINT_END -->
