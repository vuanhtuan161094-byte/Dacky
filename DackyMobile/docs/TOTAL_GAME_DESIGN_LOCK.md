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
LOCKED D01-02 (owner approval 2026-12-02; overrides prior runtime/candidates):
1C maximum hero level 300.
2C growth combines occupation rates, effective root and an individual hero growth coefficient; preserve source base stats and starting level. Exact coefficient policy pending D01-03. Keep affinity distinct from root.
3C multiple ascensions permitted; count cap, required levels, reset and rewards pending D01-03.
4A maximum five rebirths, +1 root per rebirth. Existing requirement after ascension at level >=59 and foundry >=1, cost 80000+20000*previous rebirths gold, level reset to 1 are baseline pending detailed reset rule.
5B five potential points per level, +10 per rebirth. Item-granted points remain separate. No duplicate point farming through resets; high-water accounting candidate below.
6C maximum 100 owned, six deployed. Exact manor and city unlock curve pending; all combat, UI, save normalization and squad ownership must agree. One copy per source hero.
7B divine level cap 20, +3% personal combat stats per level (additive total +60% at 20, not compound). Deification after ascension, existing gold cost as baseline. No change to D01-01B caps.
Status: owner-approved design, implementation pending; current runtime still has older caps and boolean ascension. Preserve Save v4 via backward-compatible normalization, not a new incompatible save format.

LOCKED D01-03 (owner approval 2026-12-02):
1B five ascensions, at levels 80/120/160/200/250 in order.
2B each ascension adds 10% to level growth, additive, +50% maximum; not recursive compounding.
3A reset to level 1, retain equipment, affinity, learned skills, root/rebirth, potential, deification and other progress. Proposed cost remains one existing Ascension Order plus 100000*next ascension count gold; not separately voted. Legacy ascended boolean/retained stats require compatibility and no silent stat loss or duplicate benefit.
4A individual fixed hero growth coefficient range 0.85–1.25; no reroll; source base retained. Growth = base + round(max(0,level-growthOrigin)*occupationRate*(1+effectiveRoot/100)*heroCoefficient*(1+0.10*ascensionCount)). Growth origin source starting level before ascension, level 1 after ascension.
5B allocate potential into all five base attributes, +1 attribute per point (proposed unit mapping), rather than old three derived stats. Legacy allocation must migrate losslessly or retain legacy bonus separately.
6A retain points; no duplicate gain on regained levels. Candidate accounting = 5*highest level ever achieved +10*rebirths + item grants, max 1550 before items. No reset farming; highest level can only increase.
7A deployment cap min(6,1+floor(citadel/4)), six at city level 20. Existing manor roster formula needs a separate decision to reach 100. All code paths must agree.
D01-01B attack/defense caps remain 100%/30%; saturation risk audit after implementation. Design locked; code not yet reconciled.

OPEN D01-04 — recruitment, rarity and innate talent:
Observed runtime: recruitment requires Altar and Manor level 1, any unowned source-linked hero may be directly recruited, with gold = ceil((220+2*wisdom)*(1-discount)), jade 1 or 2 based on legacy quality. Hostel discount up to 25%, featured hero extra 10%; daily refresh costs 50 gold once per day. UI uses undiscounted prices and a five-grade label mapping (Phàm/Địa/Thiên/Thánh/Thần), whereas recruitment charges via the three-grade legacy quality. Source index preserves occupation, faction, root, base level, five base attributes and exclusive artifact links. Historical 482 recruitable profiles, not recounted at current SHA. Generated/unmapped profiles must not enter source recruit pool.
Candidates for owner choice:
1. Recruitment route A existing direct catalog; B daily rotating roster only; C hybrid direct for common grades, rotating hostel for higher grades with deterministic alternative via earned recruitment token/quest. Recommend C if meaningful rarity is desired; no paid gacha, no exclusive permanent miss, no duplicate heroes.
2. Rarity A preserve five source grades, no additional rarity multiplier; B add new ranks; C collapse to three legacy ranks. Recommend A. Fixed coefficient 0.85–1.25 is already approved, source rarity may guide it but must not impose extra independent multiplication.
3. Innate identity A source role/faction/base stats/exclusive artifact plus fixed coefficient only; B add one fixed hero-specific passive (bounded, reusable effect families, no duplicating D01-01 buffs); C random rerollable talents. Recommend A now, preserve source signatures and add explicit passives only where supported; do not invent hundreds of unverified mechanics.
4. Owned capacity A min(100,3+4*manor level), B min(100,5+5*manor level), C 100 immediately. Recommend B, reaches 100 at level 19 if building cap permits, confirm cap. Never delete existing heroes during migration.
5. Duplicates A one owned instance per source ID, skip owned offers; B convert to shards; C allow copies. Recommend A.
Recruitment pricing/availability must come from one shared quote for UI and action; preserve economy baseline until owner approves specific recruitment policy. If hybrid selected, lock concrete roster size, time/cost, eligible grades and token alternative before code. All candidates are simulated design, not claimed original game rules.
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
Document approved rules with values, evidence, implementation authority and status; reconcile actual code, preserve saves, run focused regressions and one natural browser playthrough. Visual acceptance follows using actual runtime. Do not mark D complete while material decisions remain open. D01-01B, D01-02 and D01-03 are owner-approved design. D01-04 and remaining sections are open. No runtime acceptance is implied.
