# V5 integrated production — 2026-11-29
Base: cedfddf51d1be0c172074e03a4b541231857a82d. Source of truth: integration/dacky-total-finalization. No main merge, no economic changes.

## Implementation batch
- Correct mixed troop command capacity in UI and engine; migrate excess after command changes without losing soldiers; keep in-flight squads intact. Three focused tests.
- Consolidated hero formation controls, visible command gauge, mobile landscape portrait/control layout; inventory, titles, war and event panel treatment using existing assets.
- Fix early offline CSS URL stripping; invalidate previous service worker cache; build manifest records exact SHA, run and size.
- CI retains full gameplay and accelerated real playtest, adds source parser checks and exact-SHA public Web candidate build with file-offline launch smoke. Internal V3 assets remain in internal review build only. Public candidate does not auto-deploy or contain combat preview.
- Expanded runtime sheet to include city/world and mobile inventory. CI generates actual battle MP4. Visual acceptance remains HOLD until reviewed.

## Open release gates
- 620 source parity rows, unresolved Tiên Sơn reward joins, legacy HOLD tables; don't invent verified formulas.
- Validate hero progression and PvE endgame, keep existing prices/timers/NPC strength. No 360/720-day simulations.
- Complete visual overhaul across every screen, compare actual battle/replay, physical Android QA, release candidate exact-SHA review and Pages deployment. APK/AAB remain debug.
- No claim of full V5 or V1.0 until these gates pass. Public Web and internal review are asset variants of one source tree, not separate games.
