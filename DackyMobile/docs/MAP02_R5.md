# MAP02-R5 territory gameplay (local offline simulation)
- All 36 × 72 grid positions resolve to unique sites: 120 canonical targets, the capital and 2,471 generated terrain sites. Canonical IDs/conditions remain unchanged; generated cells do not progress campaign.
- Sparse persistent state records ownership, reconnaissance, stock and garrisons; all other attributes are deterministic from coordinates.
- Raid and capture are separate V13 combat orders; raid consumes stock and has a 60-second cooldown. Capture yields bounded hourly income, no immediate stock. Distance determines travel time. City conquest retains existing city progression; named bosses retain campaign rules.
- Garrison/recall transfer reserve troops atomically; food upkeep includes them. Abandon returns the garrison, does not delete troops. Named city abandonment remains city-management scope.
- Values and offline NPC ownership are simulated. No claim of server parity or autonomous hostile AI. Garrison transfers are immediate; real enemy-initiated attacks and online multiplayer not implemented. Copper maps to existing iron resource; no economy currency introduced.
- Web only; no Android build or main merge.
