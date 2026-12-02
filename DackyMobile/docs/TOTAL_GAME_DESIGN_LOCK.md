# D — TOTAL GAME DESIGN LOCK (decision register)
Date: 2026-12-02. Status: DESIGN REVIEW / owner decisions pending; not a release or new save version.
Preserve ONE GAME, Web only, Save v4, existing economy and Combat Engine until an explicit rule change is approved. Do not merge main or use Codex Cloud. Existing runtime rules are not evidence of original Mobile formula parity.

## D01 — hero to troop relationship
Authority inspected: src/combat/product-v13.js (duelStats, commander, marchInput), hero-progression.js, army-battle.js, command-v8.js, squad-ownership.js.
Current player commander attack ratio = clamp((final physical attack + 0.3 * final magic) * 0.0005, 0, 1).
Current commander defense ratio = clamp(gearBonus(hero, 'armor') * 0.001, 0, 0.3); this is NOT final hero defense, and excludes other armor slots in the command bridge. Troop life has no direct commander HP bridge; tech-12 is the existing life source in the army input. In squad mode the active commander modifies their own active stacks, not the reserve stacks or every army at once. Other buffs and stance/counter apply separately.
Personal base stats: attack=physical, magic=arcane, defense=round(vitality*0.20+strategy*0.30), resistance=round(spirit*0.20+strategy*0.30), speed=round(10+strategy*0.40), maxHp=vitality, maxMana=spirit (minimums and subsequent modifiers per runtime). Personal HP and mana persist between battles; recovery is 5% maximum per minute rounded up when recovery tick runs. Fatigue from army loss = min(current vitality, floor(maxVitality * clamp(loss / initial troop count,0,1) * .7)). Higher max HP alone does not reduce this proportional fatigue. Zero vitality disqualifies a commander. Personal duel and artifact effects remain separate.
Current simulated growth rates per level, multiplied by 1+root/100: Giap si [3,1,1,9,4], Dao si [1,3,1,5,8], other [1,1,3,7,6] for physical/arcane/strategy/vitality/spirit. Base source stats and extrapolated growth must remain distinguished.
LOCKED D01-01B (owner approval 2026-12-02): physical +0.05 percentage point troop attack per point, magic +0.015 percentage point troop attack per point, attack cap 100%; final personal defense +0.05 percentage point troop defense per point, defense cap 30%, replacing the armor-only bridge. Personal HP stays separate; mana and spells affect troops only via explicit effects. Active commander applies to own active stacks. Design approved; code reconciliation and player/NPC consistency test pending, not runtime PASS.
OPEN D01-02 — growth candidate for owner approval (retain source profiles and existing caps unless explicitly changed):
- Source attributes: Dung vu, Dao phap, Muu luoc, The luc, Tinh luc; root is growth factor, not another direct army buff. Growth = source base + max(0,level-source base level)*occupation rate*(1+effective root/100), rounded once. Existing occupation rates in preceding paragraph. Final combat stats derive via the existing personal stat formulas and equipment/potential/skills.
- Level cap 150; XP next level = 100+34*level^2; recruit at source starting level; affinity 0-100 separate from root. One copy per source hero; roster cap min(60,3+2*manor). Formation cap min(5,1+floor(citadel/4)); recruit/assignment/march should all use one cap, no implicit 3 limit.
- Ascension once at level >=80, order + 100000 gold, idle; reset to level 1. Current code replaces primary base with half pre-ascension grown stat (not an additive bonus). Candidate keep that behavior initially; show before/after, do not silently discard other progression.
- Rebirth after ascension at level >=59, foundry >=1, idle; max 5, +1 root per time, reset level to 1; cost 80000+20000*prior rebirths gold. Deify once after ascension, 150000 gold; divine level 1-10, cost 30000*current divine level; current personal stats scale 1+0.03*divine level.
- Potential current budget = 2*current level+10*rebirths+item-granted points, +1 attack/magic/defense per point. Candidate preserve allocated points, no duplicate benefit or exploit on reset; verify actual reset/migration and settle rule before implementation.
- Preserve existing source rarity and exclusive artifact restrictions; no new rarity multipliers layered onto the actual V13 combat profile without approval. These are local policy candidates, not verified original game formulas.
## D02 — army
OPEN: 25 troop profiles (unlock, stats, counter, speed, cost/upkeep); troop ownership, per-commander capacity, training, garrison, casualties and recovery. Preserve existing source facts; distinguish simulated values.
## D03 — combat
OPEN: canonical V13 route, legacy save compatibility, active/reserve ordering, action order, duel/army/artifact boundaries, siege, victory/settlement, replay. No replacement engine.
## D04 — equipment/items
OPEN: slots, requirements, upgrade/gems/stars, artifact effects and costs, all item sinks/rewards. V6 historical checkpoint lists 26 goods without unique sinks and 174 unmapped mountain reward IDs; re-audit before claiming current counts.
## D05 — city/economy
OPEN: confirm existing 28 inner/37 outer plots, repeatable buildings, unlocks, queue cap 1-5, production/population/tax/food, offline cap 8h. No economy rebalance unless explicitly necessary.
## D06 — world
OPEN: all valid cells interactive, raid/capture distinction, named cities and mountains, ownership/garrison/recall/abandon, refresh, NPC attacks, alliances, campaign. No online PvP assumption.
## D07 — progression
OPEN: normal clean-save progression, chapter requirements, tower, Buzhou gates, long-term objectives; no artificial rewards or reduced NPC strength merely to pass. V6 evidence does not prove gates 4-5.
## Acceptance
Document approved rules with values, evidence, implementation authority and status; reconcile actual code, preserve saves, run focused regressions and one natural browser playthrough. Visual acceptance follows using actual runtime. Do not mark D complete while material decisions remain open. D01-01B is owner-approved design; D01-02 and remaining sections are open. No runtime acceptance is implied.
