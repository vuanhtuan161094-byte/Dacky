# P3 — Runtime data synchronization
Baseline 001e8b8de47d0b1a66c761ca021537ebdc0ac2bd. Scope: presentation/read models only; D01–D08, engine, storage and gameplay unchanged. This is a candidate, not a visual acceptance.

## Implemented changes (68 targeted substitutions)
- governance quote
- D08 rank and effects
- trade quote
- content
- buffs
- governor
- item provenance
- quote adapters
- building overrides
- verified building keys
- building cap
- cap header
- primary build quote
- pending primary
- pending reason
- max cost
- plot quote
- pending plot
- max plot
- unbuilt inspectors
- rank quote
- rank gates
- capital population
- earned recruit gate
- daily offer
- refresh day
- recruit capacity copy
- filtered roster
- assignment gate
- hero training
- socket conditions
- socket quote
- D07 cycle rewards
- quest counts
- cycle counts
- tower cap
- tower recovery
- tower UTC
- tower reward
- mountain unsupported count
- research D08
- research rate
- research provenance
- research requirements
- research duration/gate
- research materials
- research header
- artifact pagination
- settings profile
- per resource storage
- report header
- report loot
- patrol copy
- screen title
- legacy separation
- legacy combat label
- legacy manual label
- live trade adapter
- trade output
- trade heading
- trade copy
- initial trade quote
- trade import
- trade input
- trade change
- Vietnamese toolbar
- regular static font
- bold static font

## Skipped exact anchors
None

## Screen review status
- City: corrected building level gates, effective cost/time, locked conditions and direct inspection of unbuilt IDs; 27-panel Chromium acceptance required.
- Heroes: roster count, full roster duplicate behavior, assignment/governor gate, earned hero capacity, refresh UTC and training gate. Still HOLD exact D08 source identity and every artifact/skill consumer; no engine edits.
- Inventory: source descriptions explicitly distinguish provenance; D08 HOLD visible. Remaining individual item effects/actions need typed consumer comparison.
- Army: existing order quote and D08 rare gate retained. Barracks productivity conflict remains ENGINE HOLD; legacy base troop stat read model needs comparison to combat consumer.
- World: existing route and ownership actions retained; exact territory/convoy costs and all map paths require visual/functional verification.
- PvE: tower cap, UTC, persistent HP/MP, next-floor rewards, removed unsupported mountain count; other boss/assault gates and legacy modes retained.
- Research: D08 current/next coefficient and actual research time/cost/gates; source effect explicitly reference, not proof of runtime wiring.
- Quests: dynamic counts, cycle rewards, escrow and inventory capacity; legacy archive distinct.
- Market: corrected artifact pagination and selected-city trade preview (same quote/limit/fee/cap consumer, no state change).
- Library: source reference only, not proof of gameplay parity. Individual entries not globally accepted.
- Events: retained existing local event consumers, no unverified rewards changed; detailed event audit remains open.
- Reports: distinguish recorded battle loot from delivered inventory; detailed report variants still require acceptance.
- Settings: current premium profile and per-resource capacities.
- Fonts: static 400/700 weights; Vietnamese report filter corrected.

## Acceptance and HOLD
Full product acceptance requires actual Chromium on fresh/candidate Save, 27 distinct panels, fonts, all 13 screens, exact HEAD and no gameplay or save migration. No original assets recovered or fabricated. No main merge, no deployment. No claim all 482 heroes/2036 items or all tooltips were checked individually. Source vs consumer conflicts (barracks productivity, hero identity and unconfirmed D08 effects) are engine HOLD, not UI bugs to silently rewrite.
