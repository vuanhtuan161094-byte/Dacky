# UX209 — interaction audit and focused closure
Baseline: CI208 / cffc0c2aab6b3dfe24b3d32760231896684fda8a.
CI208 PASS. Reviewed all 13 main-screen images and WORLD COMMAND evidence from the official artifacts. This is not evidence of every possible click sequence. CI208 World Focus measured 1248 × 648; one expanded army card measured 1240 × 150.94 and left 243.56 px of map height. Farm/PK controls were buried below the first viewport. Source inspection showed a redundant G03 preselection form before the command composer, mandatory review click, a map shrine route that switched screen without selecting the conquest tab, and bag action handlers that dismissed the dialog after every use/equip/sell.

## Actual UX209 changes
- UX01: one command composer; ready-party defaults, eligible roster search/filter, automatic non-mutating engine quote, single dispatch confirmation, revalidate if terms changed, Escape/backdrop cancel and focus return.
- UX02: ordinary dispatch from target/map/PvE/event remains composer-only; G03 reserve form kept only for intercity redeployment outside live battle. Army overlay bounded by order count; does not consume map height.
- UX03: dedicated full-width tower/farm/PK workspace, visible manual/auto controls, overview shortcut, preserve practice drawer open state.
- UX04: shrine -> exact selected Tiên Sơn conquest tab -> return to map, filter available floors; no changes to daily clear/loot caps, rewards, enemies, source data or combat.
- UX05: native modal cancels before background Escape actions, world Esc unwinds management/order/inspector/focus, recruitment closes on Esc, bag detail remains while item is available and returns focus when closed.
- All gameplay, Save v4, assets, engine, G01, MIL-R7 and combat remain unchanged. No merge main.

## Screen-level review queue (not claims of proven defects)
City: verify quest-to-building/city context and management close. Heroes: verify selection across training/equipment/formation/recruitment. Bag: retest repeated use and depleted-item close. Army: verify training-to-hero assignment navigation. World: priority UX01/02. PvE: priority UX03/04. Tech: reduce chrome only if actionable space remains insufficient. Library: check useful source-to-action links. Quests: test precise destinations and return. Events: verify selected event across claims and deployment. Market: preserve filters after purchase, verify full-storage state. Reports: replay/return to same report. Settings: save/import cancel and confirmation.

## Runtime acceptance
Existing CI gates remain; extend WORLD COMMAND on actual offline HTML to test automatic quote without Review click, Escape with zero HL debit and unchanged target, single confirm and 4 HL charge, compact order overlay with map height >=350 px and one card width <500 px, dedicated tower panel reachable from overview with farm/auto/PK controls on-screen, actual repeat/auto/PK settlement, and map-shrine round trip with exact source ID. Candidate pending CI. Review outstanding screen-specific workflow risks separately rather than reopen locked art or claim total UX PASS from screenshots.
