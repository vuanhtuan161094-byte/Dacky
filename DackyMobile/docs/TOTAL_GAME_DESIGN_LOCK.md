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

LOCKED D01-06 (owner approval 2026-12-02):
1C all learned common combat skills active together, no equip-one limitation. Six common families remain. Resolve in deterministic phases, bounded effects, one trigger per skill per eligible round, resurrection once per battle per hero. Existing source-linked conditions remain.
2B max common skill level 50. Existing cost/gain curve baseline, effect scaling requires local policy. Do not extrapolate unchecked probabilities or combined damage multipliers; preserve level-25 values initially and bound higher-level effects. No skill point rewards for unused participants.
3B four equipped artifact slots, at most two distinct artifacts per active commander per round. Each cast pays own mana once, same eligibility and ownership checks for auto/manual, no duplicate artifact same round, explicit ordered resolution and cancellation accounting. No universal cooldown unless source specifies. Preserve source-linked effects and eligibility. Existing artifact engine accepts one cast per side; implementation requires careful shared-engine refactor, not extra UI-only casts.
4B one fixed innate talent per hero, five ranks; individual identity and reusable bounded effect family. Example ordinary stat +2% per rank, other effects bounded by family; no global stacking or cap bypass.
5A duplicate acquisition gives 10 hero-specific shards. Rank 1 free; upgrades cost 10/20/40/80 shards (150 total), no separate star system. Keep surplus shards after max. Atomic costs and receipt; full roster does not block valid duplicate conversion.
6B divine level cap 20, +3% per level additive personal stats as approved, plus special skills at divine milestones. Exact milestone levels/effects are implementation design decisions, not individually voted; propose 5/10/15/20, bounded reusable effects tied to profession, no duplicate global buff.
D01-04 operational recruitment candidates not separately voted: common Pham/Dia direct; Thien/Thanh/Than rotating Hostel plus deterministic earned route; 8 distinct offers/day and one paid refresh/day at existing 50 gold; deterministic day/save/refresh; owned offers convert to shards; one shared quote and receipt. Maintain existing economic baseline, document any local simulation details.
All D01-01 through D01-06 owner choices recorded. D01-07 implementation and exact-SHA acceptance open. Existing Save v4 must migrate losslessly; no main merge, no Codex Cloud.
## D01-07 — integration checkpoint 2026-12-02
IMPLEMENTATION CANDIDATE, not browser/CI acceptance.
- Canonical hero-rules-d01.js: 300 levels, roster 100, deployment 6, 5 ascension gates, high-water potential, deterministic source-ID coefficients/talent identities, 5 talent ranks and shard costs. Legacy derived potential keys retained separately and counted against budget; ascended boolean maps to count >=1; legacy retained base stats kept at least as high as source. Existing Save version remains 4.
- engine.js, live-source-p1.js, source-v4.js, product-v13.js: repeated ascension, five-attribute potential and batch allocation, 20 divine levels, 50 common skill levels, 100 owned/6 deployed capacity paths, duplicate recruit and event grants => 10 shards, talent upgrade, new dispatch excludes zero-HP commanders. XP high-water recorded in both combat and training paths. Existing rebirth costs and reset policy kept. Legacy power-score and legacy combat route not removed.
- Growth and talent: source-based fixed coefficient within grade bands, deterministic ID hash (not individually authored biographies). Talent name is hero name plus a role-oriented stat family; +2% per rank to one stat. Source roster audit found 482 heroes (1 Pham, 313 Dia, 159 Thien, 9 Thanh, 0 Than; 203 Giap si, 174 Dao si, 105 Chan nhan). No fictional grade-5 source row introduced. Chan nhan uses prior strategy-support growth family. All 482 IDs have distinct stable talent IDs and finite level-300 base growth profiles; not full final-stat browser verification.
- Hybrid recruitment: 8 deterministic rare-grade Hostel offers per save/day, 1 refresh/day at existing cost, common-grade direct, existing earned event route and initial tutorial exception. One quote for direct purchase and main recruitment cards; source grade determines jade 1 or 2. Duplicate source instance kept unique. Other earned routes and old tutorial cost presentation still need full audit.
- Combat: player defense bridge +.0005 final defense capped .30, NPC attack includes magic and NPC defense has source-derived/gear adapter; level-based fatigue; sequential PvE must defeat opponent at HP zero. Six common skills may trigger together up to level 50 (legacy single selected skill fallback); local caps for combined attack 1.8, incoming damage floor .25, pursuit +40%, desperate attack +50%, dodge chance .30, recovery .035, resurrection .18. Four equipped artifact slots, two distinct casts in product policy; each slot resolves simultaneously for both sides, cancellation slot-local, remaining mana used; combine bounded modifiers/flags. UI exposes second cast selection. Existing source artifact operations kept. Embedded personal duel uses final stat snapshot where present; NPC source fallback remains.
- Divine milestone simulated effects at 5/10/15/20: Hộ Thần first-round damage reduction 8% (Giap si 12%); Thần Uy first-round outgoing +8% (Dao si +12%); Hồi Nguyên round 3 restores 5% MP (Dao si 8%); Phong Thần Quyết below 35% own troops/HP gives +8% damage (Giap si +12%). Applies in army and personal duel code; no new global buff.
- Hero dossier displays real V13 attack/defense/magic/HP/MP, five potential controls (+1/+10), ascension, talent rank/shards, skill cap and all-learned policy; recruitment quotes and rotating names. Visual layout not browser-reviewed.
- Direct focused verification executed against fetched GitHub source via isolated JS module adapters: 10/10 checks PASS (caps, legacy migration helper, high-water points, identity, fatigue, six-squad conservation, growth, two casts + correct 30 MP debit, insufficient mana, multiple skill/divine events). 482/482 source profiles finite and 482 talent IDs. Added persistent tests d01-hero-fatigue.test.js and d01-total-hero-integration.test.js. These are not full npm test, native ES-module graph, build, or browser PASS.
- Blockers: local Git checkout unavailable (DNS github.com), connector-based full engine import exceeded tool-call limit; no current browser screenshots/video/offline HTML and no exact-head CI status yet. Need full npm test (old assertions may require approved rule reconciliation), full Save v4 round-trip with in-flight march, source-owned six-squad gameplay, natural new-game recruit/ascend/shard routes and visual acceptance. Old three-hero legacy paths, power-score rating, earned event variants and manual UI usability still require end-to-end reconciliation; do not close D01-07 until verified.
## D02 — army
OPEN: 25 troop profiles (unlock, stats, counter, speed, cost/upkeep); troop ownership, per-commander capacity, training, garrison, casualties and recovery. Preserve existing source facts; distinguish simulated values.
### LOCKED D02-01 (owner approval 2026-12-02)
01C: 25 Mobile troop profiles are the core player roster; add special Legacy troops only after verifying their source identity and eligibility. Distinguish player-trainable, NPC-only and special unlocks; do not treat 39 simulated seed rows as approved player units.
02C: preserve source classification; add secondary tactical roles with explicit local-design provenance.
03B: each troop type has strengths and weaknesses; low-tier troops remain useful (cost, upkeep, speed, tactical matchups). No automatic obsolescence.
04C: special units may unlock through technology, named cities, events and quests; exact gates pending later D02 decisions.
05C: each immortal has a fixed individual troop specialty; occupation is a guideline, not a hard restriction. Specialty magnitude, mapping and stacking pending D02-02/04; D01 attack and defense caps remain authoritative.
06A: each immortal commands at most ONE distinct troop type per squad (one positive-count stack); empty squads are allowed in preparation, not as fighting squads. Up to six deployed immortals can each command a separate homogeneous squad; multiple immortals may command the same troop type. No mixed stacks within one commander's squad. This supersedes existing equal/weighted mixed-stack allocation behavior for future implementation. Preserve total troop ownership and Save v4; legacy mixed squads need explicit lossless migration/reallocation with no silent troop deletion, no bypass of capacity, and no in-flight battle corruption. Exact migration and capacity rules pending D02-04.
Status: owner-approved design only; no gameplay edits. D02-02 (stats, traits, counters) next. D01-07 runtime acceptance remains open.

### LOCKED D02-02 (owner approval 2026-12-02)
01B: rebalance all troop base stats for the current game, retaining original Mobile values and per-field provenance separately. Preserve D02-01 tactical identities and low-tier utility. Exact new values pending a balance specification; do not claim source parity for local values.
02B: preserve the entire Mobile counter table for all 25 source troops, including named exceptions and modifiers above +100%; do not flatten or cap the source values. Exact damage-phase application and precedence for overlapping rules pending D03; avoid duplicate application.
03B: speed affects both march time and action order within a combat round; no extra attacks merely from speed. Exact action sequencing and speed aggregation pending D03/D02-05.
04C: each immortal has a fixed troop-family specialty focused on one of attack, defense, life, speed or carry, with a 5–15% bonus. Exact hero mapping and growth curve pending; occupation is guidance only. Respect D01 commander attack/defense caps, no double counting.
05B: specialty has five ranks; gains experience from commanding its matching troop family in qualifying battles. Exact XP curve, anti-farming, and rank thresholds pending D02-07.
06B: one distinct tactical trait per troop family, not per individual troop. Exact effects pending D02-07/D03; avoid duplicating source counters.
07A: troops have no independent levels, ranks or veteran progression; strength increases via technology, commander and explicit effects only.
08A: faction differences are limited to troop stats and source counter rules, no added faction synergy or faction-wide counter layer.
Status: owner-approved design only. D02-03 training, acquisition, and unlock conditions next. No gameplay change, no new save version. D01-07 runtime acceptance remains open.

### LOCKED D02-03 (owner approval 2026-12-02)
01B: rebalance all unlock requirements for the current game; preserve Legacy evidence separately. Exact gates pending balance specification.
02C: unlock each of Man, Yao and Xian factions through quests OR control of corresponding territory, then train normally. Exact gates and persistence of unlock after territory loss pending specification; do not silently equate with Cấm Vệ ownership rule.
03C: Heaven and Yin-Yang units unlock via special achievements; training consumes ordinary resources plus rare materials. Exact achievements, material IDs and quantities pending.
04C: Cấm Vệ Quân training requires ownership of an appropriate named city; losing the city removes eligibility for new training orders. Existing troops and already-started training must not be silently deleted; exact treatment of queued/unstarted work pending.
05C: barracks may be built freely subject to available plots and construction requirements, no independent hard building count.
06C: shared training queue automatically schedules work across all eligible barracks. Eligibility is evaluated per facility; prevent double reservation, production or refunds.
07C: no fixed gameplay troop quantity cap per order; constrain by resources, population and training capacity. Validate safe integer arithmetic and quote/submit consistency; no arbitrary 500-unit limit.
08B: rebalance base training times; higher-level barracks produce faster. Exact rate/rounding and modifiers pending.
09B: each troop consumes population according to individual weight; reserve population when placing an order. Keep reserved, completed and canceled quantities consistent.
10C: preserve source resource-cost composition and adjust coefficients by troop group. No unrelated economy rebalance; rare material costs per 03C remain to specify.
11B: cancellation retains completed troops and refunds 100% of costs for troops not yet started, releasing their reserved population. In-progress unit handling and scheduling granularity must be specified without creating duplication or exploits.
12B: training continues offline subject to existing 8-hour offline progression cap.
Status: owner-approved design only; no gameplay changes. D02-04 command capacity and homogeneous squad allocation next. Existing Save v4 preserved, D01-07 acceptance still open.

### LOCKED D02-04 (owner approval 2026-12-02)
01C: one canonical command-point capacity based on current hero level, final strategy (Mưu lược) and leadership technology. Candidate base 500+150*level+10*strategy, not separately voted coefficients; balance specification pending.
02B: divide command points by verified source troop population weights (1/2/2/5 for the four ordinary families; use individual source values). Do not silently use unit count as command points.
03B: leadership technology (Lĩnh binh thuật) extends to level 50, +2% per level additive, maximum +100%; levels 31–50 are local design, source ends at 30. Define costs and prerequisites for extension.
04C: ascension +10% per completion, rebirth +5% per completion, additive linear within the progression bonus (max +75% with five each). Candidate final formula floor(base*(1+0.02*tech)*(1+0.10*ascensions+0.05*rebirths)), with other authorized effects and final cap; multiplication between categories is a proposed implementation detail.
05A: recompute after level reset, return excess troops losslessly to reserve. Do not alter in-flight snapshots.
06B: all owned heroes may have assigned troops; each army deploys at most six distinct heroes, respecting existing D01 city-level deployment unlocks. No hero or troop can be reserved in multiple armies or garrisons.
07A: free troop-family/type change for idle heroes; automatically return old troops to their actual reserve, with atomic validation and no duplication. No change while marching; garrison/combat locks to be specified.
08C: per-hero automatic replenishment toggle retaining selected troop type and target count, bounded by available reserve and current capacity.
09C: up to six simultaneous armies, unlocked progressively by city level and technology. Exact gates pending. Existing single-march state requires compatible multi-march migration within Save v4; no duplicated commanders or troops.
10C: manual and automatic allocation based on specialty, reserve availability and tactical priorities, always one troop type per hero and capacity-valid.
11C: up to ten formation templates; store references, target counts and order, not reserved heroes or troops. Validate on use.
12B: hard cap 300,000 command points per hero after all modifiers, before dividing by troop weight.
Status: owner-approved design only. D02-05 logistics, marching and garrison next. No gameplay edits. D01-07 acceptance remains open.

### LOCKED D02-05 (owner approval 2026-12-02)
01B: all combat-ready troops consume food, including unassigned reserve, assigned idle troops, marching armies and garrisons. Count every unit exactly once; wounded treatment consumption is separate.
02B: upkeep multiplier in city 1, marching 1.5, stationed outside city 2. Exact base rate and time unit need balance specification; do not assert original Mobile time unit.
03B: food shortage reduces morale, movement speed and combat effectiveness; no troop deaths or desertion caused by hunger. Define bounded penalties and recovery; distinguish city stock and army carried supplies.
04C: player selects carried food before dispatch, default quote covers expected round trip plus reserve. Deduct once from origin stock, account for remaining supplies and cargo capacity.
05C: supply convoys from cities and resupply from secondary cities and eligible supplying territories. No resource duplication or instantaneous remote transfers; exact eligibility and logistics gates pending.
06B: army movement speed determined by slowest nonempty squad after relevant valid effects; no empty squad speed penalty.
07B: Marching and Transport technologies each extend to level 50, additive +2% per level, cap +100%; levels 31–50 local design, source cap 30. Keep separate effects and define extension costs.
08C: travel time based on actual route distance, movement speed, terrain and route; authoritative map path and ETA consistent with quote and runtime.
09C: loot/cargo capacity based on surviving troops' aggregate carry, minus carried supplies, plus authorized modifiers. Define units, overload and resource priority without creating extra loot.
10C: per-army configurable resource priority order for raiding, bounded by real target stock and cargo capacity.
11C: physical loot credited only upon delivery to an eligible capital or secondary city; quest/reward receipts separate. In-transit loot remains owned cargo, settlement idempotent.
12C: ordinary troops may garrison without heroes; optional hero commanders improve defense. Each commanded squad remains one troop type; no double assignment.
13C: garrison capacity depends on territory level, type, defensive buildings and hero command points; exact formulas and weights pending.
14C: instant transfers within the same city, timed movement between locations. Source/destination ownership and troop conservation enforced.
15C: after capture choose return, station, or continue to another target; no teleportation, preserve surviving roster, supplies and cargo.
16C: simultaneous army slots unlocked through city level AND leadership technology, cap six. Candidate gates (city/tech) 1/0,5/5,10/10,15/20,20/35,30/50 were illustrative and not separately voted. Specify attainable gates and whether stationary armies/convoys occupy slots.
Status: owner-approved design only. D02-06 casualties, wounded and recovery next. Save v4, ONE GAME, Web only; no gameplay edits, no merge main, no Codex Cloud. D01-07 acceptance remains open.

### LOCKED D02-06 (owner approval 2026-12-02)
01B: split net combat losses into dead and wounded.
02B: wounded rate depends on outcome, attacker/defender and battle type.
03C: settle at battle end after actual losses and resurrection.
04C: total defeat increases death rate substantially but still permits wounded; exact modifier pending.
05A: NPCs have no persistent troop losses; in-battle losses still resolve normally.
06B: base wounded rate victory 80%, defeat 50%.
07B: defender adds 10 percentage points.
08C: siege modifiers depend on fortifications, siege tools and damage type; exact values pending D03.
09C: retreat losses depend on speed, pursuit and army condition; exact rules pending D03.
10B: wounded rate capped at 95%.
11B: dedicated infirmary building; verify source identity or mark local design.
12B: freely build infirmaries subject to plots and construction requirements.
13B: capacity uses troop population weights.
14C: overflow enters waiting area with rescue deadline.
15B: overflow rescue deadline 24 hours.
16B: treatment costs 30% of new training resource cost.
17B: treatment takes 30% of base training time.
18B: shared treatment queue automatically schedules across eligible infirmaries.
19C: manual priority; default earliest deadline then arrival order.
20C: treatment progresses offline without time cap; other existing offline caps unchanged.
21B: field wounded accompany army until delivered to treatment location.
22A: wounded do not affect marching; no wounded speed or cargo penalty.
23C: timed wounded transport between cities.
24B: wounded retain population occupancy until death or discharge.
25C: choose destination after recovery, default local reserve; eligible automatic replenishment allowed.
W01–W12 supplementary rules proposed previously, not separately approved; conservation, idempotent settlement and Save v4 compatibility remain existing invariants. Exact overflow clock semantics, treatment cancellation, rare material cost treatment, field rescue and captured infirmary handling remain specification items. D02-07 next. Design only; no gameplay edits.
 
### LOCKED D02-07A (owner approval 2026-12-03)
01B tier tradeoffs; 02B attack, defense, HP, speed, carry, population weight, food; 03C Mobile source baseline controlled adjustments; 04C contextual efficiency; 05A special troops superior across combat attributes; 06B one tactical trait per family; 07C fixed individual hero specialty based on lore and role; 08C specialty boosts all five troop attributes (supersedes earlier single-stat rule); 09B ranks 5/7.5/10/12.5/15%; 10C qualifying actual participation, contribution and difficulty; 11B cumulative XP 0/500/1500/3500/7500; 12C suppress weak-target and abnormal repeat farming.
13C command base 1000+300*level+30*final strategy; 14B multiply tech group by additive ascension/rebirth group; retain 300000 cap; 15A city/tech gates 1/0,5/5,10/10,15/20,20/35,30/50; 16B stationed army occupies slot until dissolved or formal garrison transfer; 17B separate convoy cap by transport tech.
18B training time adjusted by strength, weight and role; 19B barracks productivity 1+0.1*(level-1); 20B sum eligible barracks productivity; 21B retain source resource composition, adjust group coefficients; 22A loss of unlocking territory immediately removes training entitlement (clarify independent quest entitlement and queued orders); 23B loss of guard city completes active portion, cancels/refunds unstarted.
24C food by population weight and troop coefficient; 25B special troops +10–50% food versus ordinary same weight; 26B progressive shortage penalties; 27B max speed -40%, attack/defense -30%; 28B cargo overload slows army, permit discard or resupply; wounded remain exempt per D02-06.
29B infirmary capacity 10000 population points per level; 30B productivity 1+0.1*(level-1); 31B overflow 24h clock begins upon arrival at city without capacity; 32B treatment 30% ordinary resources, no repeat rare materials; 33B wounded food 25% of city combat-ready rate; 34B extend existing research cost curve to 50 with controlled growth; 35B research building and prerequisite tech; 36C multi-axis balance by population, cost, counters, logistics, siege and actual role.
D02-07B detailed source roster and numeric formulas pending. No gameplay edits.

### LOCKED D02-07B (owner approval 2026-12-03)
01C multiple fixed troop families per hero; 02B specialty multiplies hero modifier group once; 03C special troops 50–100% stronger than comparable ordinary troops; 04C redesign all training costs (supersedes prior cost preservation where conflicting); 05B hourly food accrual settled in real time; 06C maximum shortage penalty after 12h; 07A immediate morale recovery on resupply; 08A convoy cap min(6,1+floor(transportTech/10)); 09B overload speed multiplier max(0.2,capacity/cargo); 10B territory loss revokes training even with completed quest; 11B complete active training portion, cancel/refund unstarted; 12B cancel treatment refunds unused resources, unresolved wounded return to eligible waiting area; 13A all expired overflow wounded die; 14B admitted wounded exempt from 24h deadline while valid capacity exists; 15B base specialty XP 25 before contribution/difficulty; 16B defeat earns 50% eligible XP; 17B retain specialty XP/rank through ascension/rebirth; 18B retain source baseline, adjust necessary fields with documented deltas. Detailed roster and 482 specialty assignments pending verification. Design only.

### D02 design baseline acceptance checkpoint
D02_TROOP_DESIGN_BASELINE.json consolidates 25 troops, 625 directed counter pairs and 482 specialty assignments. 408 explicit source pairs; 217 neutral assumptions. Source exceptional combat stats preserved, provisional minimum 150% ordinary combat stats for special troops; aggregate 150–200% target to be tested under D03. Training cost redesign and family traits are working design defaults. Initial economy static check recorded; no long-run acceptance. Individual lore verification, rare material quantities, territory IDs and missing prerequisites remain open; do not claim full D02 acceptance. Proceed to D03 design without another D02 questionnaire; resolve combat-dependent balance in D03 and territory bindings in D06. No gameplay edits.

## D03 — combat
OPEN: canonical V13 route, legacy save compatibility, active/reserve ordering, action order, duel/army/artifact boundaries, siege, victory/settlement, replay. No replacement engine.
### LOCKED D03-01 (owner approval 2026-12-03)
01A one active squad per side, remaining squads reserve; 02A player-defined deployment order; 03B immediate replacement upon elimination; 04A reserve squads do not participate in combat; 05B voluntary switch at round start forfeits that side's action for the round; 06B surviving switched squad goes to end of reserve queue and may return; 07B maximum 50 rounds; 08B timeout means attacker fails objective and defender wins; 09A hero at zero HP leaves surviving troops fighting without active effects or command bonuses; 10B hero with no surviving troops exits army combat, may participate only in a separate duel phase; 11B hero-less troops may defend garrison but cannot launch ordinary expeditions; 12B multiple armies resolve separately by arrival time, six squads per army maximum; 13B basic enemy information, details depend on scouting; 14B auto default with legal manual decisions; 15B offline completion using saved combat settings; 16B fixed seed and event log, replay never settles rewards again. D03-02 action order and round semantics next. Design only, no gameplay edits.

### LOCKED D03-02 (owner approval 2026-12-03)
01B final effective speed; 02C seeded random tie; 03B initiative recalculated at round start; 04A one normal attack per eligible squad per round; 05B eliminated squad loses action; 06B eligible artifacts before normal attack; 07B sequential configured artifact order; 08B if first artifact eliminates target end attack turn, no MP for unused artifact; 09B zero hero HP immediately disables casting, surviving troops may attack; 10B all learned eligible skills apply at their triggers; 11B immediate replacement enters but acts next round; 12B no overflow damage to next squad; 13B simultaneous voluntary switches forfeit both actions; 14A unlimited voluntary switches at action cost; 15B preserve HP MP effects in reserve, durations advance globally; 16B hero-disabled surviving squads may switch normally; 17B periodic damage/healing at round end in fixed order; 18B guarantee N eligible effect opportunities by effect type; 19B effect-specific stacking, default strongest and refresh duration; 20B mid-round speed changes affect next round initiative; 21C control restrictions depend on effect type; 22B HP/MP recovery only from valid skills/artifacts/effects; 23B simultaneous end-round elimination settlement then replacements; 24B mutual total elimination defender wins objective; 25B settle round 50 fully before timeout; 26B AI continues saved tactics absent input; 27B presentation x1/x2/x3/skip independent of logic; 28B event log records order, source, target, damage, effects, MP, replacements. D03-03 damage/defense/counter next. Design only.

### LOCKED D03-03 (owner approval 2026-12-03)
01B squad HP damage then casualties; 02B mitigation 100/(100+defense); 03B retain partial soldier HP through battle; 04B initial scale .24 subject to controlled validation; 05B seeded .9–1.1 variance; 06B minimum 1 HP for eligible nonimmune hit; 07A D01 command formula; 08B D02 specialty all five attributes; 09B additive within groups multiplicative across groups without duplication; 10B nonnegative final stats; 11B morale multiplier .5–1.2, morale 80=1,100=1.2; 12B morale and logistics penalties once each; 13A preserve source counter matrix, 217 unlisted neutral; 14B multiply damage by 1+counter once; 15B equipment/artifact counters separate scoped effects; 16B elemental effects only when explicitly supported; 17B four D02 family traits; 18B crit only from eligible sources; 19A default crit 1.5; 20B dodge partial damage reduction; 21B defense then shield then HP; 22B true damage explicit only; 23B preserve partial soldier HP ratio on max HP changes, no new troops; 24B healing living troops only, resurrection separate; 25B equal population comparative special troop strength; 26B prioritize costs/time/unlocks/counterplay before stat changes; 27B D02 casualty settlement; 28B test 625 pairs at multiple scales, hero/specialty and equal costs. Design only. D03-04 next.

### LOCKED D03-04 (owner approval 2026-12-03)
01B passive/conditional/timed skills; 02B passive free, active costs individually defined; 03B individual skill curves cap 50; 04B all eligible skills fixed priority and stacking; 05B zero HP disables command/new triggers, existing effects persist valid duration; 06B counter damage event only, no recursive chain; 07B preserve source artifact effects, label simulated missing rules; 08B nonowners may equip if eligible, exclusive owner bonus; 09B four ordered slots with priorities/conditions; 10B skip unaffordable artifact; 11B invalid target no cast or MP cost; 12B no universal cooldown, only justified individual limits; 13B effect group stacking default strongest refresh; 14B individual simulated MP costs by effect/scope where unknown; 15B direct hero damage only explicit scope; 16B army effects active squad only, exceptions must comply D03-01; 17B divine +3% personal stats per level, command conversion once; 18A divine milestones 5/10/15/20; 19B occupation foundation plus individual role; 20B talent/divine independent with stacking control; 21B divine triggers no extra normal action; 22B stun disables affected entity actions, distinguish hero/squad; 23B seal blocks scoped casting/active effects not normal attacks; 24B bind restricts switching/retreat/movement per description; 25B resistance reduces probability or magnitude, immunity separate; 26B consecutive same-group control diminishing returns except source exceptions; 27B cleanse eligible negative effects only; 28B explicit troop resurrection bounded by own squad casualties; 29B explicit hero resurrection only; 30B leech actual HP damage excluding shield/overkill; 31B reflected damage cannot reflect, bounded trigger chain; 32B seeded randomness logged; 33B MP capped, no infinite casts; 34B unresolved effects require explicit design and evidence labels; 35B audit 151 artifacts, skills, divine and actual consumers. Design only. D03-05 personal duel next.

## D04 — equipment/items
OPEN: slots, requirements, upgrade/gems/stars, artifact effects and costs, all item sinks/rewards. V6 historical checkpoint lists 26 goods without unique sinks and 174 unmapped mountain reward IDs; re-audit before claiming current counts.
## D05 — city/economy
OPEN: confirm existing 28 inner/37 outer plots, repeatable buildings, unlocks, queue cap 1-5, production/population/tax/food, offline cap 8h. No economy rebalance unless explicitly necessary.
## D06 — world
OPEN: all valid cells interactive, raid/capture distinction, named cities and mountains, ownership/garrison/recall/abandon, refresh, NPC attacks, alliances, campaign. No online PvP assumption.
## D07 — progression
OPEN: normal clean-save progression, chapter requirements, tower, Buzhou gates, long-term objectives; no artificial rewards or reduced NPC strength merely to pass. V6 evidence does not prove gates 4-5.
## Acceptance
Document approved rules with values, evidence, implementation authority and status; reconcile actual code, preserve saves, run focused regressions and one natural browser playthrough. Visual acceptance follows using actual runtime. Do not mark D complete while material decisions remain open. D01-01B and D01-02 through D01-06 are owner-approved design. D01-07 implementation and remaining sections are open. No runtime acceptance is implied.
