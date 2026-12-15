# AMD-R2 — OWNER DESIGN LOCK (2026-12-15)

Status: OWNER APPROVED D01–D08=B; implementation NOT YET ACCEPTED.
Authority: owner approval 2026-12-15 16:03:32 UTC and execution authorization 16:07:24 UTC, reconfirmed 16:33:21 UTC. PFE212 baseline CI213 (7f94a2b039da88e4bf1196229c2e36adba587364) failed WORLD COMMAND due to missing g03Slots import in main.js mountainSuggest; this repair changes UI import only. Require successor baseline runtime PASS before gameplay changes. No merge main.

## Owner decisions
| ID | Approved B |
|---|---|
| D01 | Tiên Sơn: 12 ordinary valid starts per account per UTC day; one successful clear per floor per cycle; defeat may retry only with available starts. Zero HL. Apply manual and auto equally. |
| D02 | Existing Khóa Thời Gian (4408): selected mountain only; reset eligibility of floors already won in the current day, up to 4 additional starts per item, max 3 items/day; max 12 extra and 24 total starts/day. Extra starts restricted to reopened floors, no reset of permanent progression. No consumption without valid reset. |
| D03 | Phong Thần Tháp: restore 10 valid starts per UTC day; retain first-clear source rewards, replay 50% gold/food, original D07 XP and R2 skill points, replay fame=0. No new tower reset item. |
| D04 | G01 unchanged in its entirety: 6 mountain and 2 boss daily evaluations, per-node UTC-day gate, selection/IDs/weights/binding/pending/first and battle receipts. Reset never increases G01. Any G01 change requires separate explicit owner approval. |
| D05 | Auto admission checks both actual HP and MP; proposed defaults mountain 80%/60%, tower 50%/30%; configurable auto safety only. Preserve canonical recovery and manual combat. |
| D06 | Auto item use only explicit opt-in and bounded player budget; default off. No unauthorized spending or substitute items. Use actual existing legal consumers. |
| D07 | Persist validated configuration; auto stopped on new/load/import/reload, explicit restart; no retroactive auto battles. |
| D08 | Multiple owner-selected teams within existing G03 slots, deployment, leadership, station, squad and reserve rules; no overlapping heroes/orders. |

## Scope and precedence
Only unlimited Tiên Sơn battle admission (TPE01) and unlimited tower admission (MIL-R7) and directly related reset/scheduler/UI/test contracts are superseded. All unrelated LOCKs remain: ONE GAME, offline Web Desktop, Save v4, Combat V13, original HP/MP recovery, G03 return and casualty conservation, production x5, training x10, march x20, R2 progression, G01 bytes, existing asset/VFX manifests, original source and HOLD. No new save version, no reset of existing saves, no force push, no Codex Cloud. Preserve store and core combat bytes; use authorized narrow engine adapter and validated additive state compatible with Save v4. Existing in-flight orders finish under their valid dispatch snapshot without repeat debit. Existing tower daily usage must not be cleared on migration. Missing historical mountain attempts in old saves must not be fabricated from absent evidence; document migration treatment and verify. Do not claim offline historical backup imports are impossible to roll back.

## Implementation acceptance gates (pending)
- Valid and invalid manual and automatic starts; debit only on successful dispatch/duel start, including legitimate losses. Ordinary and reset pools cannot exceed approved bounds, cross-city/party/manual routes cannot bypass. UTC rollover and active orders accounted once.
- Reset uses actual 4408 inventory, selected mountain and eligible floors; no double consumption, no repeated first-clear rewards or G01 reset. Confirm original G01 modules byte identical and unchanged Boss/Bất Chu behavior.
- Tower 10 starts, first-clear/replay source receipt reconciliation; no paid tower reset or arbitrary reward grants.
- Explicit chosen parties, actual HP/MP, source squads and reserve conservation, existing G03 travel/return/food, treatment and legal reinforcement; no instant army recovery. Pause on insufficient resources, incompatible order, or loss guard. Respect manual operations and governors.
- Stop/reload/import safe; configuration persistent and running state not resumed automatically. Preserve Save v4, already paid costs, active orders and exact reward/casualty receipts.
- Real Chromium/offline HTML acceptance: UI budgets and reset, manual and auto, tower and mountain, parallel eligible parties, negative controls, save round trip, all applicable frozen gates. No declaration of release from source review alone.

This is the approved design record only, not evidence of implementation or runtime PASS.
