# V6 integrated gameplay and runtime evidence — 2026-11-29

Branch: `integration/dacky-total-finalization`. V6 continues the same Dacky game tree and Combat Engine.

## Implemented

- Connected held Loạn Chiến Ma Trận to the integrated army combat input. A controlled matrix applies +20% troop attack and +20% troop defense only in Loạn Chiến battles.
- Added bounded post-battle recovery batches for dead dispatched troops at the observed 3% / 10-second UI rate. The source does not identify the rate base, casualty class or stacking behavior; returning dead troops at 3% of dispatched count per interval and a non-stacking matrix buff are labeled local simulation policies.
- The Loạn Chiến event UI shows active effects and pending recovery. Reports record matrix count/effect at battle time, matrices acquired after settlement and queued recovery.
- Added executable tests for the shared combat effect, observed recovery interval, migration bounds and invalid unit filtering.
- Expanded Chromium capture to all primary navigation screens, six event tabs, four hero tabs and landscape mobile samples. Added two actual UI Loạn Chiến NPC battles: the first captures a matrix and the second verifies the buff, report and replay.

## Evidence and checks

- Browser playthrough: 95 PASS / 0 FAIL; zero page errors. The local replay clip and 34 screenshots are in [runtime-v6 evidence](../research/live-client/evidence/runtime-v6/README.md).
- Python source tests: 10/10 PASS. The corrected exact-head workflow [46226935178](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/46226935178) passed verification, public Web/offline packaging, Android public-payload checks, APK and AAB builds.
- An earlier run had 71 `v4-internal` files in its APK because Android consumed the internal review build. Those unsafe APK/AAB files and internal Web/runtime artifacts from the V6 release-check runs were deleted. The workflow no longer uploads the internal build or its test recording; the public Web candidate and Android packages exclude `assets/v4-internal/` and `combat-product.html`.
- The Pages site root and `/offline.html` return HTTP 200, and `assets/v4-internal/` returns 404. The live `build.json` exposes the deployed source SHA and CI run. The offline HTML is 93,527,986 bytes, above GitHub's 50 MB recommendation but below its 100 MB hard limit.

## Open release blockers

- 620 source-parity records remain `PARTIAL_RUNTIME`; 26 reference/material goods, 174 unmatched Tiên Sơn reward IDs and 3 legacy tables remain unresolved or simulated.
- Bất Chu Sơn doors 4–5 do not have a verified complete clean-save route. No source NPC strength was reduced.
- Current-client A/B visual comparison and physical Android device/emulator QA have not been completed. Captures are useful runtime evidence, not proof of visual parity. CI packaging passed, but device QA remains open.

V6 is an implementation increment. It does not meet the project's full-game Definition of Done.
