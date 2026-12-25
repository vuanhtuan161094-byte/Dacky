# Canonical branch reconciliation — 2026-12-16

Active product: review/dacky-premium-visual-rebuild. Accepted release: CI220 f892dd09 (historical). Adopt complete premium tree at b074f9cd67015b43a61cb61755a00c627bfc1acb; merge ancestry of integration cc960a4e7bb752ddfa3e83865f9fb699f0ca62db without overwriting newer runtime/assets with older engine/UI/legacy reward changes. The earlier 9c38ecdf placeholder rank refactor is superseded by the approved offline reconstruction; no legacy reward action is reactivated.

The integration branch was 4 commits ahead and 249 behind the premium branch relative to 43130765. All integration-only diffs were CI or placeholder rank changes. Preserve CI consolidation (21 on-demand workflows); retain the exact premium regression/build workflow as the sole auto-trigger on active development. Former integration finalization becomes on-demand, not a separate release authority. No automatic deployment added. No main merge, force push, Save migration or asset changes.

Branch disposition (GitHub compare vs cc960a4e): main, feature/dacky-v1-production, feature/dacky-product-completion, integration/dacky-one-game-v1, review/dacky-art01-city are ancestors. Other divergent historical review/feature branches are not automatically merged: combat-core +23, premium-combat +1, combat-fidelity +16, art-direction +32, asset-factory +33, combat-density +14; compare exact blobs/consumers before adopting unique changes. TRM raster, PF05 evidence and TRM04 QA branches are evidence/parallel candidates; no deletion or blanket merge. Deploy is output only. Do not read old work queues as pending tasks.

Use CURRENT_PRODUCT_REGISTER and CURRENT_RELEASE as entry points. Historical D01–D08, source data, migrations, original assets and receipts remain preserved; delete only after reachability and Save v4 proof. Full per-ID/branch-only delta audit still pending. This merge is not final release acceptance.

## 2026-12-25 — current safe branch comparison
Observed canonical baseline 7a3191460805d3e8bc75df5be9fa52f00fddfc6f: 5057 blobs; all 17 returned recursive trees were non-truncated. Raw tip-vs-active path/blob counts (not merge-base divergence and not the old 96/305 subset). Includes deploy output. Exact branch refs retained. No source, Save, art or branch deletion. Current path is product authority; variants remain historical evidence; branch-only files kept in original refs, no blanket migration or claim of semantic equivalence.

| Branch | Pinned head | Changed blob occurrences | Branch-only occurrences |
|---|---|---:|---:|
| deploy/dacky-one-game-v1 | 3979e34745ec0984b9f3049cb6055ff72a5a6714 | 0 | 2716 |
| feature/dacky-combat-core | 1d5df57e2b72d141c845b352b67d9e2c312d4d08 | 52 | 21 |
| feature/dacky-premium-combat | a2a34a2adae7a101537a8f01a10c82e3165c70f2 | 88 | 321 |
| feature/dacky-product-completion | 5a52999479137a6fbd77c7c99ca1c7cbda23a6ef | 62 | 158 |
| feature/dacky-v1-production | 5644bbb66009e74e4182e8a25abb05d30c5e910d | 30 | 21 |
| integration/dacky-one-game-v1 | af6034b0252264e6103f20bb7dc92a801d260f0d | 57 | 128 |
| integration/dacky-total-finalization | 86f3bca9a7374539cc7d6e3189798a647bc6f8be | 95 | 1 |
| main | c7903e2a5f6df4395af6066815ab7c43c06a3dd0 | 31 | 17 |
| qa/trm04-ci198-evidence | 7f77d0b517778f8367bb829aa2cc36d666e7c36e | 120 | 3 |
| review/dacky-art01-city | 41455f6c1888b981a5a2351654fbc7c1e056cfd4 | 61 | 128 |
| review/dacky-art-direction | 304f47e890e86a40379c32ab738429071ad7f306 | 61 | 339 |
| review/dacky-asset-factory | 8c066116a38c74ab9be84e488017ed66ecbe1c3c | 61 | 180 |
| review/dacky-combat-density-r2 | 69e3bf337ea5a4acc6e4fc108e719267d715145b | 92 | 328 |
| review/dacky-combat-fidelity | 26dd978b3ed516134771b66a9c943169303f4d89 | 61 | 129 |
| review/dacky-premium-visual-rebuild | 7a3191460805d3e8bc75df5be9fa52f00fddfc6f | 0 | 0 |
| review/pf05-vfx-evidence | b36814cd0cd0084ed1b0537c981c857b4ace4e6a | 119 | 5 |
| review/total-ui-raster-migration | 0274882a401956394aae615cc20d44c2874ae4f0 | 156 | 13 |

Totals 1146 changed and 4508 branch-only occurrences; deployment-only output 2716. Historical-only src names: hd-army-art.js, reuse-battle-art.js, cavalry-atlases-r121.js, cavalry-atlases-r122.js, spear-atlases-r121.js, troop-art-r11.js, ui-raster-r2.js. Do not resurrect or delete. Their absence is not proof of equivalent implementation; current build's static dependency inventory and isolated file boot are the next evidence. The previous 96/305 subset was not separately enumerated; do not claim an exhaustive semantic review. 24.04 remains partial until current consumer evidence and precise disposition. No destructive optimization.
