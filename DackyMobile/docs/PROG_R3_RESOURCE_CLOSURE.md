# DACKY — PROG-R3 PROGRESSION RESOURCE CLOSURE
Date 2026-12-12 ICT. **DESIGN RESOURCE AUDIT COMPLETE — CONDITIONAL PROGRESSION, NOT EARNED 365D PASS.** Base fb0177bd9935a62d73a9a11eb684abc8e2e0340e; branch review/dacky-premium-visual-rebuild.
Inherits [PROG-R2](PROG_R2_TOTAL_PROGRESSION_DESIGN.md), [military design package](FINAL_MILITARY_DESIGN_PACKAGE.md), [CURRENT_RELEASE](CURRENT_RELEASE.md) and [DECISIONS](../DECISIONS.md). Owner B authorizes research only. Runtime remains R10 bdd72935 / CI146; no runtime, Save v4, assets, LOCK, CI, source IDs, prices, odds, caps, or balance changes. ONE GAME, Web/offline HTML, production ×5, training ×10, march ×20, construction capacity at least3, strong-v2/restore-v1, R6, 151 VFX, 8906, 18 set HOLD and military Guard HOLD. No main merge, no Codex Cloud, no new test/render or paid dependency. All new portfolio choices and forecasts below are candidates, not owner-approved LOCK.

## 1. Evidence boundary / correction of old economy assumptions
Direct exact-HEAD consumers and tables read: D08_LEVELS (1440 rows, 810 building /630 technology), D08_TROOPS25, D04_GEAR, D08_ITEM_ROWS, G01_POLICY, R2, D06 waves, legacy advanced rows, engine quotes, treatment, logistics, treasury. Arithmetic executed in JS on the retrieved source rows, not executing game runtime or editing files. Prior D05_R6_ACCEPTANCE and LONG_REGULAR_AUDIT are historical conditional design models: D365 regular 60k army, capital30, 193710 vouchers, 92 copies chest6281/4600 4713, 61.2% forge, 25.515m forge gold. Cannot transplant these receipts into PROG-R3: flex-v1 regular projection is 68790 vouchers; old chest6281 offer 117 vouchers/highest35 has consumer reward.chest, not supported by current quoteEarnedItem except exact rareSetRow chests. 6281 not that special route; no guaranteed earned chest6281 in this model. 50 units per opening from historical conditional chest design is not drop frequency or access proof. Current Xu shop supports only 4712,4713,95601/2/3 with hasDemand; XP book SKU design rows are not live Xu offers. Do not credit all 1122 design offers. Original server parity unknown.
Key findings: resource stock caps require prebuilding storage; actual production/population credit capped 8h per advance gap, separate salary budget up to24h; civilian supply is often a stricter bottleneck than nominal training speed; reserve and assigned force counted separately from total owned or weighted command. Rare troops gated after prerequisite Boss/Buzhou clears; cannot use their future output to guarantee prerequisite victory. Endgame gear purchase, item acquisition and enhancement are distinct.
 
## 2. Minimal practical capital portfolio — baseline quote arithmetic
Chosen static portfolio (not optimal global build). Starter levels capital2, government1, housing2, hostel1, barracks/granary/farm/manor/storehouse/academy1. Opening food1600, timber1300, stone1150, iron1200, gold950, jade6, population180, 18 troops; existing legitimate rewards not assumed beyond this. Include all preceding levels and dependency closure; repeated storehouse/granary start lv0, allowed in CITY_REPEATABLE. One each other building; no satellite or combat loot credited.
| Goal | D30 | D90 | D180 | D365 |
|---|---:|---:|---:|---:|
| capital |8|16|25|30|
| barracks |8|15|25|30|
| manor |5|10|15|20|
| housing |8|16|20|25|
| government |7|15|19|24|
| farm/grove/mine/foundryfield/market |5|10|15|20|
| storehouse copies ×level |1×5|2×10|3×20|3×20|
| granary copies ×level |2×5|3×10|3×20|3×20|
| clinic |5|10|15|20|
| workshop/foundry |5|5|5|5|
| training |8|10|10|10|
| altar/hostel |1|1|1|1|
| academy |8|10|20|30|
| tech06/13/19 |5|10|20|30|
| tech09 |8|10|10|10|
| tech01–05 |5|10|10|10|

Static dependency and stock-ceiling audit: start actual levels; per stage loop target rows, select first next level whose explicit building/tech prerequisites are met and cost <= current neutral storage capacity for every resource; apply row to hypothetical completed level map, recompute caps after each row; stop if no eligible row. All 559 rows traversed, 0 storage/dependency deadlock. External rank/population/item requirements logged, not treated as earned, and actual plot assignment, queues, acquisition, current stock and timing not simulated. Repeated warehouses/granaries legal type; actual city plot placement must use existing valid quote. No planned increase beyond actual construction capacity. Stock ceiling formula capital base + sum storage effects, tech06 +4%/level, food synergy farm/granary5 +5%. No policy/buffs. This is necessary condition, not sufficient affordability.
| Cumulative target | Completed rows | Food | Timber | Stone | Iron | Gold | Base build hours | Base research hours | 4906 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| D30 |145|222588|249753|187733|140508|153918|28|17|0|
| D90 |292|2023586|1935186|1374466|874219|1385522|154|80|0|
| D180 |464|12444033|13198215|8404592|4889558|7335068|702|238|5|
| D365 |559|24989361|25483335|17654968|10632122|16917734|1382|699|10|

Hours rounded, raw duration sum (not wall clock, no speed bonuses). Includes neutral cost, excludes recurring upkeep, salaries, combat, heroes, repair, transport, gear, satellite and optional buildings. External max official rank D18017, D36518 (fame28900/32400, cumulative promotion gold15300/17100 if ordinary sequential promotion only). External min population D30 1815 / D90 6765 / D180 14135 / D365 21295; cannot consume civilian reserve below required quote. Other external totalBuildingLevels up to30. Gate 4906 via workshop5 legal craft: 1200 food,800 wood,500 stone,700 iron,400 gold,1800 base seconds per unit; max3/city/day, busy/bag checks. 10 blueprints =12000/8000/5000/7000/4000,5 base hours, minimum4 eligible days at one workshop. No item grant. Base portfolio with blueprints, rank18 gold and foundry6–15 (for +20 forge) adds 34492 food,53147 timber,30768 stone,65085 iron,21100 gold; foundry6–15 exact 22492/45147/25768/58085/0,21.586 base hours, prerequisites already included at D365. Final developed portfolio conditional cost 25023853 /25536482 /17685736 /10697207 /16938834. Foundry6–10 alone +6453/12946/7391/16655/0,5.787h enables +15. Actual upgrade costs may vary under approved policy/buffs; no change proposed.

| Snapshot | Food cap | Each other resource cap | Civilian cap (one housing) |
|---|---:|---:|---:|
| D30 |97229|37944|20688|
| D90 |507169|239128|49382|
| D180 |2014518|1388692|69041|
| D365 |2467964|1702791|90596|
Capital30 single quote food1980689 timber1584551 stone1188413 iron594207 gold891310. Need storage *before* upgrade, not future cap. Static sequence reaches all required thresholds with storage20 copies and tech6 rising before high quote. One warehouse30 at capital30 would have (17000+492632)*2.2≈1121190, insufficient even after completion for timber final quote. Don't blindly upgrade all storage30: earlier larger portfolio with four stores30 and three granaries30 costs 53.72m food,64.42m timber,80 blueprints, vs current lean 24.99m/25.48m/10 blueprints. Avoid overinvestment unless actual route needs extra capacity.
 
## 3. Production, offline credit and population
Capital formula: ×5 applied once to base + industry×tech×policy×buff + gold tax; owned land production already scaled. Industry labor ratio .25+.75×min(1,floor(.6*P*laborRate/100)/demand); morale .6+.4*M/100. Gross rates below are neutral at full labor/morale, base+industry, no gold tax, land, satellite, market trade or loot; no actual balance claim. Baseline foundry5 included; optional upgrade15 not credited. At D30/90/180/365 targets, per 24 credited hours:
| D | Food | Timber | Stone | Iron | Gold excluding tax |
|---|---:|---:|---:|---:|---:|
|30|146964|123168|115272|136296|66000|
|90|455184|382655|358512|381480|211680|
|180|841104|707664|663360|686328|420600|
|365|1301328|1095168|1026528|1049496|685080|

R10 engine OFFLINE_CAP_SECONDS=28800, not per calendar day guarantee: per advance gap production/population max8h, longer unpaid-offline elapsed not credited. Salary can count up to24h per advance; cultivation, queues and paid treatment have their own actual elapsed rules. Regular persona 261 active days and one effective 8h advance per active day =>2088 credited hours/year, not8760. Multiple genuine advances can change effective hours; no artificial clock or automated farming assumption. Apply stage-end gross rates optimistically for all credited hours within each preceding interval; even this gross envelope excludes actual progression lag and overflow:
| D | Credited h | Gross food | Timber | Stone | Iron | Gold excl tax |
|---|---:|---:|---:|---:|---:|---:|
|30|176|1077736|903232|845328|999504|484000|
|90|520|7602040|6387953|5984000|6467384|3518080|
|180|1040|25825960|21720673|20356800|21337824|12631080|
|365|2088|82650616|69543009|65181856|67165816|42546240|
Not a guaranteed upper on total income: taxes/satellites/bonuses may add; not net: stock overflow, morale, labor shortage, idle time, build lag, upkeep, other spends subtract. This component envelope must not be declared spendable. Salary = sum(2+.15*currentHeroLevel)/h. Six lv100 =102/h=2448/24h; six lv200=192/h=4608/24h, six300=282/h=6768/24h; full-year fixed lv200 example 1,681,920 gold (not actual trajectory). Retain valid arrears. For each real checkpoint reconcile resource balances independently per city: start + credited production + lawful tax/trade/reward/convoy imports - overflow - construction - research - training - upkeep - treatment - salary - gear - hero development - exports/transport. Convoy resource is transfer not newly created income.

Population natural hourly=(1+.002P+sum housing growth)*( .6+.4M/100 )*(1-P/cap)*(1+policy)*(1+governor). Max over P at neutral full morale given cap C and a=1+housing growth, b=.002: P*=(C-a/b)/2 clipped; peak (a+bP*)(1-P*/C). Even using mature cap for preceding interval, full24h/year peak cumulative ~341962 population including starting180, one 8h advance on 261 active days ~81410; D30 2236, D90 11467, D180 30742. This is loose neutral single-capital natural-growth envelope, assumes optimal P maintained, no policy/governor/extra houses/satellite/pack/other population rewards; not attainable prediction. Actual training deducts civilians at order start; not merely capacity. If training100k standard mixed needs180k, 300k needs540k, both exceed 81410 natural envelope. Adding housing and government or satellite production/legal civilian packs is a route to study, not free supply. 4903 Cáo Thị Di Dân gives min(cap-current,max(100,floor(.2cap))) if actual owned and consumed, no earned offer verified; do not assume infinite source. At mature cap90596 one pack max18119. Existing settlePopulation/relieveLabor debit 100food/50gold for +10 civilians (actual cap); e.g. 98,590 shortfall for 100k standard mix without losses even vs 81410 envelope =>9859 actions and 985900 food/492950 gold, impractical as main strategy. No new autoplay. Acknowledge governor role and satellite economy have costs/actual access, quantify only after chosen lawful route. Prior R2 300k headcount is stretch, not standard annual mandate.

## 4. Hero growth, actual materials and XP closure
Local curve 100+34L², ascension resets current level/XP to1/0; highest preserved. From Lv1 five ascensions require337111790 EXP total plus final Lv1→300 304501600 =641613390; five rebirths from1→59 add11372930. No duplicated XP between reset legs. Base room-only arithmetic in R2 4628.621h assumes phase content already earned, all orders and gold, no wasted XP. Source base levels and real battle XP can lower time. Ascension exact 5×4724 and 100k/200k/300k/400k/500k gold=1.5m; first offline event may grant one actual Lệnh once; 5 rebirths=600k gold, divine lv1→20 plus deify150k =5850000; combined one hero all =7950000 gold, six =47700000, 30 ascension orders. Not a mandatory six-hero endpoint. For 4724 source route actual R2 first eligible Lv8–10 land raid per UTC day rotates 4716/4718/4719/4724; 20 eligible days yield5 orders, 120 yield30 if uninterrupted from start sequence, actual raids/identity required. Stronghold actual newly secured target yields10 contribution, exchange4724 cost25/day limit1, 13 new secured targets yield enough for five orders (130 contribution) if no other spend. Avoid counting same stronghold repeatedly or double allocating. 4725 higher named order not substitute without actual quote.
| XP ID | XP/unit | Actual deterministic R2 acquisition |
|---|---:|---|
|4301|1000|raid distinct Lv3–7 max10/day + scout distinct Lv3–10 max3/day; stronghold exchange1 point max10|
|4302|10000|raid distinct Lv8–10 max5/day; exchange2 points max5|
|4303|100000|exchange10 points max1/day|
|8902|500000|Buzhou1 cleared, room12h, cooldown2d|
|8903|1000000|Buzhou2,12h,2d|
|8904|5000000|Buzhou3,12h,5d|
|6316|10000000|Buzhou4,12h,4d|
|8905|50000000|Buzhou5,12h,30d|
|8910|10000|source effect verified, no assumed drop frequency|
Room slots manor1/5/10/15/20 =>1/2/3/4/6; per hero max18h UTC, 2/6/12h duration; unassigned/not governor/not in march. Book room consumes actual room hours and only after valid settlement. XP sourceFixedHeroXp in gameplay-p15 requires verified description; use actual hero target idle, confirm overflow; no selling/rebuying loop, no repeated reward. 4405 boost +25% one booked session, earned39 vouchers/day and highest20 gate; don't automatically spend 261×39. Xu book SKUs inactive. Ordinary 3 scouts+3 low raids+2 high raids =26000 XP in consumable books/active day; regular 239 active days after D30=6214000 XP, conditional, not enough for late ascension alone. Materials 4716 etc are separate refinement sink; preserve 85/75/65/55/45% exact base and actual aids, not used in forecast. 

### Conditional single-focal arithmetic, not gameplay
Use Lv1; 5 active days/week first5 of each block, 2 assumed tower clears on active days after D7, room phase=min(ascension count, number of reached 20/50/100/150/200 floors), base phase rates 10k/35k/70k/120k/200k/250k per hour, 4724 every fourth active day after D30 from eligible raid, no other XP, assume all gold/idle slots/content gates satisfied, apply each day's EXP then ascend immediately if threshold and order (discard excess on reset). Actual storyStage/Buzhou may alter phase; no RNG, no battle XP, no rebirths, no source base-level advantage. Conditional Buzhou-book sensitivity schedule clear1 D90,2 D180,3 D270,4 D300,5 D340; at most one credited book per 7d per cleared floor (floor5 every30d), count only on next active day, use extra idle room heroes and actual completed booked12h per award; room slot scheduling and wins NOT verified. No future books used for prerequisite clear. Arithmetic accumulated XP, not playtest.
| Profile | Ascension days 1–5 | D365 current/highest | Status |
|---|---|---|---|
|6h/active day, no books|134,263,–,–,–|139/139|2 ascensions|
|12h, no books|66,131,208,297,–|217/217|4 ascensions|
|18h, no books|44,87,138,198,267|300/300|conditional D361 Lv300, leaves little time for combat|
|12h + ordinary field books|59,121,197,283,–|232/232|4 ascensions|
|12h + field+Buzhou book schedule|59,114,180,253,316|288/288|5 ascensions; 267m booked book XP, conditional clears|
The last route depends on combat success outside this arithmetic, not a proof of it. Regular day365 credible design band one focal highest 160–250 conditional on actual XP route, lv300 stretch; six commanders current levels must be viable at dispatch, do not use highest-only stats or reset six simultaneously. Other heroes get separate room budget and books, no duplicating 641m. Prior R2 candidate 184-day max hero was based on assumed book volume, not earned. Battle points not free from room; one skill lv50 including advanced1,187,100; six7,122,600 per hero. Prefer 2 role skills lv20+ and one near effective cap; advanced and caps per MIL.

## 5. Gear sources, exact 36-piece cost benchmark and shared rare budget
D08 exact offered Cam rows count109, **all 21 Cổ Khí +88 Cấm Khí**, price95–107. They do not supply the six core slots. For those, distinguish 12 exact one-time target chests (Bá Vương and Hoan Hi, six each;150 thẻ each=1800 total, at least6 qualifying ISO weeks per set, actual distinct Boss2/mountain3, highest50, market, bag); other core slots depend on actual eligible loot or other legal source. G01 excludes already-owned, filters level/occupation/slot, ordinary gear window up to108; orange quality nonzero only at L>=41. No assumption of deterministic loot by ID. 
Benchmark 36 distinct real Cam rows, six slots×six groups:
- Bá Vương 9001,9002,9003,9004,95248,95348.
- Hoan Hi 95802,95803,95804,95805,95806,95807.
- 24 potential G01 gear IDs by slot: Mũ7236/8775/7244/7248; Giáp7237/8776/7245/7249; Đai7238/8777/7246/7250; Giày7239/8778/7247/7251; Tay95235/95240/95237/95238; Vũ Khí95335/95340/95337/95338. Levels42–78, all in G01 gearIds, no guaranteed acquisition or verified occupation assignment to six specific heroes. Not six guaranteed completed set bonuses, only cost benchmark for core slots. Actual Cổ Khí/Cấm Khí/Ngựa, gems, artifacts and durability extra, and HOLD unchanged.
Use exact per-ID local enhanceGold/material and starGold/material arrays. Default unprotected probability1/.8/.6/.4 across +1–5/6–10/11–15/16–20, guaranteed attempt1/3/5/8. Expected attempt count sum((1-p)^k,k=0..cap-1); rounding aggregate up. Min first-attempt all successes, upper pity assumes every tier reaches guarantee, no protection/transfer/refund/salvage, no gear lost, same 36 copies. Forge gate1/5/10/15, stars require +5/+10/+15/+20. 
| Target 36 pieces | Gold min | Gold expected | Gold pity max | 4713 min/expected/max | 4712 | 95601/95602/95603 |
|---|---:|---:|---:|---|---:|---|
|+5 /3★|2577020|2577020|2577020|36/36/36|144|108/0/0|
|+10 /6★|6902160|7476445|11687860|396/483/1116|144|108/216/0|
|+15 /9★|12975560|15701930|31013020|936/1374/3816|144|108/216/324|
|+20 /10★|18312730|27210928|65981540|1656/3143/9576|144|108/216/468|
12 exact rare set pieces +20/10★ alone expected 9,284,836 gold/1048 4713, min6,248,610/552, max22,514,080/3192, 48 4712,36/72/156 star stones. No guarantee acquisition or full set consumer. Even expected 36 max gear + lean development gold 44.15m before recruitment/salary/troops > regular component envelope gold42.55m excluding tax. Actual gold income from tax/trade/etc and distinct gear choices decide. Prior +20/full-stars Boss fixtures should not be default D365 affordability assumption.
Regular 261 active-day theoretical Xu repeat ceiling15660 (+ max first clear900 and milestone1110 one-time only if earned). At 50% share of repeat Xu for 4713 floor(7830/24)*20=6520 units, vs 365 fully active assumption9120. Daily 3×20=60 units if demand; shop 10 orders/300Xu max, no bypass. Gear expected +20 3143 rounds to158 packs=3792 Xu; 144 4712→15 packs180 Xu; stars 108/216/468→11/22/47 packs at18/36/54=198+792+2538=3528 Xu. Total7500 Xu, excluding other items/rare troops, all legal shop demand assumed, purchase only after exact eligible owned gear needs. Pity 9576→479 packs11496Xu +3708=15204. For 36 +15 expected 1374 4713→69 packs1656Xu plus180+198+792+1782=4608Xu; +10 expected483→25 packs600Xu+180+198+792=1770Xu. Actual bag, quotas, item source binding and highest gates. No separate Xu wallet per army/gear. At 50% allocation, 6520−3143=3377 stones before other spends; e.g. 10k Thiên Đình+10k Âm Dương cost1000+2000=3000, possible on paper but prerequisites and losses unresolved; 20k Thiên Đình+20k Âm Dương consumes6000, leaves insufficient for 36 expected max gear under 6520. Increments in batches of20; prefer reserve rather than spend ahead of actual gate.
G01 deterministic Buzhou bonus 2/3/4/5/6=20 stones only after all 5 gates settled. Ordinary daily max 6 mountain+2 Boss eligible receipts, one item per ordinary successful loot receipt; mathematical ceiling 8 units 4713/day if all item results same (not realistic). Example conditional L61–80 repeat mountain base material category50%×4713 material40%=.2 expected stones per eligible receipt before fallbacks/set modifiers; Boss repeat L81–100 category50%×50%=.25. Do not credit this expectation as actual; no new drop rate. Chests with unverified access credit0. 
Rare troop actual quote gate:
1040/1041/1042/1043 city & barracks22/23/24/25 and field1 first1/2/3/4 Boss exact receipts, 2 stones/20; 1050/1051 city & barracks26/27 + Buzhou4, 4/20; 1052/1053 city & barracks28/29 + Buzhou5,4/20; 1063 city & barracks20, named city250002,0 stones, population5 each. Therefore first Boss and Buzhou4/5 cannot be budgeted using later unlocked tiers as required. Keep ordinary/faction legal alternatives, no source change.

## 6. Troop, sustain and replacement budget
Per D08 ordinary cost: Trường Kích1000 30food/25wood/15iron/8gold, pop1,10s; Đao1001 45/40/45/16,pop2,25s; Cung1002 40/65/15/18,pop2,30s; Kỵ1003 110/35/75/40,pop5,75s. Gate barracks1/5/10/15, tech09 0/1/5/10, Cung workshop1, Kỵ workshop5+tech13 1. Portfolio 50/20/20/10% by headcount is planning example only, not new composition rule. Six squads homogeneous, cap each floor((1000+300level+30finalStrategy)*tech/ascension/command multipliers), max300000 weighted capacity, not same headcount. 100k mix 180k population, 300k mix540k; 500k mix900k. One legal formation could use 2 spear/1 shield/2 bow/1 cavalry or other role distribution, exact individual commander quotes required.
| Headcount | Food | Timber | Iron | Gold | Pop | Base training h after ×10 only | Food/day city healthy, neutral |
|---|---:|---:|---:|---:|---:|---:|---:|
|10k|430000|370000|270000|148000|18000|6.528|4000|
|100k|4300000|3700000|2700000|1480000|180000|65.278|40000|
|300k|12900000|11100000|8100000|4440000|540000|195.833|120000|
|500k|21500000|18500000|13500000|7400000|900000|326.389|200000|
500 units/order max, min200/600/1000 orders for 100/300/500k mix, distinct barracks queues only; no instant training. Duration exact max(4000,q.seconds*1000/site speed)/10, buff time reduction as source. Population debit at order initiation; cancel actual policy. Salary and civilians cannot be counted as troops. City upkeep uses source mobileUpkeep*.25/day, field D08 ×1.5 travel ×2 wait and wounded quarter in current consumer; basic rows same. Military package flags rare source-vs-D08 and wounded policy conflict; no normalization here. E.g. 100k mix daily40000 city, travel2500/h, waiting3333.33/h, 2h travel+6h wait=25000 food if force unchanged, before return/reinforcements, no double-charge. Exact route may much shorter due ×20; use real order quotes, reserve 24h food as planning heuristic not hard game gate. 
Treatment native d06-treatment: bed capacity=10000×clinicLv weighted population; productivity 1+.1*(Lv−1); cost ceil(.3*ordinary per-unit cost*N); duration ceil(baseSeconds*N*.3*1000/productivity), no training ×10, no new 4713 on recovery. Overflow deadline24h for those without physical beds; admitted can complete after deadline, inability to pay not by itself overflow. Wound arrival and clinic location matter, transport cannot reset deadline. Clinic is unique in capital CITY_REPEATABLE list; no plan for four capital clinics. Multi-city treatment uses actual remote clinic/transport consumer, no imaginary beds; conservative route first recover at capital, relocate only legal. 
At clinic20: capacity200000 weighted, productivity2.9. 450k casualty stress (illustrative), 75% wounded successfully recoverable assumption→337500 wounds/112500 dead. Mix weighted607500; exceeds one clinic by407500. For 33,750 wounded cavalry alone duration~72.7h if admitted as a batch; overflow severe unless exact cohorts/other clinics/treatment recovery schedule demonstrate capacity. Cannot assume 75% actually recover; failure/overflow may make actual losses larger. Direct military evidence E05 historical prepared six pre-level81 +20/full-star sets: Boss20 own casualties418311/422383/451383, Boss25 445864/453349/477016 on seeds17/27/177; six wins in CI106 diagnostic, not earned R10 route. These observations make R2 annual 100–300k ready target insufficient as a universal win threshold, not a reason to nerf NPC. Need legal command/dispatch and recovery with actual build.

### Annual 44-encounter sensitivity — NOT predicted casualties
25 first Boss clears +19 Buzhou waves =44 minimum successful fights, excluding failed/repeat/land/stronghold/fatigue events. Assume starting target100k trained (ignore 18 starter for conservative small diff), every engagement independent total casualties 10k/50k/150k, 25% permanently lost and 75% admitted/fully recovered with base mixed costs; population only for trained replacements, costs treatment +training. Actual settlement dead/wounded split, overflow and losses differ. No reward or resource refund assumed.
| Per encounter | Total casualties | New training incl100k | Civilian demand | Orders | Food | Wood | Iron | Gold |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
|10k|440k|210k|378k|420|13287000|11433000|8343000|4573200|
|50k|2200k|650k|1170k|1300|49235000|42365000|30915000|16946000|
|150k|6600k|1750k|3150k|3500|139105000|119695000|87345000|47878000|
Excludes recurring food, population pack costs, troop-specific rare material, healing overflow extra deaths, route and formation time. 25% death is chosen sensitivity, not current source ratio. 650k mixed training at least1300 orders (~5 per active day), ideal basic training424.3 hours before speed buffs, 1.17m civilian input far above neutral one-housing envelope. Even low scenario378k > peak continuous341962. Additional housing/satellite/actual lawful supply required, or much lower losses achieved with strong build. Use identity-conserving ledger: trained+transfers in+recovered−transfers out−permanent dead−wounds pending = actual ready (avoid counting wounded twice). At each attack record ready, each commander weighted cap, legal dispatch, actual killed/wounded, bed/time/cost to recover, minimum reserve; hold next sortie if no feasible recovery plan.

## 7. Exact boss and Buzhou progress resource gates
| Field | Boss rows (ID: enemy headcount, chapter) | Total source headcount |
|---|---|---:|
|1|1:300k/C4;2:480k/C5;3:600k/C5;4:600k/C5;5:630k/C5|2610000|
|2|6:550k/C5;7:450k/C5;8:600k/C6;9:800k/C6;10:830k/C6|3230000|
|3|11:450k/C6;12:550k/C6;13:600k/C6;14:800k/C7;15:830k/C7|3230000|
|4|16:450k/C7;17:550k/C7;18:600k/C7;19:800k/C7;20:830k/C8|3230000|
|5|21:450k/C8;22:550k/C8;23:600k/C8;24:800k/C8;25:830k/C8|3230000|
Total15530000 enemy headcount over25 first fights, not player's required army size or damage. Legacy unit IDs retained and actual adapter governs roster; no invented source identity joins. Per-field predecessor only, no fake cross-field gate, preserve actual chapter and daily repeat. E05 +8 stat growth on four exact-name field5 commanders, no nominal level shift. Boss gear81–90/91–100/101–108 prior10/15/20 distinct wins + prior own clear + actual participant level + existing gear roll. G01 2 Boss eligible loot settlements per day ≠ universally 2 attempts/day or guaranteed drops. Never assume high-tier loot to bootstrap same tier gate.
| Buzhou floor | Wave headcounts | Total |
|---|---|---:|
|1|32620|32620|
|2|61800|61800|
|3|83100|83100|
|4|675k,500k,500k,500k,500k,450k,325k|3450000|
|5|1400k,1240k,1450k,1200k,1160k,1340k,1290k,1170k,450k|10700000|
19 actual D06 waves, sum14327520. Combined enemy headcount 29857520; no direct conversion to own casualties. Gate4 first entry ready25k, gate5 ready100k, resume exception only after actual prior wave; same 6-squad limits, no free army or fake wave receipt. No requirement to clear all 19 in one sortie; actual state machine preserves progress. 
Revised route candidate by design, no change to runtime gates/rewards:
- D30: establish chapterIII/IV access, build primary core, warehouse bridge; 2k–8k ready target conditional, no mandatory Boss (300k first NPC not proven from natural account).
- D90: capital16, 4–5 legal squads (six requires20), tower and repeated mountain gear; attempt early Boss1 and Buzhou1 only if legal real strength/supply and recovery. Target 0–5 Boss distinct, Buzhou0–1; do not promise.
- D180: capital25 and 6 commanders, +10/6★ core role gear where owned, first rare troops only after exact gate; target 5–10 distinct Boss and Buzhou1–2 conditional. Prior R2 12–19/2–4 now stretch.
- D270: 10–19 distinct Boss, Buzhou2–4 as stretch, +15 for priority gear; inspect actual 830k fight losses, cap weighted, clinic/time, supply and replacement.
- D365: capital30, 6 viable builds; target 10–20 distinct Boss and Buzhou3–4 **conditional**, 25/25 and Buzhou5 as stretch only once preceding real clears and resource/clinic/army quotes support it. 100k ready target conditional; 300k+ or larger lawful expedition only as actually feasible, no arbitrary required army size. Tower250 target,512 stretch per R2 independent. Do not require all 36 gear max, all six heroes lv300, or all rare troop tiers. Preserve Bá chủ goal as optional genuine long-term composite, not guaranteed calendar endpoint. These are proposed narrower bands, not a demonstrated achievable schedule.

## 8. R3 decisions and acceptance
| ID | A | B recommended | C |
|---|---|---|---|
|PR-R01|retain expensive all storage30|lean 3 store20+3 granary20 with tech06 and exact quote precheck|change cap (prohibited)|
|PR-R02|assume 24h/day offline|budget actual 8h-per-gap credit and log overflow; separate salary/cultivation|remove offline cap (not authorized)|
|PR-R03|assume troops from capacity|population ledger + legitimate alternate supply; distinguish headcount/command|free population (not authorized)|
|PR-R04|force 6 max heroes|one focal ascension, actual 4724/books and other viable roles|modify XP or resets (not authorized)|
|PR-R05|count chest6281/XP shop from old design|only live typed quote/actual receipts; conditional G01/4713 budget|activate unsupported chest/sku (not authorized)|
|PR-R06|max all 36 gear before year1|prioritize +10/6★ and +15 for key pieces; use exact quote and actual source IDs|change forge costs/rates (not authorized)|
|PR-R07|assume all wounds restored|actual bed capacity, death/recovery/transport; loss sensitivity and liquidity reserve|alter healing/nerf NPC (not authorized)|
|PR-R08|promise 25 Boss/5 Buzhou by365|conditional 10–20 Boss/3–4 Buzhou bands, actual stretch based on recovery|force calendar gates or rewards (not authorized)|
No B automatically owner-approved by selection of research B. PR-R01–08 need review with PROG-D01–10; these candidates only narrow targets, no new runtime policy. Future requirements R3-01 actual quote route storage+plot+gate; R3-02 production credited hours and per-city balances; R3-03 actual civilian growth/consumption/pack/convoy and rank; R3-04 focal XP source/room/ascension/idle/actual highest; R3-05 4713/stone/Xu voucher ledger with live quotes and no 6281 credit; R3-06 exact equipped per-copy core gear and loss/repair; R3-07 real legal formation and per-encounter initial/dead/wounded/recovered/food; R3-08 actual 25 Boss/19 waves first receipts only, no fixture as earned; R3-09 preserve Save/replay/HOLD and all current policies; R3-10 assess each milestone by actual evidence without forced date. No further simulations or CI required in this research turn.
Remaining uncertainty: no actual 365-day route, no verified complete per-boss win/loss distribution or natural source probabilities, no actual satellite layout or full population alternative chosen, no specific six heroes/occupations and all items verified in one earned account, no actual tax/market/quest/rare loot income series. Stage-end envelope optimistic, treatment fraction assumed, economic quotes neutral, source historic and runtime discrepancy flagged. Cannot certify calendar feasibility. Reconcile before any later balance change. Source authority exact audited base: [engine](../src/engine.js), [D08 data](../src/d08-runtime-data.js), [D08 consumers](../src/d08-runtime.js), [capital industry](../src/d05-runtime.js), [governance](../src/d05-governance.js), [R2 rooms](../src/hero-progression-r2.js), [XP items](../src/gameplay-p15.js), [growth](../src/live-source-p1.js), [XP curve](../src/simulated-world.js), [D08 item rows](../src/d08-content-data.js), [D04 gear/Xu](../src/d04-runtime-data.js), [quote service](../src/d04-runtime.js), [G01](../src/g01-pve-reward.js), [G01 policy](../src/g01-pve-reward-data.js), [D06 treatment](../src/d06-treatment.js), [army logistics](../src/g03-armies.js), [convoy](../src/d06-logistics.js), [Boss source](../src/legacy-endgame-catalog.js), [waves](../src/d06-encounter-data.js), [pveLock](../src/pve-campaign.js), [E05 prepared diagnostics](E05_FINAL_PRODUCT_CLOSURE_20261210.md). Historical [D05 R6](D05_R6_ACCEPTANCE.json) and [hero R2 sensitivity](HERO_PROGRESSION_REFORGE_R2_SIMULATION.json) not current-earned evidence.
