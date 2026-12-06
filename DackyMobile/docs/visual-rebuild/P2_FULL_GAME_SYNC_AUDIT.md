# P2 — Product-wide synchronization audit

Baseline: 487bfe9fd727bdec0190225fc3e9b3f5225907a6. Source inspection, not runtime acceptance. ONE GAME / Save v4 / Web Desktop / no main merge / engine frozen.

## Confirmed drift and disposition

| Area | Baseline finding | Required closure |
|---|---|---|
| Product entry | Classic default; Premium query flag | Premium default at desktop breakpoint; old product URL aliases same profile; isolated native QA retained. Narrow layout remains compatibility fallback. |
| D01 | GAME_DESIGN still says 540 heroes, 3 slots; D08 has 482 source rows; D01 level 300, five attributes, roster cap 100 and deploy cap 6 with gates | Update all live labels, docs and roster gates against consumer, not source row count alone. |
| D02 | 25 trained troop types; native ordered squads coexist with older combat-mode UI | Reconcile all squad/training descriptions, do not change engine. |
| D03 | Legacy manual/aggregate controls coexist with sequential combat; VFX 5 groups/4 unique animated payloads | Runtime event-by-event review; no new effects claimed. |
| D04 | Design doc 2155 items vs 2036 D08 design rows; count of consumer-usable items not proven | Reconcile exact IDs, ownership, quotes and disabled reasons separately. |
| D05 | 27 x 30 D08 building rows; 13 shared-screen shortcuts, zero dedicated inspectors | Add per-ID effect comparison using current level and next D08 row; retain real quote gates. |
| Manor | lv1 old effect 7, locked effect/consumer 10; capacity min(100,5+5*level) | Read-only UI uses actual formula. |
| Hostel | Old recruitmentSlots/refreshHours vs dailyOfferCount 8, one refresh, 50 gold | Present locked consumer facts, not legacy fields. |
| Clinic | Obsolete slots/hour and fees vs population capacity, productivity, 30% cost and time consumer | Hide superseded keys; show locked override. |
| Barracks | Locked productivity exists but quote uses trainingSpeedPct and other multipliers | Mark productivity design-only; engine discrepancy HOLD. |
| Other D05 | D08 effects alone do not establish consumer wiring (e.g. scoutCapacity, warningSeconds, satelliteSlots, blueprintUnlocked, repairGoldPerHP) | Mark design/cross-check, inspect each action before declaring closed. |
| D06 | Map 512x512; old static descriptions and inherited gating may differ | Inspect actual logistics, ownership, quests and map events. |
| D07 | 48 main tasks, 16 daily, 5 weekly, 61 achievements; 9999 tower design rows; tower gate city 5, hero 20, 10/day UTC | Refresh wiki, guides, UI counts; distinguish D07 from 1158 legacy quest records. |
| Hero identity | Exact matching by source name/occupation/level/stats rather than ID in some consumers | HOLD, no identity remap without engine authorization. |
| Assets | 312/482 shared portrait rows; originals R1/R3 not recovered; 0 bundled fonts | Preserve provenance; no pretend replacement. |
| Documentation | README/BUILD_GUIDE contain old Android/file-URL statements; GAME_DESIGN and PLAY_GUIDE mix prior mechanics | Mark legacy statements superseded; reconcile per module. |

## P2 acceptance gate

Read-only UI candidate: building comparison (including unbuilt plots), quote requirements, desktop default, five-colour tokens. No engine/save/data edits. The five-colour palette is visual-only and does not imply elemental gameplay. Confirm 27/27 panels at 1280x720 with real Chromium actions, max level, unmet requirements, queued construction, repeated plots, save reload, offline font and screenshot legibility. Test canonical entry vs legacy product URL; verify no new action route or gameplay mutation. Continue auditing live tooltips and docs, not merely counting test cases. Do not declare premium visual acceptance until runtime evidence. Font integration tracked separately.
