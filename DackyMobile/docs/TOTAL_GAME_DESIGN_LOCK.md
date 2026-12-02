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

LOCKED D01-04 (owner approval 2026-12-02):
1C hybrid recruitment: direct, rotating Hostel and earned encounters/quests. No real-money requirement. Common grades direct and high grades via rotating offers or deterministic earned alternative are the candidate routing details; exact eligible grades, rotation size, price and reward schedule pending implementation specification.
2A five source-linked grades Pham/Dia/Thien/Thanh/Than. Preserve source grades, no invented source provenance. Candidate coefficient bands 0.85–0.95 / 0.95–1.05 / 1.05–1.15 / 1.15–1.20 / 1.20–1.25 within locked individual range; no additional independent rarity multiplier.
3B one fixed innate talent per hero. Use shared effect families with bounded values, hero ID mapping and explicit local design evidence; never reroll, never silently claim source parity. Talent effects, priority and stacking to be resolved with D01-06.
4B owned cap min(100,5+5*manor level), 100 at level 19 if current building cap permits. Deployment unchanged from D01-03, six at city level 20.
5B duplicate acquisition converts to hero-specific upgrade shards, not a second owned instance. Shard yield and upgrade sink/caps still need lock, preferably D01-06; do not use shards to bypass ascension/rebirth/cap. Do not automatically consume old heroes or invent duplicate rewards. Full roster should not block a valid duplicate conversion.
Observed prior runtime: direct recruit only, rejects duplicates; pricing and UI disagree on discounts/rarity; daily refresh costs 50 gold once per day. Historical 482 source profiles, not recounted. One authoritative recruitment quote and atomic cost/grant/duplicate receipt needed. Candidate details not voted remain pending; preserve economy baseline.

LOCKED D01-05 (owner approval 2026-12-02):
1A persist remaining personal HP/MP across battles, separate from troop life.
2B army fatigue damage = min(current HP, floor(0.7*(200+10*hero level)*clamp(actual round troop loss/initial squad count,0,1))). No fatigue from reserve or other squad losses. Explicit direct duel/artifact damage is separate.
3A recover 5% max HP and MP per minute, rounded up per existing tick policy, out of march/battle; elapsed time and existing offline cap apply. Consumables bounded by missing amount.
4A HP>0 permits new deployment; no 20% threshold. HP=0 incapacitated; zero MP may command and use normal attacks, not mana-consuming spells.
5A sequential personal duels with up to six eligible deployed heroes, max 12 rounds per hero, NPC HP/MP carry over; require opponent HP=0 for PvE victory; if timeout, next eligible hero continues, if none remain, loss. Embedded army duel resolution to D03. Full final stats authority for both duel paths.
6A incapacitated heroes recover naturally or via consumables; no permanent death or compulsory revival fee. Separate wounded troop treatment remains unchanged.
Runtime audit: old fatigue uses max HP, fallback duels slice to three, percentage-HP timeout can grant PvE victory, embedded duel rebuilds source-only stats. Reconcile these at D01-07. Design approved, runtime pending.

OPEN D01-06 — combat skills, divine powers, artifacts, talents and shards:
Current runtime six common army skills Truy kich, Tu chien, Muu luoc, Ban phuc, Trung sinh, Ne chieu, max 25, one active selected, learning 15000 skill points, advanced unlock 25500, upgrade 900*(current level+1), gains 600 victory/100 loss/150 training. Existing formulas at level 25: Truy kich +24% inflicted loss when enemy below 75% starting troop count; advanced at level >=17 suppresses applicable enemy troop recovery 30%; Tu chien +36% when own troops below 35%; Muu luoc +10% inflicted and -7.5% incoming loss; Ban phuc up to 2% initial squad count restored each round while troops survive; Trung sinh once per battle when own troops reach zero restores up to 11.5% initial squad count if hero alive; Ne chieu 19% chance to reduce incoming loss 65%. All are simulated execution. Existing cap 4 artifact slots; one artifact cast per active commander per round, requirements source-linked occupation/level/owner, mana debited once, cancellation spends mana, unmapped effects rejected. Historical 151 source artifacts, current total not recounted.
Candidates:
1 A learn all six common skills but equip one; B equip two distinct common skills; C equip all learned. Recommend A to retain meaningful choice and existing engine. Innate talent separate.
2 A retain skill cap 25 and current costs/gains; B cap 50 with rebalanced curve; C cap 100. Recommend A; no automatic skill points for unused reserve participation, retain legacy learned levels.
3 A four artifact slots and at most one cast per active commander per round, manual/auto shared validation; B four slots and two casts per round; C six slots and multiple casts. Recommend A, no universal cooldown imposed on source artifacts; artifact-specific constraints apply. Unknown effects use explicit local mapping or remain unavailable, never silently no-op. After level reset retain item ownership/equipment but level-gated effects unavailable until requirement met (candidate clarification).
4 A one fixed talent per hero, unique identity/name with reusable effect families, fixed value; B innate talent five upgrade ranks; C ten upgrade ranks. Recommend B to make shards meaningful; illustrative rank 1-5 values +2/+4/+6/+8/+10% for a single ordinary attack/defense/HP/MP or conditional effect, other families bounded separately. No generic universal multiplier; talent applies only to documented scope, not global army; cannot bypass D01-01 caps.
5 A duplicate gives 10 hero-specific shards, talent rank 2/3/4/5 costs 10/20/40/80 (150 total); B duplicate gives 20, costs 20/40/80/160; C shards upgrade separate hero stars instead. Recommend A; rank 1 free, duplicate acquisition uses valid recruitment cost and receipt, no second owned hero; after max talent keep shards available for future approved exchange, no automatic conversion or extra star system. Costs are local proposals.
6 A divine level 1-20, +3% per level additive to attack/magic/defense/resistance/maxHP/maxMP as approved; keep cost 30000*current divine level, first deification 150000; B add special divine skills at milestones; C extra new system. Recommend A, avoid adding another parallel mechanic.
D01-04 recruitment operational detail candidates (not separately approved): common Pham/Dia direct; Thien/Thanh/Than rotating Hostel + deterministic earned quest route; candidate 8 distinct offers/day, one paid refresh/day at existing 50 gold, deterministic save/day/refresh seed, owned offers allowed and converted to shards; display odds if random. Preserve existing economic price formula until specific audit; no paid gacha. Shared quote, source grade, discounts, atomic receipt; no roster capacity denial for duplicates.
Implementation must preserve Save v4, use one effect authority, show precise tooltip/scopes, ensure talent/skill/artifact effects and receipts tested in both player/NPC contexts as applicable. D01-06 not yet approved.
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
Document approved rules with values, evidence, implementation authority and status; reconcile actual code, preserve saves, run focused regressions and one natural browser playthrough. Visual acceptance follows using actual runtime. Do not mark D complete while material decisions remain open. D01-01B and D01-02 through D01-05 are owner-approved design. D01-06 and remaining sections are open. No runtime acceptance is implied.
