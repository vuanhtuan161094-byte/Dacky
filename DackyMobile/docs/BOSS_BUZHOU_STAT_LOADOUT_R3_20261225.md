# TOTAL ENCOUNTER STAT & LOADOUT DESIGN R3
2026-12-25. Base a833d67948924d08b78f5dd2d264ccd3a5e998ed, Creative R2. Candidate documentation only, not owner-locked balance or runtime. No gameplay, Engine, Save v4, master, UI, CI/Harness or main change.

## 1. Design decisions and completeness
25 Boss, 19 waves, 173 squad records; all counts concrete, one commander one troop; existing NPC source ID and population. Candidate budget cap 300,000 weighted per squad, borrowed as design reference from player D02 (not an existing NPC cap). Primary weighted share 1.35 relative to other squads, round down to multiples of 1,000 then distribute remainder, cap; quantity=floor(weighted allocation/population). All numbers are authored candidates, not measured difficulty or source stats. Support and boss levels share node level, raised to max of verified source base levels to avoid the old source-base floor swallowing progression. Rank across independent regional chains not assumed globally monotonic. No direct manipulation of attributes, no new spell or multiplier. Late area uses six commanders rather than billions of heads. Buzhou candidate total 4.370.700 headcount / 8.760.000 weighted; prior 14.327.520 heads not held as invariant in creative design. Do not infer easier/harder from raw counts.
11 unresolved squad instances retain source name, concrete count/level and generic gear template, but no fabricated personal stats/HP/MP, no spell authorization; deployment BLOCKED until identity or explicit fallback accepted. Ten Buzhou labels and Tiễn Đại Tiên, plus any exact D08 differences, are listed in JSON. Current known source names may still need exact runtime profile join. No silent alias. 134 rows exceed a conservative player reference (D02 base formula no gear/tech/ascension, source-growth strategy approximation); NPC has separate source rules. These are opponent budget candidates, not claims that a player can legally field them. No forced parity.

## 2. Boss stat candidate
|ID|Primary|Level|Squads|Headcount|Weighted|Gear band|Primary artifact IDs|
|---:|---|---:|---:|---:|---:|---|---|
| 1 | Hoàng Phi Hổ | 40 | 1 | 18.000 | 18.000 | T1 | 5061, 5008, 5009, 5004 |
| 2 | Ngao Bính | 45 | 1 | 5.200 | 26.000 | T1 | 5002, 5003, 5009, 5004 |
| 3 | Na Tra | 50 | 2 | 22.000 | 42.000 | T1 | 5047, 5100, 5008, 5004 |
| 4 | Lý Tịnh | 60 | 3 | 26.800 | 65.000 | T1 | 5050, 5003, 5009, 5004 |
| 5 | Điền Tiểu Tiên | 100 | 4 | 82.400 | 160.000 | T2 | 5034, 5031, 5033, 5002 |
| 6 | Thạch Cơ Nương Nương | 60 | 1 | 22.500 | 45.000 | T2 | 5003, 5009, 5004, 5008 |
| 7 | Trịnh Luân | 70 | 2 | 59.500 | 75.000 | T2 | 5003, 5031, 5033, 5008 |
| 8 | Trần Kỳ | 80 | 2 | 67.500 | 95.000 | T2 | 5035, 5032, 5033, 5031 |
| 9 | Long Cát Công Chúa | 90 | 3 | 87.500 | 135.000 | T2 | 8735, 5035, 5033, 5036 |
| 10 | Thái Tiểu Tiên | 120 | 4 | 141.800 | 260.000 | T3 | 5102, 5039, 5037, 5035 |
| 11 | Hoàng Thiên Hóa | 90 | 1 | 95.000 | 95.000 | T3 | 5034, 5037, 5003, 5033 |
| 12 | Lôi Chấn Tử | 100 | 2 | 86.400 | 160.000 | T3 | 5041, 5040, 5036, 5033 |
| 13 | Đặng Thiền Ngọc | 110 | 3 | 123.000 | 220.000 | T3 | 8824, 5034, 5037, 5035 |
| 14 | Hỏa Linh Thánh Mẫu | 130 | 4 | 138.100 | 320.000 | T3 | 5042, 5037, 5036, 5039 |
| 15 | Biện Đại Tiên | 160 | 5 | 257.800 | 480.000 | T4 | 5043, 5039, 5102, 5042 |
| 16 | Thổ Hành Tôn | 130 | 1 | 180.000 | 180.000 | T4 | 8825, 5032, 5031, 5004 |
| 17 | Bích Tiêu Tiên Tử | 145 | 2 | 213.500 | 300.000 | T4 | 5052, 5037, 5033, 5036 |
| 18 | Quỳnh Tiêu Tiên Tử | 160 | 3 | 159.000 | 420.000 | T4 | 5035, 5036, 5039, 5101 |
| 19 | Vân Tiêu Tiên Tử | 180 | 3 | 213.500 | 520.000 | T4 | 5062, 5110, 5039, 5036 |
| 20 | Tiễn Đại Tiên | 200 | 5 | 403.000 | 750.000 | T5 |  |
| 21 | Khương Tử Nha | 180 | 2 | 277.600 | 420.000 | T5 | 6553, 5037, 5102, 5036 |
| 22 | Dương Tiễn | 200 | 3 | 316.900 | 600.000 | T5 | 5058, 5112, 5035, 5039 |
| 23 | Triệu Công Minh | 220 | 4 | 436.600 | 800.000 | T5 | 8821, 8822, 5039, 5036 |
| 24 | Khổng Tuyên | 250 | 4 | 541.900 | 1.000.000 | T6 | 8901, 5043, 5102, 5039 |
| 25 | Lý Thượng Tiên | 300 | 6 | 807.200 | 1.500.000 | T6 | 8909, 5102, 5101, 5043 |

## 3. Buzhou stat candidate
|Gate.wave|Encounter|Level|Squads|Headcount|Weighted|Gear band|
|---|---|---:|---:|---:|---:|---|
| 1.1 | Nhập Sơn | 65 | 3 | 32.000 | 45.000 | T2 |
| 2.1 | Phá Trận | 85 | 4 | 48.400 | 95.000 | T3 |
| 3.1 | Đấu Pháp | 105 | 5 | 96.600 | 180.000 | T3 |
| 4.1 | Thiên môn khai trận | 120 | 6 | 173.400 | 240.000 | T4 |
| 4.2 | Vạn tiễn | 125 | 6 | 156.000 | 270.000 | T4 |
| 4.3 | Thiết bích | 130 | 6 | 197.000 | 300.000 | T4 |
| 4.4 | Long kỵ liên trận | 140 | 6 | 66.000 | 330.000 | T5 |
| 4.5 | Thiên âm phản pháp | 145 | 6 | 191.200 | 360.000 | T5 |
| 4.6 | Hậu quân tiếp chiến | 150 | 6 | 212.400 | 400.000 | T5 |
| 4.7 | Tứ trấn thiên môn | 160 | 4 | 130.800 | 360.000 | T5 |
| 5.1 | U minh tiền quân | 180 | 6 | 307.500 | 480.000 | T5 |
| 5.2 | Thiên giới phá trận | 190 | 6 | 329.500 | 540.000 | T5 |
| 5.3 | Tứ xạ song kỵ | 200 | 6 | 243.600 | 600.000 | T5 |
| 5.4 | Ngọc Hư trấn pháp | 210 | 6 | 340.700 | 660.000 | T5 |
| 5.5 | Liên quân chiến xa | 220 | 6 | 258.300 | 720.000 | T6 |
| 5.6 | Tiên môn hộ trận | 230 | 6 | 414.400 | 780.000 | T6 |
| 5.7 | Tổ vu phá quân | 240 | 6 | 498.000 | 840.000 | T6 |
| 5.8 | Hỗn nguyên đại trận | 260 | 6 | 464.900 | 960.000 | T6 |
| 5.9 | Đế Giang – Hậu Thổ | 300 | 2 | 210.000 | 600.000 | T6 |

Each squad in JSON contains exact source unit ID/population, quantity, weight, level, occupation, identity, source attributes, approximate baseline NPC HP/MP (sourceGrowth no coefficient/gear), full gear profile reference, potential allocation, specialty XP and family, 0 ascension/rebirth/divine as conservative baseline, candidate 4 artifact slots or blocked list, auto stance. Actual spell choice uses existing chooseArmyArtifact; no scripted casts. No new combat moves or personal-duel dependency.

## 4. Equipment, stars, gems
D04 exact 534 gear catalog, item sourceLevel, Mobile occupation, D08 hold and exclusive mount exclusion used. Each distinct tier/role/occupation/level-ceiling profile holds 9 slots; blank only when no compatible item under design tier; no invented gear. Source item IDs, name, grade, level, upgrade and gem IDs included. 50 profiles, 450 filled profile slots, 0 blank profile slots. All rank/stars respect per-item cap and gates (+5→3, +10→6, +15→9, +20→10). Rank is candidate D04 player upgrade target; current enemy adapter forgeLevel uses 5% local gear multiplier, not D04 +2% per enhancement. Do not silently equate or double count. Gem source IDs from typed GEM_ROWS, color slot order and rank gates 0/5/10, one each color per item, mount-only constraint, D08 hold excluded. Sparse gems by role (counter, shield guard, archer opening, cavalry attack), no saturation of every slot. No fake stat bonus. A mount is optional; restricted mounts excluded. Empty means deliberately none or unavailable, not incomplete source guessed.
|Band|Gear max lv|Quality ceiling|Rank|Stars target|Specialty XP|
|---|---:|---|---:|---:|---:|
|T1|25|Lam|+3|0|0|
|T2|40|Tím|+5|3|500|
|T3|60|Tím|+10|6|1500|
|T4|80|Cam|+15|8|3500|
|T5|95|Cam|+18|9|3500|
|T6|108|Cam|+20|10|7500|
Individual item caps override target. D04 source stats, set bonuses, gems, durability and player full stats consumer only on commander(save,state), not enemyCommander. Role gear selected for relevant source stats within tier; not globally optimized build.

## 5. Potentials and spell policy
V2 potentialRate(root)=5+min(4,max(0,floor((root-30)/10))); candidate budget rate*level without gifts/rebirth. 45% strategy, 25% vitality, remainder physical/arcane/spirit by occupation; exact integer ledger total. No allocation for unknown identity. Existing NPC consumer ignores these; future data adapter separately approved, no new coefficients. Specialty thresholds 0/500/1500/3500/7500, ratios 5/7.5/10/12.5/15% unchanged; use verified D08 specialtyFamilies only. 39 squads use NPC-only troop IDs absent D08 exact specialty lookup; no bonus claimed. enemyCommander calls specialtyProfile(p) without save so current XP=0. Native hero cap 300, no invented skill level or hero rarity.
Artifact proposed slots use Mobile exact source text, level, occupation, owner candidate restriction, D08 HOLD, cost, conservative baseline NPC mana estimate; independent static subset matching source-rules, not executing actual source index or battle. Unknown/partial blocked, 8906 excluded; 8825 source MP absent but current PRODUCT_POLICY override 200 verified. No forced cast and max two per hiệp. Distinguish static candidate eligibility from actual runtime admission. 648 selected slots, 11 squads fewer than four (unresolved identity/MP). A lack of eligible slots is an explicit blocked/empty result. For current Boss primary only spells and equipment may be projected via bossLoadout; support and Buzhou loadouts are not consumed (Buzhou default no loadout). Need scoped data adapter if approved; no Engine mechanic change. Per-squad MP quote and actual source compiler required before applying. No full runtime certification.

## 6. Reward and Save
Retain G01 boss daily2/node lock, first category 60/40 gear/artifact, repeat 20/10/50/20 gear/artifact/material/none, existing focus by exact node ID, tier route 16–19/20–22/23–25 and distinct wins10/15/20, party level clamp. Gate bonus arrays exactly from G01_POLICY, final wave only, existing cooldown12h cultivation books 2/2/5/4/30 days, no extra grant. G01 computes level/pop from actual node and party, thus a change in encounter level or troop composition can change quality/eligible loot even without changing policy. R3 recommends preserving legacy reward context separately until owner approves new reward context. No implicit economy buff. Preserve old reports and all pveWins/receipt/cooldown/queued orders. R2 reorder issue remains: index-only in-progress legacy gate cannot safely switch silently; use old configurations until a revision-selection solution is approved. No Save migration now.

## 7. Consumer readiness
|Field|Current consumer|Design status|
|---|---|---|
|NPC level, named formation, unit/count|pve-campaign + marchInput/planNpcSquads|candidate, exact identity and sprite check|
|Weighted budget|source-v4 player leadership/populationCost|candidate NPC design budget, not enforced NPC cap|
|Primary source gear|enemyCommander bossLoadout equipment/forgeLevel|projectable with explicit legacy forge semantics|
|Primary source spells|enemyCommander + chooseArmyArtifact|static only, runtime quote pending|
|Support/wave gear and spells|no per-squad bossLoadout|adapter gap|
|Stars, gems, potential, specialty XP|player commander/save|adapter gap, no fabricated effect|
|NPC-only unit counter/specialty|exact D02/D08 coverage conditional|do not claim missing pair bonus|
|Rewards|G01 + R2|existing policy intact; context isolation decision|
|Save in-progress wave|index-only legacy|revision decision pending|
CI483 max ceiling 25/25, CI484/485 not valid comparative completion. No numerical claim of balanced encounter. Next: owner approves candidate or adjusts; then pilot native primary Boss and Buzhou source groups under existing adapter, compare actual equivalent weighted player force and reward context. Do not introduce new Harness or retest whole game. Current checklist unchanged. 
Source references: [R2](BOSS_BUZHOU_CREATIVE_ENCOUNTER_R2_20261225.md), [D04](../src/d04-runtime-data.js), [D08](../src/d08-content-data.js), [legacy troops](../src/legacy-pve-troops.js), [D02 leadership](../src/source-v4.js), [NPC consumer](../src/combat/product-v13.js), [auto](../src/combat/army-battle.js), [artifact compiler](../src/combat/source-rules.js), [gem socket](../src/d04-sockets.js), [typed gems](../src/combat/gem-d04-data.js), [specialty](../src/combat/specialty-d02.js), [V2 potential](../src/hero-mechanics-v2.js), [G01](../src/g01-pve-reward.js), [R2 books](../src/hero-progression-r2.js).
