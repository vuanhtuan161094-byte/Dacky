# MAP02-R5 territory gameplay (local offline simulation)
- All 36 × 72 grid positions resolve to unique sites: 120 canonical targets, the capital and 2,471 generated terrain sites. Canonical IDs/conditions remain unchanged; generated cells do not progress campaign.
- Sparse persistent state records ownership, reconnaissance, stock and garrisons; all other attributes are deterministic from coordinates.
- Raid and capture are separate V13 combat orders; raid consumes stock and has a 60-second cooldown. Capture yields bounded hourly income, no immediate stock. Distance determines travel time. City conquest retains existing city progression; named bosses retain campaign rules.
- Garrison/recall transfer reserve troops atomically; food upkeep includes them. Abandon returns the garrison, does not delete troops. Named city abandonment remains city-management scope.
- Values and offline NPC ownership are simulated. No claim of server parity or autonomous hostile AI. Garrison transfers are immediate; real enemy-initiated attacks and online multiplayer not implemented. Copper maps to existing iron resource; no economy currency introduced.
- Web only; no Android build or main merge.

## R6.1 terrain renewal
Ordinary NPC cells receive deterministic random terrain and level each 24-hour period. First new save starts at generation 1; old saves retain legacy generation 0 until the next renewal. Capital, named city, campaign/event and immortal mountain targets remain anchored. Persisted snapshots protect owned and active-march cells, including guards, terrain and level. The cadence is a local default, not a live-server claim. River geography is fixed. Ordinary abandoned/scouted/raided cells may regenerate at the next renewal; no owned land is deleted.

## R8 world presentation and NPC pressure
- NPC attacks: local policy, one warning every 6 hours if ordinary territory is owned, 10 minutes to prepare. Defenders use existing V13 army runtime, no new damage formula; attack can take unguarded land. Existing city garrison and regular march flows stay intact. No multiplayer or NPC capital siege; reinforcement still uses existing direct transfer. Captured land can be lost, not reset without a resolved attack.
- Owned land uses outline, strategic overview and minimap use actual terrain/ownership, ledger is paged. Shrine variants fetched only from known static source paths; fallback remains the original wonderland sprite. Map march is a representative infantry sprite, not yet per-troop animation. No combat renderer edits.

## R8.2 — bronze/lacquer visual unification
Design tokens derived from B16 barracks (`#443126`, `#251b16`, `#9d7d54`, `#ffdf9c`, gold action gradient, Georgia headings) are shared by B16 and MAP02. Existing barracks visual values are unchanged; map toolbar, inspector, search dock, legend and management use those tokens. Overview smooths the existing river path and samples real terrain source sprites from actual map cells; no new gameplay geography. Overview hides repeating coastal tile layer; local map retains source terrain. Empty-cell preview no longer incorrectly uses the flat land sprite. Focus capital moves the camera; management and combat engines untouched. QA adds live palette, terrain legend, and action geometry checks.

## R8.3 city hierarchy
Alpha-trim four source city images during the existing asset pipeline, with modest color/contrast correction. City art stays inside its original footprint, visual height varies by rank, capital uses a distinct own-side flag and nameplate, NPC towns use red flags. Preserve source city identity and coordinates. This is enhancement of existing architecture, not newly rendered architecture. QA checks source normalized asset and capital/town hierarchy.

## R9 — readable world map
Smooth ground texture patches and 2px overlap; terrain, named anchors, reserved campus cells and persistent ownership unchanged. Default map hides ordinary cell level labels; grid mode reveals all levels and diamonds. City labels are assigned priority slots to reduce collisions; all names remain accessible on hover/selection and in the inspector. Existing terrain resource sprites retained. Capital/shrine ledger focus routes to correct cell. Web runtime review, no combat changes or main merge. Visual review pending actual capture.

## R10 / R11 integration candidate
R9 fixed undefined row in terrain tint loop. March marker uses dominant actual troop family, real travel clock and displayed troop count; owned cells with garrison show count badge. No new ownership or combat rules. R12.3 Canvas transplanted into shared battle function, exact reviewed renderer and required art copied by Git blob SHA; preserve all newer MAP02 functions and save state. Cavalry remains intact HD still with Canvas motion, infantry curated atlas. CI runs map and combat on same integration revision. No main merge. Acceptance pending runtime evidence.
