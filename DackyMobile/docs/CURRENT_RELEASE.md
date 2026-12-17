# Dacky — CURRENT RELEASE / single entry

Updated 2026-12-17 ICT. ONE GAME · Web Desktop · Save v4. Development reopened; final owner acceptance pending.

## Current owner pause and technical evidence

- Commercial R3 remains paused. [CI274 PASS](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/49966422785), exact game revision [b7172293](https://github.com/vuanhtuan161094-byte/Dacky/commit/b717229310ab82f0cc28faefecd50b299b308bc9), completed 2026-12-17 03:31:55 UTC. Technical success is not commercial art acceptance.
- CI274 standalone HTML: 90,137,136 bytes; SHA-256 `089f68da1f257c6f7b939197545cfb06d248b488562c2dbf4df12bd48782a8c6` (CI log, not independently downloaded); [single HTML ZIP](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/49966422785/artifacts/17076448925).
- Latest verified maintenance candidate: [CI276 PASS](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/49971796573), exact SHA `500c700cfde041074890b4aaeb3d7cf71e71e165`; [standalone HTML ZIP](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/49971796573/artifacts/17080121319), HTML 90,137,136 B, SHA-256 `a94cadab880b6ff3d275a056cfb1eb4c0f4dacb4442403f116908687140b5047` per CI log. Not an owner-accepted release.
- Active owner scope: repository optimization only. [Product register](CURRENT_PRODUCT_REGISTER.md) and [player checklist](PLAYER_ACCEPTANCE_CHECKLIST.md) remain references for the paused player work. No gameplay, art, database or Save changes.

## Last owner-accepted executable (historical baseline)

- Accepted exact build revision: `f892dd09afa2c09c0695fea112e7c8969b777f6d`, branch `review/dacky-premium-visual-rebuild`.
- [CI220 PASS](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/49617211048), exact head verified completed success.
- [Official CI220 artifact](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/49617211048/artifacts/16918127990), ID 16918127990, expires 2027-03-15 18:37:48 UTC.
- Original ZIP size: 435,936,294 bytes. Independently calculated SHA-256 exactly matches GitHub: `d0dab37f22639d51932b95c0248b1de34fb8798cd9e98d2c37696fea1bc8fa5f`.
- Delivered file: `Dacky-FINAL-CI220.html`, extracted unchanged from the sole `dist/offline.html` archive entry. Size 81,201,593 bytes. Independently calculated HTML SHA-256: `9185733304dd453ba18ac1ed1fcde6f537d5737d5c51361af1a5990eb7e03711`.
- Open the standalone HTML in a desktop browser. Export the current Save v4 JSON before replacing an older HTML; import that save if local browser storage is not shared across file paths. Preserve existing saves. No release deployment or GitHub Releases publication.

## Repository optimization baseline

Measured at `f1d3c391f703081657d4117417d88847ac7e73be` from full non-truncated Git tree: 4,958 blobs / 436,138,216 logical bytes; docs 172,537,238 B, research 136,151,358 B, src 55,849,606 B, assets 53,724,733 B. 162 identical-blob groups / 6,790,817 B of repeated logical paths; not proven removable or equivalent to Git pack savings. 28 workflow files, not 28 active triggers. GitHub repository size: 855,312 KiB. Preserve master art, provenance, ID aliases, migrations, history and guards.
CI274: 844 s elapsed, 98 npm packages installed, build log 21 s, 8 artifacts / 675,147,331 compressed bytes. [CI275 PASS](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/49968862194) exact SHA `74bb29ffb4e779e7641c8755844b09f7e626be50`: 942 s elapsed; 615,272,511 total artifact bytes (−59,874,820), aggregate 393,549,056 B (−63,527,539); offline HTML unchanged in size (90,137,136 B), SHA-256 `9efc954da04f0b790564bdc85a6b4dbd28256aec6d3f1c5a42c3d177ea46f58c` per CI log. No CI speedup. Build already reuses identical asset data and losslessly compresses JS; no runtime speedup claimed. Canonical full-run artifact policy: standalone ZIP is the primary HTML delivery; aggregate evidence retains checksum and includes HTML only if the standalone upload did not succeed. No prior artifact deleted. Artifact reduction verified by CI275. CI276 verified 125 repeated module reads (55,870,569 B) and 245 repeated verified asset reads (31,826,476 B) eliminated; gzip JS and offline HTML sizes unchanged. CI276 inventory log: 290 JS/MJS/CJS files, no bare import candidates, one static entry-unreached module (`src/combat/progression-v3.js`) retained because sw.js and tests/combat-v3.test.js consume it. CSS repeated lines (76 groups) are not proof of cascade-equivalent removal; 162 duplicate blob groups remain protected by asset IDs/master provenance. No runtime speedup claimed.

Cleanup candidate: skip npm ci in canonical Web CI only (98 historical Capacitor packages); preserve package.json, lockfile, Android tooling and other workflows. CI276 current-branch grep lists Capacitor references only in native settings, package/lock and inventory. Remove obsolete ignored generated `combat-review-dist/gameplay-coverage-p20.json` (1,380,684 B): CI276 filename grep found inventory script only; directory consumers write review output, current coverage generator writes `gameplay-ledger-p31.json`. [Exact historical P20 report](https://github.com/vuanhtuan161094-byte/Dacky/blob/500c700cfde041074890b4aaeb3d7cf71e71e165/DackyMobile/combat-review-dist/gameplay-coverage-p20.json) remains available. No new tool, workflow, QA gate, art, gameplay, data or save edits. Exact-head build and runtime result pending.

## Authority

[CURRENT_PRODUCT_REGISTER](CURRENT_PRODUCT_REGISTER.md) → [DECISIONS](../DECISIONS.md) → actual consumer and unsuperseded owner locks. [Skill harness](../../.agents/harness/README.md). [Historical CI224–273 candidate notes and unresolved consumer evidence](https://github.com/vuanhtuan161094-byte/Dacky/blob/f1d3c391f703081657d4117417d88847ac7e73be/DackyMobile/docs/CURRENT_RELEASE.md) are preserved at the exact pre-optimization revision, not active tasks. No new release designation until owner acceptance.
