# DACKY — PROG-R5 TOTAL ENDGAME CAMPAIGN DESIGN
Date 2026-12-12 ICT. **DESIGN AUDIT COMPLETE — 44 ENCOUNTER REQUIREMENT/BUILD/RESOURCE PLANS, NOT NATIVE CAMPAIGN PASS.** Exact base 677d5e41f0c8b1dbc459692b1034089b79893c30; branch review/dacky-premium-visual-rebuild. Inherit [PROG-R2](PROG_R2_TOTAL_PROGRESSION_DESIGN.md), [PROG-R3](PROG_R3_RESOURCE_CLOSURE.md), [PROG-R4](PROG_R4_MULTI_CITY_ECONOMY_DESIGN.md), [military package](FINAL_MILITARY_DESIGN_PACKAGE.md), [CURRENT_RELEASE](CURRENT_RELEASE.md), [DECISIONS](../DECISIONS.md). Owner scope research only. Runtime R10 bdd72935 / CI146 PASS unchanged; ONE GAME, Web Desktop/offline HTML, Save v4, production×5, training×10, march×20, opening construction3, strong-v2/restore-v1, hp-v1, .24 sequential, 151 VFX, R6, 8906 and 18 set HOLD plus 5056 Guard HOLD. No runtime, Save, assets, balance, LOCK, source IDs, prices, rewards, NPC, CI, main or force push changes. No Codex Cloud, broad QA, new paid work or render. No claimed exact original server formula. Design proposals only, not approved LOCK. JS projections generated directly from exact source tables; no combat execution or fabricated victory.
## 1. Critical evidence
- 25 Bosses are 5 independent predecessor chains (advanced:1→5,6→10,11→15,16→20,21→25), not one global ID gate. Nominal level formula 32+8*field+2*index; chapter ceil(level/10) capped8. Source roster one stack/Boss, exact gear IDs/forge and four spells. All use 8909,8906,5043,5101. 8909 (lvl1,MP200) first eligible later opposing artifact absorbed, consumes enemy MP, reduces enemy active living troops12%; recovery absorption capped missing both squads. 8906 held, never legal; 5043 (lvl70,MP150) direct loss16%, eligible only advanced:19,20,21,22,23,24,25 by nominal level; check exact current nominal values (19=70,20=72,21=72,22=74,23=76,24=78,25=80). 5101 (lvl90,MP400) 14% initial deployed restore +20% attack, unavailable to ALL 25 Bosses by nominal level, even exact named source base100 or fifth-field +8 stat growth. All four Mọi nghề, so no occupation block here, MP/status/cast order still matters. No assertion each listed cast fires. 
- Four exact name profiles Điền/Thái/Biện/Lý have source base100, so no negative source growth when nominal lower. Fifth field exact-name rows21,22,23,25 receive +8 stat-growth input only (nominal unchanged). Legacy Tiễn Đại Tiên does not exactly match Mobile Tiền Đại Tiên; advanced:4/9/14/19/24 fallback profile depends on n (recorded below), unresolved identity remains. Exact equipment adapter matches Mobile item source ID and vat-pham provenance, local forge scale +5% per rank, not original legacy stat formula. Gear columns below are raw listed loadout not proof every gear ID joins.
- Legacy NPC IDs prefixed legacy-npc-, PVE_TROOPS retains legacy fields (not mobileSourceId). exactCounter uses attacker and defender mobileSourceId; NPC rows in this projection don't provide that field, no automatic D02 625 matrix or specialty applied to NPC by numeric coincidence. Fallback counterPair requires actual compatible class/role fields; legacy rows lack them. Therefore use raw legacy stats and actual logged modifiers, not +126% or +216% against NPC by assumed identity. E.g. player Mobile1052 attack70 vs legacy1052 attack150, 1043 player attack45 vs legacy1043 attack36, 1041 player18 vs legacy16. This is material to campaign. Do not add joins or change damage under research scope. Roster raw HP/attack sums below exclude command, artifacts, skills, defense, morale, tactics; not combatPower or damage prediction.
- Buzhou floors1–3 LOCAL_R2 rosters, floors4–5 SOURCE partition, 7+9 late waves, total19. Each source wave roster preserves individual stack order and sourceRow when present. Runtime assigns synthetic commander keys d06-buzhou:floor:wave:index, fallback profile; original legacy names NOT automatically used. Main commander derives n=floor and node initial formation name, reserve fallback floor*10+i+1, no bossLoadout => no inherited Boss spell list or gear. Actual profile/command/fatigue still significant; don't invent named boss effects for these waves. Floors1/2/3 level80/90/100 commander70/85/100, floor4/5 fallback115/150; chapter8 for all. First gate4 25k ready; gate5 100k ready; valid mid-siege resume except first-entry ready check. Victory advances exactly one index, failed/retreated battle does not; only final wave awards final floor and G01 bonus; no partial enemy attrition bank or intermediate first-clear reward. Actual losses persist, no free restoration. Source 3D world faction/strongpoint, no new wall on Boss/Buzhou.
- Core uses max50 rounds, sequential speed of active stacks, tie seeded random, .24 HP damage, defender timeout, stop cast after elimination. Speed comparison from raw troop speed×eligible living commander specialty; all player squads are homogeneous; per-hero specialty only correct family+alive. A slower shield can be wiped before action; initiative of reserve not whole army. A 130-speed cavalry can move before90-speed archers, but population weight5 reduces usable count. Against130-speed cavalry, ordinary spear100 is slower; fast cavalry with real specialty may act first (130×1.05=136.5), not unconditional if exhausted/modified. Exact normal-strike damage, command growth and stance unchanged. Guard stance .84 attack/1.22 defense, assault1.18/.86; auto chooses guard below .65 own/enemy or counter<-.12, assault above1.4 or counter>.12, else balanced. Deplete mode used for sourceOwned; explicit manual is preferable to validate choices, no approved-design AI behavior assumed live.
- Native casualty split for attacking side from runtime-v7: victory .8 wounded (non-retreat non-eliminated), ordinary defeat .5, elimination subtract .2, retreat subtract .1; defender +.1, clamp .95; per-ID floor, breach subgroup −.1 (no wall here). Victorious attacker typical20% permanent dead, plus actual later wound expiry/other losses; replaces R4 sensitivity75/25 only for this normal outcome calculation, not an edit to R4 or LOCK. Commander recover current HP/MP per minute5% max ceiling, actual time and idle legality; no refill at sortie start. In-battle restore caps own initial deployment and missing own casualties; separate from post-battle wounded. 
- Historical E05 CI106 prepared fixture six wins: Boss20 losses418311/422383/451383, Boss25 445864/453349/477016 at seeds17/27/177. Six pre81 gear sets +20/full stars, legal dispatch, no earned progression. Cannot extrapolate win probability or exact force from these rows alone. Do not treat PROG-R4 565064 gross training as net ready or repeated restoration.
## 2. Source troop threat matrix
| Legacy ID | Name | HP | Attack | Defense | Speed | Population |
|---:|---|---:|---:|---:|---:|---:|
| 1030 | Tiên Tộc trường Thương Binh | 17 | 12 | 8 | 100 | 1 |
| 1031 | Tiên Tộc Đại Đao Binh | 27 | 14 | 20 | 70 | 2 |
| 1032 | Tiên Tộc Cung Tiễn Binh | 15 | 40 | 8 | 90 | 2 |
| 1033 | Tiên Tộc Chiến Xa Kỵ | 37 | 36 | 32 | 130 | 5 |
| 1040 | Thiên Đình Trường Thương Binh | 40 | 15 | 8 | 100 | 1 |
| 1041 | Thiên Đình Đại Đao Binh | 75 | 16 | 100 | 70 | 2 |
| 1042 | Thiên Đình Cung Tiễn Binh | 30 | 65 | 8 | 90 | 2 |
| 1043 | Thiên Đình Chiến Xa Kỵ | 90 | 36 | 100 | 130 | 5 |
| 1050 | Biến Dị Trường Thương Binh | 40 | 30 | 8 | 100 | 1 |
| 1052 | Biến Dị Cung Tiễn Binh | 30 | 150 | 10 | 90 | 2 |
| 1053 | Biến Dị Chiến Xa Kỵ | 90 | 72 | 50 | 130 | 5 |
| 1072 | Hiên Viên Cung Tiễn Binh | 30 | 80 | 10 | 90 | 2 |
| 1073 | Hiên Viên Chiến Xa Binh | 90 | 50 | 115 | 130 | 5 |
| 1102 | Ma Quân Cung Tiễn Binh | 60 | 150 | 15 | 90 | 2 |
| 1103 | Ma Quân Chiến Xa Kỵ | 180 | 90 | 110 | 130 | 5 |
Tactical codes used below (proposed tests, not guaranteed counter):
- CUNG: ranged high attack/low HP, attack first via fast cavalry when legal, or plentiful spear HP budget and artifact-first. Shield second or emergency with actual reduction evidence; do not assume Mobile trait applies to legacy target classification. Test opening 95903 to block subsequent 8909 then normal damage or 95905; if opponent first, first absorbed artifact should not be the only high-value restore. Use actual copy/MP and events, no rewind.
- KY: heavy HP/defense and speed130; prioritize high count spear, percentage loss rather than low conventional attack; fast specialized cavalry as opener only if actual initiative and cap, then spear attrition and shield reserve. 95903/95905, 95901 after actual loss; no claim source +27% against NPC. Bow glass cannon back-up only after opportunity, not always first.
- THUONG: faster-than-shield spear, numerous and low defense; bow damage and legal high-count spear, use actual speed, avoid cavalry all-in due weighted count. THUAN: high defense and durable, direct troop loss bypasses normal HP/defense in source ops, spear/bow only after evaluating incoming; never overcount normal protection as direct-loss shield. For Buzhou mixed waves tactic dominant by total headcount plus first stack separately; inspect each next active stack, not one single average enemy. 
## 3. Six obtainable commander build candidate
All six distinct actual hero IDs, role/specialty from D08, exact earned quote; cost 1840 vouchers before duplicate shards, actual highest/market1/altar1/manor1, one earned hero/day, shared 10 orders/day, roster cap. Existing starter if owned not bought again. Lý Tịnh base45 others1. No forced femaleization or cross-game roster. 
| Order candidate (reorder per encounter) | Hero | Occupation | Ordinary troop family / share | Source starting level | Recruit vouchers / highest gate | Four legal candidate source artifact IDs |
|---:|---|---|---|---:|---|---|
| 1 | ly-tinh — Lý Tịnh | Giáp sĩ | Trường kích (1000), 25% | 45 | 80 / 1 | 95901, 95903, 95905, 5060 |
| 2 | duong-tien — Dương Tiễn | Giáp sĩ | Trường kích (1000), 25% | 1 | 400 / 20 | 95901, 95903, 95905, 5057 |
| 3 | na-tra — Na Tra | Giáp sĩ | Kỵ binh (1003), 10% | 1 | 400 / 20 | 95901, 95903, 95905, 5057 |
| 4 | loi-chan-tu — Lôi Chấn Tử | Chân nhân | Đao thuẫn (1001), 20% | 1 | 160 / 1 | 95901, 95903, 95905, 5060 |
| 5 | khuong-tu-nha — Khương Tử Nha | Đạo sĩ | Cung tiễn (1002), 10% | 1 | 400 / 20 | 95901, 95903, 95905, 5054 |
| 6 | trieu-cong-minh — Triệu Công Minh | Đạo sĩ | Cung tiễn (1002), 10% | 1 | 400 / 20 | 95901, 95903, 95905, 5054 |
Each hero one troop type, six squads from capital20, cannot mix or transfer between squad identities during battle. Counter route variants use actual alternative faction spear/cav/archer/shield or later rare exact quotes and same specialty, not automatic possession. Replace Lý or Dương spear with shield/cav only within their families and recompute weighted capacity, population costs, upkeep, and specialty XP. CUNG fast opener Na Tra if actual first and sufficient stack; KY use spear density and % loss, first check Na Tra speed or accept enemy first; Lôi defensive reserve, Khương/Triệu bow finisher, not all simultaneous on field. Role identities are candidates; exact stats/gear copies require live quote.
Artifact portfolio: six distinct copies each of 95901/95903/95905 (18 Cam copies ×95), two each 5054/5057/5060 (6×22) = 1842 vouchers, not 24 free items. Exact offers highest50 for Cam, highest10 for green; green equip level50 still required; Cam equip level1. One ID offer/day and shared10/day, minimum6 eligible daily periods for six copies per Cam ID, bag/copy/slot and source consumer required, no duplicate of one copy across heroes. Source all Mọi nghề, 4 slots legal; no assumed exclusive effects from linked owner unless exact. Expanded 95901 Bà Trưng,95903 Hưng Đạo Vương,95905 Hồ Xuân Hương replace normal cast only exact owner/first variant; these six heroes do not receive those expanded variants. 
| ID | Normal effect | Base MP | T3 candidate branch |
|---|---|---:|---|
|95903|cancel subsequent artifact +16% enemy active loss|300|insight18.4%, 300 thẻ|
|95905|10% enemy active loss +7% initial own recover|200|insight11.5% attack or Hồi Quân8.05%, 270|
|95901|9% initial own recover +18% attack|200|Hồi Quân10.35% or Chấn Quân20.7%,270|
|5054|HP→MP max25% maxHP, retain HP>=1, cap missing MP|300|insight first valid cast273,300|
|5057|skip ordinary attack; lethal reflect only if actually eliminated by eligible hit|500|insight455,360|
|5060|block eligible normal attack and forfeit own normal attack; not direct loss|200|insight182,270|
Total 24 candidate copies one T3 branch each 6900 vouchers + purchase 1842 + recruit 1840 = 10582 before gear/other sinks. Tier I/II/III account days30/90/180 AND per-copy30/90/180 valid receipts. Same-copy per-battle receipt once, canceled no mastery; R2 historical day discrepancy remains open. Cannot assume 44 endgame wins provide 180 casts each; earned repeat mountain/other legal battles needed. Branch Guard missing mappings in approved military design NOT presumed live; use known magnitude/discount branches, no activation. Four copies per hero all distinct ownership; all six×four copies cannot be cast simultaneously because active commander and two slots/round, canceled spell pays MP, no rewind. Without discount, 500 MP permits 95903+95905 in one round; restore and control only if actually useful. If Đạo sĩ capstone ascended/deified/divine20 legitimately achieved, restore-v1 halves eligible artifact cost (ceil), e.g.150+100=250; not default. 8909 player, 5043, 5101, 9039, 8827 etc are optional only if earned through actual source links; no guaranteed direct earned quote in D08, don't assign free. 9039 cancels+25% but no live offer, not annual baseline. 7642 red proc10%+100%, 7648 blue10%+50%, cap2; exact sockets, no gem grant or expected auto win, no use same stone twice. 
Six core gear slots/hero prioritize +10/6★, +15 priority, +20/10★ only if actual source and budget. 12 specific Bá Vương/Hoan Hỉ pieces and 24 G01 candidate gear IDs in R3, current level must meet actual slot/occupation. High-level loot after prior wins, never assume future gear to win first gate. No unsupported 18 HOLD effects. Upgrade expected/max costs R3, one shared Xu/4713 ledger, no automatic top tier. 
Combat skills (current learned six can operate, no invented new active limitation): Lv20 Truy kích20% atk when enemy<75% initial; Tử chiến30% atk when own<35%; Mưu lược +8% attack, incoming ×.94; Né chiêu16% chance incoming×.35; Ban phúc1.7% initial restore; Trùng sinh10% initial once after elimination. Actual groups/caps and status in military package; advanced Truy kích at>=17 30% suppression (use when healing target actually present). Plan Lý/Lôi Mưu lược + Ban phúc, Dương/Na Tra Truy kích + Né chiêu, Khương/Triệu Mưu lược + Truy kích; choices conditional on skill investment; all other learned skills preserved. Two lv20 base skills cost 406200 per hero, 2437200 across six, plus any actual advanced 25500 each (one lv17 advanced Truy kích total177300). No grants from cultivation, no assumed special skill earned. Hero HP/MP and durability checks before dispatch; no reset save.
## 4. Exact weighted dispatch screening, not new unlocks
Portfolio P20/P50/P100/P300/P500 refers to 20k/50k/100k/300k/500k headcount test sizes. Allocation order §3 (spear25%,spear25%,cav10%,shield20%,bow10%,bow10%), weight1/1/5/2/2/2 gives total1.8N. Each hero quote must individually satisfy the required weighted points. Formula cap=min(300000,floor((1000+300L+30S)*(1+.02T)*(1+.10A+.05R)*(1+lead)*(1+capacityBonus))); solve S>=ceil((required/factor−1000−300L)/30) clipped>=0. The following inverse thresholds assume same current level/tech13/asc for all, R=0, no capacity buffs, lead when asc .05 Giáp/Chân and .10 Đạo, otherwise0. No assertion those stats have been earned. 
| Profile | Total heads | Test current Lv/tech13/asc | Weighted slots 1/2/3/4/5/6 | Minimum commandStrategy 1/2/3/4/5/6 |
|---|---:|---|---|---|
| P20 | 20,000 | 50/10/0 | 5,000 / 5,000 / 10,000 / 8,000 / 4,000 / 4,000 | 0 / 0 / 0 / 0 / 0 / 0 |
| P50 | 50,000 | 65/10/0 | 12,500 / 12,500 / 25,000 / 20,000 / 10,000 / 10,000 | 0 / 0 / 12 / 0 / 0 / 0 |
| P100 | 100,000 | 80/10/0 | 25,000 / 25,000 / 50,000 / 40,000 / 20,000 / 20,000 | 0 / 0 / 556 / 278 / 0 / 0 |
| P300 | 300,000 | 150/20/2 | 75,000 / 75,000 / 150,000 / 120,000 / 60,000 / 60,000 | 0 / 0 / 1,302 / 735 / 0 / 0 |
| P500 | 500,000 | 200/30/3 | 125,000 / 125,000 / 250,000 / 200,000 / 100,000 / 100,000 | 0 / 0 / 1,783 / 1,020 / 0 / 0 |
P500 max250k weighted cavalry,200k shield,125k each spear,100k each bow; all under theoretical per-hero300k cap, but actual strategy/level may block; no cap bypass. If hero fails, reduce its squad, change lawful role or grow hero/gear, not borrow cap from another squad. Actual six commander levels likely heterogeneous, use individual quote. P20–P500 are planned test sizes, not recommended guaranteed winning forces, not minimum entry requirements, not required date locks. Buzhou first gate ready count and actual dispatch weighted cap separate; account total ≠ origin reserve/assigned ≠ deployable. 
## 5. Exact 25 Boss campaign matrix
Field names: 1 Thiên Đình Đại Trận; 2 Bắc Phương Bảo Tháp; 3 Nam Phương Bảo Tháp; 4 Tây Phương Bảo Tháp; 5 Đông Phương Bảo Tháp. Raw HP/ATK in millions. ID-specific tactic/profile candidates and source loadouts; every predecessor exact. 8909/8906/5043/5101 as §1 on every row, no need repeat. 
| Node ID | NPC | Required predecessor | Lv/chapter | Legacy unit ×count | Raw HP/ATK (m) | Actual profile join | Listed gear ID+rank | Test plan |
|---|---|---|---|---|---|---|---|---|
| advanced:1 | Điền Tiểu Tiên | — | 40/C4 | 1103×300,000 | 54.000/27.000 | dien-tieu-tien (EXACT_NAME) | 7232+7, 7233+7, 7234+7, 7235+7 | KY/P100 |
| advanced:2 | Thái Tiểu Tiên | advanced:1 | 42/C5 | 1102×480,000 | 28.800/72.000 | thai-tieu-tien (EXACT_NAME) | 7232+10, 7233+10, 7234+10, 7235+10 | CUNG/P300 |
| advanced:3 | Biện Đại Tiên | advanced:2 | 44/C5 | 1102×600,000 | 36.000/90.000 | bien-dai-tien (EXACT_NAME) | 7236+10, 7237+10, 7238+10, 7239+10, 9101+0 | CUNG/P300 |
| advanced:4 | Tiễn Đại Tiên | advanced:3 | 46/C5 | 1102×600,000 | 36.000/90.000 | thai-hoan-cuc-dieu (FALLBACK) | 7236+10, 7237+10, 7238+10, 7239+10 | CUNG/P300 |
| advanced:5 | Lý Thượng Tiên | advanced:4 | 48/C5 | 1103×630,000 | 113.400/56.700 | ly-thuong-tien (EXACT_NAME) | 7236+10, 7237+10, 7238+10, 7239+10 | KY/P300 |
| advanced:6 | Thái Tiểu Tiên | — | 48/C5 | 1042×550,000 | 16.500/35.750 | thai-tieu-tien (EXACT_NAME) | 7236+10, 7237+10, 7238+10, 7239+10 | CUNG/P300 |
| advanced:7 | Điền Tiểu Tiên | advanced:6 | 50/C5 | 1043×450,000 | 40.500/16.200 | dien-tieu-tien (EXACT_NAME) | 7236+10, 7237+10, 7238+10, 7239+10 | KY/P300 |
| advanced:8 | Biện Đại Tiên | advanced:7 | 52/C6 | 1072×600,000 | 18.000/48.000 | bien-dai-tien (EXACT_NAME) | 7244+10, 7245+10, 7246+10, 7247+10 | CUNG/P300 |
| advanced:9 | Tiễn Đại Tiên | advanced:8 | 54/C6 | 1072×800,000 | 24.000/64.000 | truong-linh-nguyet (FALLBACK) | 7248+10, 7249+10, 7250+10, 7251+10 | CUNG/P500 |
| advanced:10 | Lý Thượng Tiên | advanced:9 | 56/C6 | 1073×830,000 | 74.700/41.500 | ly-thuong-tien (EXACT_NAME) | 7240+10, 7241+10, 7242+10, 7243+10 | KY/P500 |
| advanced:11 | Điền Tiểu Tiên | — | 56/C6 | 1043×450,000 | 40.500/16.200 | dien-tieu-tien (EXACT_NAME) | 7236+10, 7237+10, 7238+10, 7239+10 | KY/P300 |
| advanced:12 | Thái Tiểu Tiên | advanced:11 | 58/C6 | 1042×550,000 | 16.500/35.750 | thai-tieu-tien (EXACT_NAME) | 7236+10, 7237+10, 7238+10, 7239+10 | CUNG/P300 |
| advanced:13 | Biện Đại Tiên | advanced:12 | 60/C6 | 1072×600,000 | 18.000/48.000 | bien-dai-tien (EXACT_NAME) | 7244+10, 7245+10, 7246+10, 7247+10 | CUNG/P300 |
| advanced:14 | Tiễn Đại Tiên | advanced:13 | 62/C7 | 1072×800,000 | 24.000/64.000 | ly-tinh (FALLBACK) | 7248+10, 7249+10, 7250+10, 7251+10 | CUNG/P500 |
| advanced:15 | Lý Thượng Tiên | advanced:14 | 64/C7 | 1073×830,000 | 74.700/41.500 | ly-thuong-tien (EXACT_NAME) | 7240+10, 7241+10, 7242+10, 7243+10 | KY/P500 |
| advanced:16 | Điền Tiểu Tiên | — | 64/C7 | 1043×450,000 | 40.500/16.200 | dien-tieu-tien (EXACT_NAME) | 7236+10, 7237+10, 7238+10, 7239+10 | KY/P300 |
| advanced:17 | Thái Tiểu Tiên | advanced:16 | 66/C7 | 1042×550,000 | 16.500/35.750 | thai-tieu-tien (EXACT_NAME) | 7236+10, 7237+10, 7238+10, 7239+10 | CUNG/P300 |
| advanced:18 | Biện Đại Tiên | advanced:17 | 68/C7 | 1072×600,000 | 18.000/48.000 | bien-dai-tien (EXACT_NAME) | 7244+10, 7245+10, 7246+10, 7247+10 | CUNG/P300 |
| advanced:19 | Tiễn Đại Tiên | advanced:18 | 70/C7 | 1072×800,000 | 24.000/64.000 | van-sinh (FALLBACK) | 7248+10, 7249+10, 7250+10, 7251+10 | CUNG/P500 |
| advanced:20 | Lý Thượng Tiên | advanced:19 | 72/C8 | 1073×830,000 | 74.700/41.500 | ly-thuong-tien (EXACT_NAME) | 7240+10, 7241+10, 7242+10, 7243+10 | KY/P500 |
| advanced:21 | Điền Tiểu Tiên | — | 72/C8 | 1043×450,000 | 40.500/16.200 | dien-tieu-tien (EXACT_NAME+8 growth) | 7236+10, 7237+10, 7238+10, 7239+10 | KY/P500 |
| advanced:22 | Thái Tiểu Tiên | advanced:21 | 74/C8 | 1042×550,000 | 16.500/35.750 | thai-tieu-tien (EXACT_NAME+8 growth) | 7236+10, 7237+10, 7238+10, 7239+10 | CUNG/P500 |
| advanced:23 | Biện Đại Tiên | advanced:22 | 76/C8 | 1072×600,000 | 18.000/48.000 | bien-dai-tien (EXACT_NAME+8 growth) | 7244+10, 7245+10, 7246+10, 7247+10 | CUNG/P500 |
| advanced:24 | Tiễn Đại Tiên | advanced:23 | 78/C8 | 1072×800,000 | 24.000/64.000 | thuc-te (FALLBACK) | 7248+10, 7249+10, 7250+10, 7251+10 | CUNG/P500 |
| advanced:25 | Lý Thượng Tiên | advanced:24 | 80/C8 | 1073×830,000 | 74.700/41.500 | ly-thuong-tien (EXACT_NAME+8 growth) | 7240+10, 7241+10, 7242+10, 7243+10 | KY/P500 |
Total source heads 15,530,000, raw base HP 963.000m, raw attack 1157.500m. No raw stats multiplier used to infer victory. Route use early IDs1,6,7,11,12,16,17 when chapter/predecessor and legal capacity permit; within each field strictly predecessor, avoid falsely using 6→7 before6 or 11→12 before11. Clear easier actual encounters from available chains first, track distinct count10/15/20 for high gear repeat bands; prior own clear and hero actual level/occupation also needed. Distinct first clear and repeat loot separate, 2 Boss eligible loot/day not universal attempt cap. 
## 6. Exact 19 Buzhou waves
| Node/wave | Nominal/commander/chapter | Source | Ordered stacks ID:count (sourceRow when available) | Heads | Raw HP/ATK (m) | First stack | Test plan |
|---|---|---|---|---:|---|---|---|
| buzhou:1 #1 | 80/70/C8 | LOCAL_R2 | 1031:7,700 / 1032:8,400 / 1033:2,940 / 1030:11,200 / 1033:2,380 | 32,620 | 0.721/0.770 | 1031×7,700 | THUONG/P20 |
| buzhou:2 #1 | 90/85/C8 | LOCAL_R2 | 1032:11,000 / 1033:4,800 / 1030:21,000 / 1031:8,000 / 1030:17,000 | 61,800 | 1.205/1.181 | 1032×11,000 | THUONG/P50 |
| buzhou:3 #1 | 100/100/C8 | LOCAL_R2 | 1033:6,600 / 1030:36,000 / 1031:15,750 / 1032:12,000 / 1031:12,750 | 83,100 | 1.806/1.549 | 1033×6,600 | THUONG/P100 |
| buzhou:4 #1 | 115/115/C8 | SOURCE | 1040:150,000(#1) / 1042:75,000(#2) / 1041:100,000(#3) / 1040:150,000(#4) / 1043:50,000(#5) / 1040:150,000(#6) | 675,000 | 32.250/15.025 | 1040×150,000 | THUONG/P300 |
| buzhou:4 #2 | 115/115/C8 | SOURCE | 1042:75,000(#7) / 1042:75,000(#8) / 1042:75,000(#9) / 1043:50,000(#10) / 1040:150,000(#11) / 1042:75,000(#12) | 500,000 | 19.500/23.550 | 1042×75,000 | CUNG/P300 |
| buzhou:4 #3 | 115/115/C8 | SOURCE | 1042:75,000(#13) / 1042:75,000(#14) / 1043:50,000(#15) / 1040:150,000(#16) / 1042:75,000(#17) / 1042:75,000(#18) | 500,000 | 19.500/23.550 | 1042×75,000 | CUNG/P300 |
| buzhou:4 #4 | 115/115/C8 | SOURCE | 1042:75,000(#19) / 1043:50,000(#20) / 1040:150,000(#21) / 1042:75,000(#22) / 1042:75,000(#23) / 1042:75,000(#24) | 500,000 | 19.500/23.550 | 1042×75,000 | CUNG/P300 |
| buzhou:4 #5 | 115/115/C8 | SOURCE | 1043:50,000(#25) / 1042:75,000(#76) / 1040:150,000(#77) / 1042:75,000(#78) / 1042:75,000(#79) / 1042:75,000(#80) | 500,000 | 19.500/23.550 | 1043×50,000 | CUNG/P300 |
| buzhou:4 #6 | 115/115/C8 | SOURCE | 1043:50,000(#81) / 1043:50,000(#82) / 1042:75,000(#83) / 1042:75,000(#84) / 1043:50,000(#85) / 1040:150,000(#86) | 450,000 | 24.000/17.400 | 1043×50,000 | THUONG/P300 |
| buzhou:4 #7 | 115/115/C8 | SOURCE | 1042:75,000(#87) / 1042:75,000(#88) / 1042:75,000(#89) / 1043:100,000(#90) | 325,000 | 15.750/18.225 | 1042×75,000 | CUNG/P300 |
| buzhou:5 #1 | 150/150/C8 | SOURCE | 1050:250,000(#26) / 1052:250,000(#27) / 1052:250,000(#28) / 1052:250,000(#29) / 1053:150,000(#30) / 1050:250,000(#31) | 1,400,000 | 56.000/138.300 | 1050×250,000 | CUNG/P500 |
| buzhou:5 #2 | 150/150/C8 | SOURCE | 1052:150,000(#32) / 1052:150,000(#33) / 1050:300,000(#34) / 1053:180,000(#35) / 1050:300,000(#36) / 1052:160,000(#37) | 1,240,000 | 54.000/99.960 | 1052×150,000 | THUONG/P500 |
| buzhou:5 #3 | 150/150/C8 | SOURCE | 1052:200,000(#38) / 1052:250,000(#39) / 1052:250,000(#40) / 1050:250,000(#41) / 1052:250,000(#42) / 1052:250,000(#43) | 1,450,000 | 46.000/187.500 | 1052×200,000 | CUNG/P500 |
| buzhou:5 #4 | 150/150/C8 | SOURCE | 1053:150,000(#44) / 1053:150,000(#45) / 1050:250,000(#46) / 1052:250,000(#47) / 1052:250,000(#48) / 1053:150,000(#49) | 1,200,000 | 65.500/114.900 | 1053×150,000 | CUNG/P500 |
| buzhou:5 #5 | 150/150/C8 | SOURCE | 1053:150,000(#50) / 1052:250,000(#51) / 1052:200,000(#52) / 1052:160,000(#53) / 1052:250,000(#54) / 1053:150,000(#55) | 1,160,000 | 52.800/150.600 | 1053×150,000 | CUNG/P500 |
| buzhou:5 #6 | 150/150/C8 | SOURCE | 1052:250,000(#56) / 1052:250,000(#57) / 1052:250,000(#58) / 1053:160,000(#59) / 1052:250,000(#60) / 1052:180,000(#61) | 1,340,000 | 49.800/188.520 | 1052×250,000 | CUNG/P500 |
| buzhou:5 #7 | 150/150/C8 | SOURCE | 1052:180,000(#62) / 1052:250,000(#63) / 1052:180,000(#64) / 1050:250,000(#65) / 1052:180,000(#66) / 1052:250,000(#67) | 1,290,000 | 41.200/163.500 | 1052×180,000 | CUNG/P500 |
| buzhou:5 #8 | 150/150/C8 | SOURCE | 1050:250,000(#68) / 1050:250,000(#69) / 1053:150,000(#70) / 1053:160,000(#71) / 1052:200,000(#72) / 1052:160,000(#73) | 1,170,000 | 58.700/91.320 | 1050×250,000 | THUONG/P500 |
| buzhou:5 #9 | 150/150/C8 | SOURCE | 1053:200,000(#74) / 1053:250,000(#75) | 450,000 | 40.500/32.400 | 1053×200,000 | KY/P500 |
Total 14,327,520 heads. Fallback first and reserves by floor (actual synthetic names; same rule for each wave of that floor, truncate reserve list to number of rows−1):
- Floor1: main le-son-lao-mau; reserves tieu-ngan, ton-diem-hong, ac-lai, ly-tinh, vien-hong.
- Floor2: main xa-ty-thi; reserves ho-thang, trieu-thien-quan, moc-thien-la, thuc-te, thuong-le.
- Floor3: main dai-minh-ngoc-hoan; reserves pham-huong, tuong-hung, vuong-giao, hac-moc-lan, trieu-dien.
- Floor4: main thai-hoan-cuc-dieu; reserves trieu-cong-minh, xich-tinh-tu, tat-dung, pham-am, thoi-anh.
- Floor5: main phu-lau-na; reserves thai-van-dong-tu, ti-ba-tinh, tuong-quan-nha-chu, thien-hao, xich-minh-hoa-duong.
Exact wave-specific opening: first stack may differ from dominant headcount, e.g.4#1 spear450k aggregate but ordered 150k spear then75k bow etc; 4#2–5 repeated 500k with differing sequence; 4#6 more cavalry; 4#7 4 stacks, final100k cavalry. 5#3 and5#6 archer-dominant extreme attack, fast opener can be valuable but actual command caps and losses; 5#4 cavalry opening despite bow total; 5#9 two cavalry stacks200k/250k, no bow plan auto substitution. Same profile P500 not a promise it can beat 1.45m or 1.4m split across squads. Legacy archer1052 ATK150 vs player ordinary bow35, raw HP30; six sequential enemy squads and artifact/normal strike timing matter. Don't use unlocked Âm Dương Cung/Kỵ after Buzhou5 to defeat the very same prerequisite. Buzhou4 unlock 1050/1051 only after actual clear; 1052/1053 after5. 1040/1/2/3 city/barracks22/23/24/25 and exact field1 Boss1/2/3/4 win, shared 4713 2/20 vs Âm Dương4/20. Conditional Cấm Vệ Quân1063 city20/barracks20/Tây Kì ownership, population5; no 4713, no guaranteed capture. For 10k rare Thiên Đình need1000 4713, 10k Âm Dương2000; shared gear and shop hasDemand still limits. 
## 7. Per-encounter campaign budget — outcome conditional, NOT measured
Reference allocation §4. Stress losses fixed 30% of deployed player headcount, normal attacker win, 80% wounded/20% dead, assume all wounded actually admitted/recovered (verify not guaranteed). Mixed standard cost43/37/27/14.8 food/wood/iron/gold per head; training population1.8/head, treatment .3 of unit cost. Weighted wounds=1.8W, replacement civilians=1.8D. Actual per-ID floor and rounding/casualty skew not represented, budget approximate totals and actual receipt prevails. Costs below replacement+healing only, not initial force, salary, march, upkeep, gear, loss after expiry or failed/repeat fights. All rows in unit amounts.
| Encounter | Planned heads | Losses | Wounded | Dead | Weighted beds | Civilians | Food/wood/iron/gold |
|---|---:|---:|---:|---:|---:|---:|---|
| 1 | 100,000 | 30,000 | 24,000 | 6,000 | 43,200 | 10,800 | 567,600/488,400/356,400/195,360 |
| 2 | 300,000 | 90,000 | 72,000 | 18,000 | 129,600 | 32,400 | 1,702,800/1,465,200/1,069,200/586,080 |
| 3 | 300,000 | 90,000 | 72,000 | 18,000 | 129,600 | 32,400 | 1,702,800/1,465,200/1,069,200/586,080 |
| 4 | 300,000 | 90,000 | 72,000 | 18,000 | 129,600 | 32,400 | 1,702,800/1,465,200/1,069,200/586,080 |
| 5 | 300,000 | 90,000 | 72,000 | 18,000 | 129,600 | 32,400 | 1,702,800/1,465,200/1,069,200/586,080 |
| 6 | 300,000 | 90,000 | 72,000 | 18,000 | 129,600 | 32,400 | 1,702,800/1,465,200/1,069,200/586,080 |
| 7 | 300,000 | 90,000 | 72,000 | 18,000 | 129,600 | 32,400 | 1,702,800/1,465,200/1,069,200/586,080 |
| 8 | 300,000 | 90,000 | 72,000 | 18,000 | 129,600 | 32,400 | 1,702,800/1,465,200/1,069,200/586,080 |
| 9 | 500,000 | 150,000 | 120,000 | 30,000 | 216,000 | 54,000 | 2,838,000/2,442,000/1,782,000/976,800 |
| 10 | 500,000 | 150,000 | 120,000 | 30,000 | 216,000 | 54,000 | 2,838,000/2,442,000/1,782,000/976,800 |
| 11 | 300,000 | 90,000 | 72,000 | 18,000 | 129,600 | 32,400 | 1,702,800/1,465,200/1,069,200/586,080 |
| 12 | 300,000 | 90,000 | 72,000 | 18,000 | 129,600 | 32,400 | 1,702,800/1,465,200/1,069,200/586,080 |
| 13 | 300,000 | 90,000 | 72,000 | 18,000 | 129,600 | 32,400 | 1,702,800/1,465,200/1,069,200/586,080 |
| 14 | 500,000 | 150,000 | 120,000 | 30,000 | 216,000 | 54,000 | 2,838,000/2,442,000/1,782,000/976,800 |
| 15 | 500,000 | 150,000 | 120,000 | 30,000 | 216,000 | 54,000 | 2,838,000/2,442,000/1,782,000/976,800 |
| 16 | 300,000 | 90,000 | 72,000 | 18,000 | 129,600 | 32,400 | 1,702,800/1,465,200/1,069,200/586,080 |
| 17 | 300,000 | 90,000 | 72,000 | 18,000 | 129,600 | 32,400 | 1,702,800/1,465,200/1,069,200/586,080 |
| 18 | 300,000 | 90,000 | 72,000 | 18,000 | 129,600 | 32,400 | 1,702,800/1,465,200/1,069,200/586,080 |
| 19 | 500,000 | 150,000 | 120,000 | 30,000 | 216,000 | 54,000 | 2,838,000/2,442,000/1,782,000/976,800 |
| 20 | 500,000 | 150,000 | 120,000 | 30,000 | 216,000 | 54,000 | 2,838,000/2,442,000/1,782,000/976,800 |
| 21 | 500,000 | 150,000 | 120,000 | 30,000 | 216,000 | 54,000 | 2,838,000/2,442,000/1,782,000/976,800 |
| 22 | 500,000 | 150,000 | 120,000 | 30,000 | 216,000 | 54,000 | 2,838,000/2,442,000/1,782,000/976,800 |
| 23 | 500,000 | 150,000 | 120,000 | 30,000 | 216,000 | 54,000 | 2,838,000/2,442,000/1,782,000/976,800 |
| 24 | 500,000 | 150,000 | 120,000 | 30,000 | 216,000 | 54,000 | 2,838,000/2,442,000/1,782,000/976,800 |
| 25 | 500,000 | 150,000 | 120,000 | 30,000 | 216,000 | 54,000 | 2,838,000/2,442,000/1,782,000/976,800 |
| buzhou:1#1 | 20,000 | 6,000 | 4,800 | 1,200 | 8,640 | 2,160 | 113,520/97,680/71,280/39,072 |
| buzhou:2#1 | 50,000 | 15,000 | 12,000 | 3,000 | 21,600 | 5,400 | 283,800/244,200/178,200/97,680 |
| buzhou:3#1 | 100,000 | 30,000 | 24,000 | 6,000 | 43,200 | 10,800 | 567,600/488,400/356,400/195,360 |
| buzhou:4#1 | 300,000 | 90,000 | 72,000 | 18,000 | 129,600 | 32,400 | 1,702,800/1,465,200/1,069,200/586,080 |
| buzhou:4#2 | 300,000 | 90,000 | 72,000 | 18,000 | 129,600 | 32,400 | 1,702,800/1,465,200/1,069,200/586,080 |
| buzhou:4#3 | 300,000 | 90,000 | 72,000 | 18,000 | 129,600 | 32,400 | 1,702,800/1,465,200/1,069,200/586,080 |
| buzhou:4#4 | 300,000 | 90,000 | 72,000 | 18,000 | 129,600 | 32,400 | 1,702,800/1,465,200/1,069,200/586,080 |
| buzhou:4#5 | 300,000 | 90,000 | 72,000 | 18,000 | 129,600 | 32,400 | 1,702,800/1,465,200/1,069,200/586,080 |
| buzhou:4#6 | 300,000 | 90,000 | 72,000 | 18,000 | 129,600 | 32,400 | 1,702,800/1,465,200/1,069,200/586,080 |
| buzhou:4#7 | 300,000 | 90,000 | 72,000 | 18,000 | 129,600 | 32,400 | 1,702,800/1,465,200/1,069,200/586,080 |
| buzhou:5#1 | 500,000 | 150,000 | 120,000 | 30,000 | 216,000 | 54,000 | 2,838,000/2,442,000/1,782,000/976,800 |
| buzhou:5#2 | 500,000 | 150,000 | 120,000 | 30,000 | 216,000 | 54,000 | 2,838,000/2,442,000/1,782,000/976,800 |
| buzhou:5#3 | 500,000 | 150,000 | 120,000 | 30,000 | 216,000 | 54,000 | 2,838,000/2,442,000/1,782,000/976,800 |
| buzhou:5#4 | 500,000 | 150,000 | 120,000 | 30,000 | 216,000 | 54,000 | 2,838,000/2,442,000/1,782,000/976,800 |
| buzhou:5#5 | 500,000 | 150,000 | 120,000 | 30,000 | 216,000 | 54,000 | 2,838,000/2,442,000/1,782,000/976,800 |
| buzhou:5#6 | 500,000 | 150,000 | 120,000 | 30,000 | 216,000 | 54,000 | 2,838,000/2,442,000/1,782,000/976,800 |
| buzhou:5#7 | 500,000 | 150,000 | 120,000 | 30,000 | 216,000 | 54,000 | 2,838,000/2,442,000/1,782,000/976,800 |
| buzhou:5#8 | 500,000 | 150,000 | 120,000 | 30,000 | 216,000 | 54,000 | 2,838,000/2,442,000/1,782,000/976,800 |
| buzhou:5#9 | 500,000 | 150,000 | 120,000 | 30,000 | 216,000 | 54,000 | 2,838,000/2,442,000/1,782,000/976,800 |
Group totals, same 30% sensitivity:
| Campaign | Losses | Wounded | Dead | Replacement civilians | Costs food/wood/iron/gold (m) |
|---|---:|---:|---:|---:|---|
| Thiên Đình Đại Trận | 390,000 | 312,000 | 78,000 | 140,400 | 7.379/6.349/4.633/2.540 |
| Bắc Phương Bảo Tháp | 570,000 | 456,000 | 114,000 | 205,200 | 10.784/9.280/6.772/3.712 |
| Nam Phương Bảo Tháp | 570,000 | 456,000 | 114,000 | 205,200 | 10.784/9.280/6.772/3.712 |
| Tây Phương Bảo Tháp | 570,000 | 456,000 | 114,000 | 205,200 | 10.784/9.280/6.772/3.712 |
| Đông Phương Bảo Tháp | 750,000 | 600,000 | 150,000 | 270,000 | 14.190/12.210/8.910/4.884 |
| Buzhou 1 | 6,000 | 4,800 | 1,200 | 2,160 | 0.114/0.098/0.071/0.039 |
| Buzhou 2 | 15,000 | 12,000 | 3,000 | 5,400 | 0.284/0.244/0.178/0.098 |
| Buzhou 3 | 30,000 | 24,000 | 6,000 | 10,800 | 0.568/0.488/0.356/0.195 |
| Buzhou 4 | 630,000 | 504,000 | 126,000 | 226,800 | 11.920/10.256/7.484/4.103 |
| Buzhou 5 | 1,350,000 | 1,080,000 | 270,000 | 486,000 | 25.542/21.978/16.038/8.791 |
Across all44 successful fights, varying *per-deployment* loss rate. Start/retain 500k force for full late route in gross training need; ignore starter18 and other expenses; count replacement dead only once. This is stress sensitivity, not claim each encounter uses chosen force successfully, loss distribution, probability or actual elapsed.
| Loss sensitivity | Total losses | Wounded | Dead | Replacement civilians | Recovery+replacement cost food/wood/iron/gold (m) | Gross training incl500k |
|---:|---:|---:|---:|---:|---|---:|
| 10% | 1,627,000 | 1,301,600 | 325,400 | 585,720 | 30.783/26.488/19.329/10.595 | 825,400 |
| 30% | 4,881,000 | 3,904,800 | 976,200 | 1,757,160 | 92.349/79.463/57.986/31.785 | 1,476,200 |
| 60% | 9,762,000 | 7,809,600 | 1,952,400 | 3,514,320 | 184.697/158.925/115.973/63.570 | 2,452,400 |
| 90% | 14,643,000 | 11,714,400 | 2,928,600 | 5,271,480 | 277.046/238.388/173.959/95.355 | 3,428,600 |
Even optimistic R4 565064 gross trained before combat cannot sustain 500k final ready if deaths>65064, not counting garrison/transport. Regular R4 240971 trained cannot start P300/500. A smaller actual legal build may outperform due gear and direct loss, but cannot declare it without native evidence. Do not adjust NPC, rates or economy to fit calendar. 
### Recovery allocation and liquidity contract
Use 5-city PROG-R4 network, capital clinic20=200k weighted, 4 satellite clinic15=150k each, total800k; not instantly shared or automatically full. Example P500 loss30%=150k, wounds120k/dead30k, weighted216k, replacement54k civilian, treatment+replacement food2.838m wood2.442m iron1.782m gold.9768m. Cannot fit all 216k beds in single capital20; split only actual eligible waiting cohorts via convoy, no move of admitted cohorts without lawful cancel/refund/expiry. Actual treatment charges per admitted cohort and duration .3*baseSeconds*count/productivity (no ×10). Capital has ~2.468m food/1.703m each other stock cap; satellite baseline ~525564 food/374673 other at tech06=30. Need funding split and staged treatment before expiration; optional storage upgrades from R4 only when real need. Resource convoy at tech07/16=20, three slots, 1000 spear escort168k cargo/order, actual route and capacity. Troop/wound transfer distinct physical ledger, no civilian transfer. 
Historical Boss25 loss477016 example normal won, illustrative uniform mix: ~381612 wounds (per-ID exact may differ),95404 dead,686902 weighted beds,171727 civilians; full network fits on paper but actual arrival/admission/liquidity may fail. Costs at 80/20 approximate 9.025m food,7.766m wood,5.668m iron,3.106m gold including new replacements and treatment; calculate by actual type, no guarantee. Defeat can yield only50% wounded, eliminated30%, retreat40% without elimination, more deaths than budget. Keep at least 24h source troop food + real route costs + funded next recovery and actual replenishment buffer; suggested planning, not hard game gate. If predicted loss >available recovery, don't automatically attack; display missing cap, MP, gear, reserve, food, beds, transport. Actual pre-attack retreat and retry existing behavior, no fake receipt; user can choose legal risk. 
## 8. Earned campaign route and acceptance
- Stage1 D30–90: early lawful mountain/tower/land receipts, exact recruits (highest20/50 gates), Lý Tịnh base45, fill legal four roles then six at city20, buy 95901/95903/95905 copies when highest50. Buzhou1 is chapter8 even though first wave only32620; cannot promise early access from day count. Do not attempt P100 until all legal origin/command/resource gates. 
- Stage2 D90–180: chapter progress, capital and satellite actual economy, core +5/+10 gear, role skill20 as feasible, 5–10 distinct Boss candidate only if validated; field1 boss receipts open rare choices at actual city/barracks gates. Buzhou1–2 only when chapter8 and prior receipts. No high-tier gear before gate.
- Stage3 D180–270: chapter8, six squads, early chain diversification; pursue10/15 distinct win unlock bands, high gear eligible repeat only with actual participating level, recover, develop actual 95903/95905/95901 receipts and prioritized +15. Buzhou3 and4 only with real prior receipt and recovery; 4.1–4.7 independent sequential waves. 
- Stage4 D270–365: R4 five-city network conditional, capital30, logistics20 and actual local clinics; route goal10–20 bosses/Buzhou3–4 remains conditional. P300/500 tests only if actual readiness, slots, strategy, roster, money and next-recovery support. Buzhou5 nine waves and25 Boss stretch beyond year1 if needed; final +8 growth exact. Not a forced 365d gate. Never consume book from future floor to meet prerequisite for it. 
- For each of 44 IDs use existing current runtime, only future owner-authorized minimal earned play checks: record target id/wave, source ordered squads, predecessor/chapter, origin, hero IDs/copies, nominal+actual command, weighted slot cap, actual stats/gear/specialty/skill, HP/MP and morale, initial troops by ID and route/rations, action mode/seed, initiative/cast/rejection/absorption/normal hit/recovery, winner/round count, remaining/wounded/dead, bed/expiry/cost/replacement/return, G01 exact receipt and next gate. No fabricated native result from a sensitivity model. Before balance changes compare same lawful snapshot seeds17/27/177 as diagnostics, not actual player win probability; if 50-round timeout separate from defeat or victory, no reseeding/replay rewards. Acceptance: no altered source roster, all 44 IDs accounted once, exact valid battle/settlement ID, ownership and Save replay intact, actual effective stats, no double reward, no premature wave/floor clear. 
| Decision | A | B recommended | C |
|---|---|---|---|
|EG-D01|one fixed global Boss order|5 legal chains + distinct win milestones|new gate (not authorized)|
|EG-D02|same ID means same counter|legacy stat/namespace boundary, actual observed modifiers|invent semantic join (not authorized)|
|EG-D03|always use one force|six exact recruit candidates and lawful role-specific P20–P500 screening|raise cap (not authorized)|
|EG-D04|assume all listed boss spells fire|level/MP/HOLD/sequence aware, 8906 excluded|activate held effect (prohibited)|
|EG-D05|buy unavailable drops|legal 24-copy portfolio, conditional other sources|new shop/loot (not authorized)|
|EG-D06|max all skills/gears|two role skills, priority upgrade and actual resource cap|change price (not authorized)|
|EG-D07|one click clears Buzhou|exact 19 waves and settlement, real regroup|grant wave wins (prohibited)|
|EG-D08|same recovery every fight|native casualty ratio and per-ID liquidity/sensitivity, network treatment|free revival (prohibited)|
|EG-D09|mandatory 500k by day365|conditional earned route, 25/5 stretch, no date gates|nerf NPC (prohibited)|
|EG-D10|declare win rates from arithmetic|future targeted earned evidence with real snapshot and receipts; no runtime now|change combat (prohibited)|
All B are candidates, not approved solely by choosing research. Remaining limits: No native simulation or actual 44 battle victories, exact per-boss actual commander gear join coverage and full effective stat/skill outcomes remain open; artifact copy purchases, specialization progression, specific final gear acquisition, supply routes, real losses and capture schedule not demonstrated. No 365d earned PASS. P20–P500, slot roles, profile levels/tech/asc, reserves and loss percentages chosen as design probes, not current gates. Legacy fallback identities and possible unverified joins disclosed. Budget excludes first army acquisition except aggregate gross target, upkeep/salary, transport loss, wound overflow and failed fights. Source references: [pve-campaign](../src/pve-campaign.js), [legacy endgame](../src/legacy-endgame-catalog.js), [legacy troops](../src/legacy-pve-troops.js), [D06 waves](../src/d06-encounter-data.js), [legacy Buzhou](../src/legacy-buzhou-catalog.js), [product adapter](../src/combat/product-v13.js), [native battle](../src/combat/army-battle.js), [runtime settlement](../src/combat/runtime-v7.js), [counter](../src/combat/tactics-v6.js), [D02](../src/combat/specialty-d02.js), [source rules](../src/combat/source-rules.js), [artifact round](../src/combat/army-artifacts.js), [expanded](../src/combat/artifact-expanded.js), [evolution](../src/combat/artifact-evolution-data.js), [source-v4](../src/source-v4.js), [D08 heroes/offers](../src/d08-content-data.js), [D08 units/levels](../src/d08-runtime-data.js), [G01](../src/g01-pve-reward.js), [engine](../src/engine.js), [E05](E05_FINAL_PRODUCT_CLOSURE_20261210.md).
