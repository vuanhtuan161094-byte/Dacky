# GOV-R2 — GOVERNOR & GARRISON DEEP DESIGN (REVIEW CANDIDATE)
2026-12-12 ICT. Parent 7dadc84c (exact full parent 7dadc84c8a735ea281084405d3c3a4f8cea335d2). Design-only. GOV-R1 remains proposal, not approved LOCK. Preserve P03, FINAL_TOTAL_GAME_DESIGN_PACKAGE and FINAL_MILITARY_DESIGN_PACKAGE. No runtime, assets, save, migration, LOCK/HOLD changes, main merge, broad QA, new capital threats, new currency or paid tool. All NEW choices below OPEN. The user chose research C, not coefficient approval.

## 1. Evidence and scope
Read GOV-R1, FINAL_MILITARY_DESIGN_PACKAGE, FINAL_TOTAL_GAME_DESIGN_PACKAGE, src/d08-content-data.js, src/d08-runtime-data.js, src/approved-source-data.js (151 artifacts), src/combat/hero-progression.js, product-v13.js, army-battle.js, army-artifacts.js, source-v4.js, territory-r5.js, engine.js, d06-city-services.js, d05-runtime.js, p03-logistics.js. 482 R1 runtime/source pairs rejoined with D08 source ID+name; 25 exact troop rows parsed, 58 unsourced rows excluded. The current branch was verified before authoring. Static analysis + deterministic projections, NOT full native runtime, legal loadout ownership, earned progression or account sufficiency tests. No fabricated source governance stat; D08 coefficients are local growth design.

### Critical findings
F1 territory-r5.js:88,165 caps manual territoryGarrison weighted population at 1000+site.level*1000, site.level is not satellite constructed citadel level. Example site level30 cap31000, 31000 spear/15500 shield or bow/6200 cavalry. This is NOT per-hero capacity. Named city uses site level; do not assume all named sites level30 or auto raise cap. F2 territoryThreatTick:195 uses only world.territory[site].garrison. Resident c.army/sourceSquad/R4 garrison are separate physical ledgers (d06-city-services.js:30-34). 100k–500k campaign strength not automatically present in an NPC city defense; current callback does not attach resident reserve. F3 engine.js:1965 shared defendNpc uses anonymous first index hero, mana0, no artifacts, commandAttack/Defense0; own side 0 defenderSide0; call does not pass siege. It serves convoy/NPC and territory; do not edit globally. Current named-city threat has no wall phase. Native siege path uses army-battle.js:325 wall hit on side0 attacker; cannot simply add siege to existing defender-side0 callback. Wall/4555/Bế quan/Phòng thủ unchanged HOLD; separate future scope proof. F4 native P02 guard and signed defense consumer apply to side0 (army-battle.js:97,225); route exact side orientation and policy identity, retain snapshot versions. No global side reversal. If no lawful side+policy adapter, HOLD. F5 per-squad active selection/casts/HP and fatigue need unique real instance and separate anonymous residual; no overflow into reserves. No change to six squad cap, one troop ID per new squad, replay. F6 source-v4.js:14-15 cap300000 weighted population; q governor cap separate. F7 product-v13.js:103 current idle recovery +ceil(5% max HP/MP) per elapsed minute, capped; engine.js:1984 busy recovery excluded. No free heal per threat; settle at exact event time and use existing recovery clock only.

## 2. Role specialization and exact 482 individual projections
Keep GOV-R1 economic prior as provisional, no economy skill inferred from Strategy, lore or attack. Primary counts R1 143 guard,87 internal,76 agriculture,62 industry,60 military,54 trade. G0/E/q, common10%, specialist30%, queue25/15/25%, guard15pp remain R1 candidates, not activated. For guard advice only, rank all 482 on comparable no-gear L150 (all source levels <=101), tech13=0, asc/reb/divine=0, no gems/potential/item/title/matrix, no talent ranks or skills. Replicate sourceGrowth rates and D08 coefficient, not full product consumer. v=round(base+max(0,L-sourceLevel)*rates*(1+root/100)*coefficient); rates Giáp 3/1/1/9/4; Đạo 1/3/1/5/8; Chân 1/1/3/7/6; ordered physical/arcane/strategy/vitality/spirit. Defense stat=round(.2*vitality+.3*strategy); H=min(300000,1000+300L+30strategy); D=strong-v2(def*.0005,knee .3,slope4); A=strong-v2((physical+.3arcane)*.0005,knee1,slope10); HP=vitality, MP=spirit. Each component percentile midrank=100*(#lower+.5#equal)/482. Proposed score=.35*P(H)+.25*P(D)+.15*P(HP)+.15*P(MP)+.10*P(A). Sort descending then runtime ID; S top48,A next72,B next121,C rest. Rank is advisory comparative potential, not another combat stat, not an unlock. At L300 recompute, top120 overlap 104/120; no claim stable under real equipment.
Candidate R2 guard affinity: retain R1 1 primary/.85 secondary/.70 other. For existing .70 only, upgrade to .85 if L150 rank<=120 AND exact specialty includes shield or spear. Never upgrade to 1, never reduce existing affinity. 61 changes (61 Chân nhân, 0 Đạo sĩ, 0 Giáp sĩ). After candidate: A=1 143, .85 121, .70 218, sum482. This is a conservative alternative recommendation, no change to primary/secondary economic modes or fixed combat specialty. No use of rank in damage, command cap or production. Any actual preview must call legal current commander/save/gear stats, cap and actual troop availability. Do not show L150 fixture as actual player's hero. No source-specific new effect on 58 excluded.
| ID | Name | R1 primary | Exact specialty | H L150 | Score | A_guard | Rank L300 |
|---|---|---|---|---:|---:|---:|---:|
| hero-24 | Lý Thượng Tiên | Quân sự | Trường kích, Kỵ binh | 63,610 | 96.3 | 0.85 | 1 |
| hero-22 | Biện Đại Tiên | Thủ thành | Trường kích, Kỵ binh | 57,670 | 92.1 | 1 | 2 |
| hero-27 | Tiền Đại Tiên | Quân sự | Trường kích, Kỵ binh | 59,110 | 92 | 0.85 | 3 |
| hero-23 | Điền Tiểu Tiên | Thủ thành | Trường kích, Kỵ binh | 54,640 | 91.8 | 1 | 4 |
| hero-26 | Thái Tiểu Tiên | Quân sự | Trường kích, Kỵ binh | 54,610 | 91.7 | 0.85 | 5 |
| hero-29 | Bà Trưng | Nội chính | Đao thuẫn, Cung tiễn | 69,400 | 86.9 | 0.85 | 7 |
| hero-16 | Thân Công Báo | Nông nghiệp | Đao thuẫn, Cung tiễn | 69,190 | 86.1 | 0.85 | 8 |
| hero-28 | Bà Triệu | Nông nghiệp | Đao thuẫn, Cung tiễn | 68,650 | 84.9 | 0.85 | 12 |
| hero-96 | Phòng Cảnh Nguyên | Nông nghiệp | Đao thuẫn, Cung tiễn | 67,600 | 84.2 | 0.85 | 15 |
| hero-50 | Viên Hồng | Thủ thành | Trường kích, Kỵ binh | 53,860 | 82.5 | 1 | 9 |
| hero-19 | Lê Sơn Lão Mẫu | Nông nghiệp | Đao thuẫn, Cung tiễn | 74,830 | 82.4 | 0.85 | 6 |
| hero-07 | Long Cát Công Chúa | Thủ thành | Trường kích, Kỵ binh | 53,590 | 82 | 1 | 10 |

## 3. Deployment archetypes (no new profession or skill)
- Thiết Bích shield (1001 accessible; 1041/1051 only real rare gates). Mưu lược, Ban phúc, Né chiêu, Trùng sinh; 5060 lv50/200 MP block AND skip own hit; 8827 floor1 lv1/150 MP only troops>1; 5065 recovery10% lv1/150; 8825 dispel lv1/200. Source owner exclusivity separate from ordinary equip. Choose when expected survival gain exceeds foregone hit; never claim block cancels direct troop-loss spell. 5057 lv50/500 MP only lethal reflect and skip own attack; no general thorns.
- Trấn Quân spear (1000 common; 1040/1050 gates). High H/strategy, spear specialty, counter cavalry, 8837 Khiếu Thiên Khuyển (Dương Tiễn exclusive, base seal), 5001 or 5043 direct loss, 8827/8838 survival floor, Ban phúc. 8838 Hoàng Phi Hổ exclusive only if identity and legal equipped copy. No blanket owner-only requirement.
- Phá Quân bow (1002, 1042/1052 gated). Mưu lược/Truy kích, 7633 opening+10%; 7619 against spear +10%; 5043 level70 150MP base 16% enemy current troops, 95903 level1 300MP base 16% + cancel, expanded Hưng Đạo Vương only lawful identity and copy. 95902 lv1/250 MP +30% attack and 7% troop loss (base). No guaranteed first move from profession.
- Hộ Pháp shield/bow specialty, high MP and sustainable command. 5065 lv1/150MP 10% own recovery cap initial, 5039 lv60/240MP same 10%; 95901 lv1/200MP 9% recovery +18% attack base, 95905 lv1/200MP 10% enemy loss +7% recovery base; expanded once and owner scope unchanged. 5053/5054 lv50/300MP convert current resources according to native cap and HP floor; never troop heal via hero HP. 8909 lv1/200 MP absorb next eligible cast with source 12% troop loss, exact native sequencing.
- Phản Kích cavalry (1003, 1043/1053/1063 gated), high physical/cmd, 7635 +10% cavalry attack and 7621 counter shield+10%, first-move and pursuit existing. No new pursuit attack, speed buff or 5pop relief.
- Hậu Cần: agriculture or military training mode; not a free additional combat slot. R1 mode still any eligible governor may fight locally, guard bonus only Thủ thành.
- Named candidate examples use R1 source exact specialty and rank appendix: Na Tra/Dương Tiễn/Hoàng Phi Hổ for spear/cavalry; Lê Sơn Lão Mẫu for shield/bow high strategy; Khương Tử Nha for shield/bow magic; Triệu Công Minh bow; Đặng Thiền Ngọc spear/cavalry with 8824 seal; no guaranteed artifact ownership. When each has active squad, selection by actual enemy troop family, not arbitrary name.
- Gear choices: legal actual E vs combat opportunity cost. GOV-R1 q cap at 350, E cap300; do not duplicate a set between cities. Existing active 2p Ngọc Thanh200/Thượng Thanh230/Thái Thanh160, 4p+6p Nữ Oa/Thiên Quân150 each subject to actual eligibility; legacy tax/growth cap15%. Set attack/defense/armyLife and wallPierce only existing exact consumers, not additional city effect. Held Anh Chiêu/Vân Ty/Ngũ Sắc/Lông Ưng city defense and all 18 HOLD inert. No activation of 8906 or 5056 3 nodes.

## 4. 25 exact troop projection, compare by population not just headcount
| ID | Troop | Pop | HP | ATK | DEF | Food row/day | HP/pop | ATK/pop | 4713 per rare batch |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1001 | Đao Thuẫn Binh | 2 | 25 | 12 | 15 | 2 | 12.5 | 6.0 | 0 |
| 1000 | Trường Kích Binh | 1 | 15 | 10 | 5 | 1 | 15.0 | 10.0 | 0 |
| 1002 | Cung Tiễn Binh | 2 | 10 | 35 | 5 | 2 | 5.0 | 17.5 | 0 |
| 1003 | Kỵ Binh | 5 | 35 | 30 | 25 | 3 | 7.0 | 6.0 | 0 |
| 1011 | Yêu Tộc Đao Thuẫn Binh | 2 | 27 | 14 | 20 | 3 | 13.5 | 7.0 | 0 |
| 1051 | Âm Dương Đao | 2 | 75 | 32 | 100 | 3 | 37.5 | 16.0 | 4 |
| 1010 | Yêu Tộc Trường Kích Binh | 1 | 17 | 10 | 8 | 1 | 17.0 | 10.0 | 0 |
| 1050 | Âm Dương Thương | 1 | 40 | 30 | 8 | 1.5 | 40.0 | 30.0 | 4 |
| 1012 | Yêu Tộc Cung Tiễn Binh | 2 | 12 | 35 | 8 | 3 | 6.0 | 17.5 | 0 |
| 1052 | Âm Dương Cung | 2 | 30 | 70 | 10 | 3 | 15.0 | 35.0 | 4 |
| 1013 | Yêu Tộc Kỵ Binh | 5 | 37 | 33 | 32 | 5 | 7.4 | 6.6 | 0 |
| 1053 | Âm Dương Kỵ | 5 | 90 | 72 | 50 | 4.5 | 18.0 | 14.4 | 4 |
| 1063 | Cấm Vệ Quân | 5 | 63 | 45 | 66 | 4.5 | 12.6 | 9.0 | 0 |
| 1031 | Tiên Tộc Đao Thuẫn Binh | 2 | 27 | 14 | 20 | 3 | 13.5 | 7.0 | 0 |
| 1030 | Tiên Tộc Trường Kích Binh | 1 | 17 | 12 | 8 | 1 | 17.0 | 12.0 | 0 |
| 1032 | Tiên Tộc Cung Tiễn Binh | 2 | 15 | 40 | 8 | 3 | 7.5 | 20.0 | 0 |
| 1033 | Tiên Tộc Kỵ Binh | 5 | 37 | 36 | 32 | 5 | 7.4 | 7.2 | 0 |
| 1021 | Man Tộc Đao Thuẫn Binh | 2 | 27 | 14 | 15 | 3 | 13.5 | 7.0 | 0 |
| 1020 | Man Tộc Trường Kích Binh | 1 | 17 | 12 | 5 | 1 | 17.0 | 12.0 | 0 |
| 1022 | Man Tộc Cung Tiễn Binh | 2 | 12 | 38 | 5 | 3 | 6.0 | 19.0 | 0 |
| 1023 | Man Tộc Kỵ Binh | 5 | 37 | 33 | 25 | 5 | 7.4 | 6.6 | 0 |
| 1041 | Thiên Đình Đao | 2 | 75 | 18 | 100 | 3 | 37.5 | 9.0 | 2 |
| 1040 | Thiên Đình Thương | 1 | 40 | 15 | 8 | 1.5 | 40.0 | 15.0 | 2 |
| 1042 | Thiên Đình Cung | 2 | 30 | 65 | 8 | 3 | 15.0 | 32.5 | 2 |
| 1043 | Thiên Đình Kỵ | 5 | 90 | 45 | 100 | 4.5 | 18.0 | 9.0 | 2 |
Counters retain all 625 directed pairs, 408 explicit and 217 neutral candidates per MIL package; no inferred values. Shield vs ranged -10%, spear vs cavalry opening -10%, bow opening +10%, cavalry pursuit +10%. Example 1041 HP75/2=37.5 vs 1043 HP90/5=18; both base defense100, capacity matters. 1052 bow attack70/2=35 versus 1053 cavalry72/5=14.4, no win claim from this alone. 1050 spear HP40/1=40 but defense8, not invulnerable. No new siege troop. Rare TD .1/hero-soldier and AD .2/hero-soldier 4713 (batch20, material2/4), actual legal quote only. Cấm Vệ own gate and no 4713.
## 5. 100k/300k/500k campaign sensitivity
Illustrative attainable-common-family mix by HEAD rows 45% 1000,30% 1001,20% 1002,5% 1003. Not mixed new squads: each hero one ID; distribute each family across separate lawful heroes. Minimum count per family = ceil(n_i/floor(H_i/pop_i)). Assume each H identical for four illustrative capacity tiers 100k/150k/200k/300k weighted points; count summed across family, max six per one battle, actual deployment gate. Max H=300k and all cavalry 500k requires ceil(500000/60000)=9 heroes -> cannot fit one six-squad battle. At site level30 with physical cap31000, this mixed portfolio fits at most floor(31000/1.7)~18235 average headcount, only if exact integer troop counts and legal local transfers; 100k–500k single-city defense unsupported. Do not increase cap or draw resident c.army/R4 into current garrison implicitly. 5-city cap and 83 land gate unchanged; no ability to spawn a new threat or multi-wave battle.
| Campaign heads | Weighted pop | Nominal food/day (row) | Training food | Timber | Iron | Gold | Min heroes at H100/150/200/300k | Gross serial work days x10 / with +25% speed |
|---:|---:|---:|---:|---:|---:|---:|---|---|
| 100,000 | 170,000 | 160,000 | 4,050,000 | 3,800,000 | 2,700,000 | 1,400,000 | 4/4/4/4 | 2.52 / 2.01 |
| 300,000 | 510,000 | 480,000 | 12,150,000 | 11,400,000 | 8,100,000 | 4,200,000 | 7/5/4/4 | 7.55 / 6.04 |
| 500,000 | 850,000 | 800,000 | 20,250,000 | 19,000,000 | 13,500,000 | 7,000,000 | 10/7/6/4 | 12.59 / 10.07 |
Training costs D08 common per head times counts, stone0; work = sum(n_i*baseSeconds_i)/10/86400, ignores legal actual queue floor, other speed modifiers, parallel jobs and gates; NOT actual calendar estimate. +25% max gives division1.25 (20% shorter), no free slots/troops/cost. Reserve horizon nominal raw food rows: N*1.6/day; actual city resident supply via troopDailyFood, including exact capital fallback/tech and wounded quarter; territory field supply separate, do not add duplicate charge. Need actual quote and receipt for stock, population, treatment, movement, debt. 8h productive offline cap and salary clock independent. 10% rare substitution in campaign consumes 1000/3000/5000 TD or 2000/6000/10000 AD 4713, assuming homogeneous legal batches; current budget constraints remain. Do not label annual campaign earned.


### 5.1. Actual daily food reference and defense loss scenarios
P03 exact source troopDailyFood(troop) returns daily=rate*.25 when D08 rate exists. Accordingly the above common mix consumes 40,000 / 120,000 / 200,000 food per 24h for 100k / 300k / 500k resident ready troops before actual local foodUpkeep modifier, with hourly 1,666.67 / 5,000 / 8,333.33. This is a projection of the exact rate, not a stock sufficiency claim or additional territory charge; territory garrison and pre-paid convoys use their own consumer. A 3-day resident ready reserve is 120,000 / 360,000 / 600,000 before local effects, losses, other consumption and planned training. With 25% loss in the illustrative common mix, lost ready heads 25k/75k/125k; full retraining upper-bound at same mix costs 1,012,500/3,037,500/5,062,500 food, plus all other material shares, and gross serial work .629/1.888/3.147 days at x10. Actual replacement = dead + unrecovered wounded; never re-train recoverable wounded twice. No assumed wounded/dead split or full 24h online production.
Isolated deterministic normal-hit stress: same spear ID1000 versus a **conditional** example site-level30 garrison of 31,000 spear (cap31000), attacker's active homogeneous squad 100k/300k; 500k total must split at least 300k+200k under per-hero cap. Hold both sides morale80, attack command0, base atk10/def5/HP15, balanced, RNG1.0, no specialty/counters/gems/skills/artifacts/stance modifiers or wall, assume attacker actually strikes before any reduction; no spill from other squads. The last column uses candidate Biện Đại Tiên L150 projected D=1.654 (rounded) and full-q guard .15 only as sensitivity; not an actual equipped L150 governor (full q not necessarily attained). Equation uncapped troop losses=floor(active*10*.24*100/(100+5*(1+D+g))/15). Actual loss limited by 31k current heads.
| Enemy campaign heads | Active enemy spear | Anonymous uncapped loss | Guard +15pp only | D1.654 + guard uncapped | Legal defender heads |
|---:|---:|---:|---:|---:|---:|
| 100000 | 100000 | 15238 | 15130 | 14032 | 31000 |
| 300000 | 300000 | 45714 | 45390 | 42097 | 31000 |
| 500000 | 300000 | 45714 | 45390 | 42097 | 31000 |
This is deliberately a lower-complexity stress, not native combat outcomes. Even with real command defense, a single very large homogeneous active squad can have an uncapped hit greater than this garrison, so +15pp is not a substitute for actual troop capacity, correct counter, survivable HP, supply and legal spell timing. At 100k threat plan a physical local garrison within cap; use 5060/8827/8838 only if legally cast before hit and their original conditions hold; a block normal hit is not global immunity. At 300k threat plan separate lawful local response/field operation; cannot promise a governor holds a city. At 500k threat distinguish campaign reserve from two or more active squads; no automatic wall boost, reserve join or sequential new NPC wave. If owner wants a 100k-500k **single named-city garrison**, that is a separate cap and local ledger amendment, not part of R2 default. Current NPC attack force generation not proven to emit these campaign sizes; treat them as design stress inputs only.

## 6. Quantitative effect sensitivity (not combat simulation)
Native power attack *100/(100+effectiveDefense)*.24*random(.9..1.1) before skill, trait, guard, stance and HP settlement. R1 proposed B_guard=.15*q*A_guard added to existing eligible defense group only; apply signed shortage once in actual owner side, cap existing group and keep native formula. No extra HP, damage cap, wall durability. Holding all other modifiers zero, base defense d=5/15/100, full q A and no shortage: incremental normal hit reduction 0.709%/1.919%/6.977% respectively. With guard +15pp and 6h shortage (.15) those cancel in same additive group, 12h shortage (.30) yields effective -.15, so defender takes more than unbuffed. At d100: base incoming factor .5, guard .465116, shortage12 with guard .540541; new guard cannot fix sustained supply. Never promise 15% less final damage or immunity.
Chiến Kỹ level50: Mưu lược +20% atk and incoming*.85, Né chiêu 30% chance incoming*.35 (conditional expected multiplier .805 in isolation), Ban phúc max 3.5% initial active contingent each eligible round, Trùng sinh max18% once/hero, Truy kích max40% when enemy <75% initial, Tử chiến max50% own <35%. Attack group cap1.8/incoming floor.25; Truy kích advanced>=17 suppression30%. For eligible active N=10k/30k/60k/100k, Ban phúc theoretical cap350/1050/2100/3500, Trùng sinh1800/5400/10800/18000; with suppression floor(70%) 245/735/1470/2450 and1260/3780/7560/12600; missing cap, live hero and native trigger; cannot heal reserve or create troops after battle. On active 100k enemy current 5043 base16%=16000 loss before lawful modifiers; active own 30k initial 5065 10%=3000 recover max; not 16% of entire account army. If MP600, base no discounts/regen: 5043(150)+5065(150) two casts per round at most 2 such pairs, 5060(200) at most3 casts, 5057(500) at most1 cast; restore-v1 legal half ceil only when actual occupation/capstone and copy. No fixed 50-round spell loop. Native sequential initiative can kill/suppress before cast; 8906 HOLD, 5056 three Guard HOLD, 4555 unresolved, all 18 set HOLD. P02 new guard active same-round strongest or exact next-round 5057/5060, no blanket 6% whole army.
## 7. Siege/defense architecture and loss settlement
R2-A core: local governor direct named-city defense only on valid threat matching ownerVersion, physically stationed alive not busy/cultivating, legal current HP/MP/equipment, one homogeneous eligible stack from frozen actual world.territory garrison per GOV-R1. R2-B potential late-game **explicitly appointed local defense roster** up to existing deployment cap/six, local eligible same-city heroes, distinct IDs, actual prepositioned homogeneous detachments. But current R1 appointment forbids assigned sourceSquad and no existing authorized new role/persisted assignment. For now R2-B design only / HOLD activation: requires owner state authorization and explicit city defense allocation ledger proof. R2-C increasing territory garrison cap or merging resident reserve is a separate LOCK amendment, reject default. Existing large operations instead plan separate legal expeditions/arrival/reinforcement through existing commands, never claim that those auto join NPC threat. Guard mode applies only to actual governor commanded group; other legal commanders use normal stats, no city-wide command buff. No neutral commander casts or grants XP. Remainder legacy resolver fallback only if exact squad/residual settlement cannot preserve every troop ID and effect; never drop remainder. No new capital threats. Wall phase remains unchanged; named-city wall at current callback absent and native siege assumes attacker side0, so adding siege requires explicit independent technical proof and owner scope. 4555 HOLD not used.
Freeze local troop IDs and counts, exact hero/copy legality, policy version, ownerVersion, timestamp, actual supply and shortage. Preview + actual single atomic settle. On held: native wounded local clinic only, remaining garrison, exact HP/MP and time. On loss: revoke appointment exactly once; preserve hero ownership, no teleport, only lawful existing retreat/local transition; if unresolved, HOLD direct loss path. Loss = initial - remaining; remaining+wounded+dead=initial per troop ID. No new loot/reward, no duplicates. Adversarial time order: loss before simultaneous arrival, no double charge, no offline new job, no reserve merge, no healing at full. Current named city's local supply quote (resident+R4+local sourceSquad) differs from territory ledger; don't duplicate. Actual P03 defense return/clinic/convoy receipts unchanged. Future UI same city screen governor portrait, modes, score (advisory), actual weighted H and garrison limit, selected family, current HP/MP, food reserve/consumption, local defender build vs enemy disclosed family, alert if 100k army exceeds legal cap, not automatically dispatched. No render in R2.
## 8. Decision proposals (OPEN)
| ID | A | B (recommended) | C |
|---|---|---|---|
| G2-D01 | R1 role-only | Add comparative guard fit scores 482; economic priors unchanged | Replace governance with combat stats (reject) |
| G2-D02 | Keep R1 affinity | Conservative 61 .70→.85, no demotions or new primary | Give all top ranks 1 (power inflation) |
| G2-D03 | Anonymous defender | Actual governor one local homogeneous group, fallback gate | Multi-hero immediately (requires state scope) |
| G2-D04 | One governor forever | Design local defense roster, defer activation until explicit authority | Whole reserve auto join (reject) |
| G2-D05 | Ignore cap | Keep territory cap and separate 100k–500k campaign plan | Raise cap (separate LOCK amendment) |
| G2-D06 | Guard purely economic | Keep proposed +15pp group cap, signed shortage once | Flat final damage reduction (reject) |
| G2-D07 | Arbitrary best gear | Conditional six archetypes, exact existing skills, legal copies | New effects or automatic gear (reject) |
| G2-D08 | Declare win by headcount | Capacity/food/cost sensitivity now; native targeted fixtures only after approval | Global military rebalance (reject) |
| G2-D09 | Add wall now | Keep named callback scope, wall adapter separate HOLD | Reverse side globally (reject) |
| G2-D10 | Auto implement | Owner approval then design-only merge into package, future scoped authorization | Save migration/runtime now (not authorized) |
## 9. Acceptance plan (future, no tests executed)
G2-T01 482 exact join, all stats finite, stable sort, all rank rows unique, A counts sum; 58 excluded. G2-T02 L150/L300 fixture exact reproduction + actual saved stats/gear/level preview separate. G2-T03 four family capacity 1/2/2/5, equal 100k/300k/500k H feasibility, six cap, cap site level vs city. G2-T04 R1 economic q0 identity, eligible industry only, no base/land/tax/jade leakage, x5/10/20 once, no cost/free jobs. G2-T05 named side0 actual commander only, no global callback mutation; neutral/residual conserve, no phantom reserve, no-governor parity; 0/6/12h shortage exact once, existing old snapshots unchanged. G2-T06 5057/5060/8827/8838/8825/8909/5065/5043/expanded variants legal own copy, no MP/HP, cap and canceled receipt; 8906/5056/18 sets inert. G2-T07 next-round guard same living squad only; native direct loss and normal hit distinct, no spill; Ban phúc/Trùng sinh actual initial/missing cap and suppression. G2-T08 named held/lost, local clinic, ownerVersion, repeat tick/arrival/time order, exact HP/MP, no teleport, no new capital raid. G2-T09 legal multi-hero roster and wall separate proof required, no implementation unless owner explicitly expands state. G2-T10 UI clear before→after and blocked scope, Save v4 same schema, no runtime/asset diff. No native battle wins claimed.

## 10. Exact 482-hero R2 advisory roster
R1 economic primary and secondary retained; score/grade/rank are calculated reference at L150 (rank second L300); Aguard old→candidate. Actual final stats use current save. H weighted population, D/A strong-v2 command growth ratios. Not source governance data and no in-game stats changed.
| Runtime ID | D08 ID | Name | Occupation | R1 primary | R1 secondary | Specialty | H150 | D150 | HP150 | MP150 | A150 | Score | Rank150/300 | Tier | Aguard |
|---|---|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---|---|---|
| hero-01 | khuong-tu-nha | Khương Tử Nha | Đạo sĩ | Công nghiệp | Thương nghiệp | Đao thuẫn, Cung tiễn | 53590 | 0.167 | 1290 | 2129 | 0.231 | 61.88 | 137/153 | B | 0.70→0.70 |
| hero-02 | na-tra | Na Tra | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 53260 | 0.268 | 2312 | 1050 | 0.401 | 79.53 | 26/25 | S | 1.00→1.00 |
| hero-03 | duong-tien | Dương Tiễn | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 53530 | 0.273 | 2353 | 1076 | 0.407 | 81.20 | 16/13 | S | 1.00→1.00 |
| hero-04 | hoang-phi-ho | Hoàng Phi Hổ | Giáp sĩ | Thủ thành | Quân sự | Kỵ binh, Trường kích | 53350 | 0.260 | 2228 | 954 | 0.378 | 77.45 | 30/71 | S | 1.00→1.00 |
| hero-05 | loi-chan-tu | Lôi Chấn Tử | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 64960 | 0.251 | 1556 | 1303 | 0.134 | 70.71 | 82/124 | A | 0.70→0.85 |
| hero-06 | dang-thien-ngoc | Đặng Thiền Ngọc | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52930 | 0.246 | 2114 | 1034 | 0.334 | 72.39 | 58/50 | A | 1.00→1.00 |
| hero-07 | long-cat-cong-chua | Long Cát Công Chúa | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 53590 | 0.283 | 2450 | 1068 | 0.423 | 82.02 | 12/10 | S | 1.00→1.00 |
| hero-09 | han-doc-long | Hàn Độc Long | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 52060 | 0.135 | 1047 | 1529 | 0.171 | 33.22 | 378/376 | C | 0.70→0.70 |
| hero-11 | bach-hac-dong-tu | Bạch Hạc Đồng Tử | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn, Đao thuẫn | 51970 | 0.132 | 1014 | 1479 | 0.167 | 25.83 | 447/450 | C | 0.70→0.70 |
| hero-13 | tan-hoan | Tần Hoàn | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 62980 | 0.227 | 1419 | 1441 | 0.123 | 63.26 | 128/118 | B | 0.70→0.70 |
| hero-14 | trieu-cong-minh | Triệu Công Minh | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn | 53500 | 0.171 | 1332 | 2142 | 0.235 | 61.77 | 139/148 | B | 0.70→0.70 |
| hero-16 | than-cong-bao | Thân Công Báo | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 69190 | 0.330 | 1915 | 1596 | 0.167 | 86.07 | 7/8 | S | 0.70→0.85 |
| hero-19 | le-son-lao-mau | Lê Sơn Lão Mẫu | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 74830 | 0.336 | 1646 | 2053 | 0.079 | 82.37 | 11/6 | S | 0.70→0.85 |
| hero-20 | nam-cuc-tien-ong | Nam Cực Tiên Ông | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn | 49600 | 0.163 | 1450 | 2220 | 0.203 | 36.02 | 352/301 | C | 0.70→0.70 |
| hero-21 | thien-bong-nguyen-soai | Thiên Bồng Nguyên Soái | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 49600 | 0.199 | 1812 | 1861 | 0.495 | 44.01 | 279/170 | C | 1.00→1.00 |
| hero-22 | bien-dai-tien | Biện Đại Tiên | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 57670 | 1.654 | 5799 | 5355 | 1.013 | 92.13 | 2/2 | S | 1.00→1.00 |
| hero-23 | dien-tieu-tien | Điền Tiểu Tiên | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 54640 | 1.588 | 5788 | 5350 | 0.820 | 91.84 | 4/4 | S | 1.00→1.00 |
| hero-24 | ly-thuong-tien | Lý Thượng Tiên | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 63610 | 1.768 | 5787 | 5350 | 1.291 | 96.34 | 1/1 | S | 0.85→0.85 |
| hero-25 | thai-thuong-lao-quan | Thái Thượng Lão Quân | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn | 49570 | 0.162 | 1443 | 2208 | 0.187 | 34.93 | 363/323 | C | 0.70→0.70 |
| hero-26 | thai-tieu-tien | Thái Tiểu Tiên | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 54610 | 1.588 | 5787 | 5350 | 0.884 | 91.74 | 5/5 | S | 0.85→0.85 |
| hero-27 | tien-dai-tien | Tiền Đại Tiên | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 59110 | 1.674 | 5779 | 5346 | 1.131 | 92.02 | 3/3 | S | 0.85→0.85 |
| hero-28 | ba-trieu | Bà Triệu | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 68650 | 0.302 | 1873 | 1560 | 0.163 | 84.90 | 8/12 | S | 0.70→0.85 |
| hero-29 | ba-trung | Bà Trưng | Chân nhân | Nội chính | Nông nghiệp | Đao thuẫn, Cung tiễn | 69400 | 0.340 | 1932 | 1611 | 0.169 | 86.91 | 6/7 | S | 0.70→0.85 |
| hero-30 | bach-giam | Bách Giám | Giáp sĩ | Quân sự | Thủ thành | Đao thuẫn | 52510 | 0.249 | 2171 | 943 | 0.326 | 70.56 | 83/61 | A | 0.85→0.85 |
| hero-31 | cau-mang | Câu Mang | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 63190 | 0.258 | 1721 | 1336 | 0.139 | 71.90 | 65/44 | A | 0.70→0.85 |
| hero-32 | chuc-cuu-am | Chúc Cửu Âm | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 63490 | 0.258 | 1707 | 1355 | 0.136 | 72.00 | 63/39 | A | 0.70→0.85 |
| hero-33 | chuc-dung | Chúc Dung | Chân nhân | Nội chính | Nông nghiệp | Đao thuẫn, Cung tiễn | 62350 | 0.249 | 1677 | 1280 | 0.135 | 68.21 | 98/82 | A | 0.70→0.85 |
| hero-34 | chung-quy | Chung Quỳ | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn | 48910 | 0.136 | 1211 | 1657 | 0.149 | 23.03 | 459/398 | C | 0.70→0.70 |
| hero-35 | cong-cong | Cộng Công | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 62710 | 0.257 | 1728 | 1305 | 0.141 | 71.48 | 69/58 | A | 0.70→0.85 |
| hero-36 | cuong-luong | Cường Lương | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 63670 | 0.261 | 1721 | 1367 | 0.137 | 73.52 | 45/26 | S | 0.70→0.85 |
| hero-37 | de-giang | Đế Giang | Chân nhân | Nội chính | Nông nghiệp | Đao thuẫn, Cung tiễn | 63250 | 0.255 | 1689 | 1340 | 0.134 | 70.93 | 79/52 | A | 0.70→0.85 |
| hero-38 | hap-tu | Hấp Tư | Chân nhân | Nội chính | Nông nghiệp | Đao thuẫn, Cung tiễn | 63520 | 0.261 | 1731 | 1358 | 0.138 | 73.25 | 47/28 | S | 0.70→0.85 |
| hero-39 | hau-tho | Hậu Thổ | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 62650 | 0.247 | 1641 | 1299 | 0.129 | 67.41 | 103/89 | A | 0.70→0.85 |
| hero-40 | ho-xuan-huong | Hồ Xuân Hương | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn | 53290 | 0.166 | 1289 | 2032 | 0.229 | 60.53 | 153/161 | B | 0.70→0.70 |
| hero-41 | huyen-minh | Huyền Minh | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 63490 | 0.258 | 1707 | 1356 | 0.136 | 72.03 | 61/36 | A | 0.70→0.85 |
| hero-42 | hung-dao-vuong | Hưng Đạo Vương | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 53410 | 0.268 | 2311 | 1057 | 0.400 | 80.12 | 24/23 | S | 1.00→1.00 |
| hero-43 | khong-tuyen | Khổng Tuyên | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 66130 | 0.261 | 1596 | 1443 | 0.066 | 73.95 | 44/56 | S | 0.70→0.85 |
| hero-44 | long-khanh | Long Khanh | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 53200 | 0.264 | 2281 | 1020 | 0.401 | 78.90 | 28/37 | S | 1.00→1.00 |
| hero-45 | lu-nhac | Lữ Nhạc | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn | 51910 | 0.147 | 1176 | 1803 | 0.177 | 37.61 | 334/225 | C | 0.70→0.70 |
| hero-46 | nhuc-thu | Nhục Thu | Chân nhân | Nội chính | Nông nghiệp | Đao thuẫn, Cung tiễn | 62710 | 0.248 | 1646 | 1303 | 0.130 | 67.93 | 99/83 | A | 0.70→0.85 |
| hero-47 | thanh-giong | Thánh Gióng | Giáp sĩ | Thủ thành | Quân sự | Kỵ binh | 53350 | 0.271 | 2337 | 1061 | 0.406 | 80.27 | 23/18 | S | 1.00→1.00 |
| hero-48 | thien-hao | Thiên Hạo | Chân nhân | Nội chính | Nông nghiệp | Đao thuẫn, Cung tiễn | 62830 | 0.250 | 1657 | 1313 | 0.131 | 68.87 | 95/75 | A | 0.70→0.85 |
| hero-49 | van-tieu-tien-tu | Vân Tiêu Tiên Tử | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn | 53380 | 0.168 | 1306 | 2059 | 0.232 | 61.16 | 145/155 | B | 0.70→0.70 |
| hero-50 | vien-hong | Viên Hồng | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 53860 | 0.285 | 2451 | 1117 | 0.425 | 82.48 | 10/9 | S | 1.00→1.00 |
| hero-51 | xa-ty-thi | Xa Tỷ Thi | Chân nhân | Nội chính | Nông nghiệp | Đao thuẫn, Cung tiễn | 64180 | 0.259 | 1676 | 1402 | 0.129 | 72.87 | 54/29 | A | 0.70→0.85 |
| hero-52 | con-bang | Côn Bằng | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51910 | 0.240 | 2107 | 1047 | 0.327 | 55.28 | 200/95 | B | 1.00→1.00 |
| hero-53 | de-tuan | Đế Tuấn | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 51610 | 0.236 | 2076 | 995 | 0.319 | 49.01 | 241/147 | B | 0.85→0.85 |
| hero-54 | thai-nhat | Thái Nhất | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51400 | 0.238 | 2106 | 963 | 0.323 | 46.02 | 262/173 | C | 1.00→1.00 |
| hero-55 | bien-thanh-vuong-tat | Biện Thành Vương Tất | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 64030 | 0.261 | 1705 | 1483 | 0.148 | 76.02 | 33/21 | S | 0.70→0.85 |
| hero-56 | binh-dang-vuong-luc | Bình Đẳng Vương Lục | Chân nhân | Nội chính | Nông nghiệp | Đao thuẫn, Cung tiễn | 63700 | 0.254 | 1655 | 1350 | 0.136 | 71.47 | 71/70 | A | 0.70→0.85 |
| hero-57 | chuyen-luan-vuong-tiet | Chuyển Luân Vương Tiết | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 64390 | 0.253 | 1611 | 1441 | 0.130 | 72.49 | 57/51 | A | 0.70→0.85 |
| hero-58 | cu-luu-ton | Cụ Lưu Tôn | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn | 52150 | 0.154 | 1230 | 1920 | 0.201 | 48.84 | 242/191 | C | 0.70→0.70 |
| hero-59 | diem-la-thien-tu-bao | Diêm La Thiên Tử Bao | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 64210 | 0.251 | 1596 | 1429 | 0.129 | 70.92 | 80/66 | A | 0.70→0.85 |
| hero-60 | dao-hanh-thien-ton | Đạo Hạnh Thiên Tôn | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn | 52180 | 0.154 | 1232 | 1923 | 0.202 | 50.03 | 237/181 | B | 0.70→0.70 |
| hero-61 | do-thi-vuong-hoang | Đô Thị Vương Hoàng | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 63610 | 0.252 | 1641 | 1484 | 0.143 | 72.97 | 51/42 | A | 0.70→0.85 |
| hero-62 | hao-dinh-tieu-do | Hạo Đình Tiêu Độ | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52030 | 0.241 | 2114 | 952 | 0.324 | 56.90 | 181/120 | B | 1.00→1.00 |
| hero-63 | hoang-long-chan-nhan | Hoàng Long Chân Nhân | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn | 52120 | 0.152 | 1219 | 1900 | 0.199 | 46.76 | 258/207 | C | 0.70→0.70 |
| hero-64 | linh-bao-dai-phap-su | Linh Bảo Đại Pháp Sư | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn | 51910 | 0.148 | 1185 | 1846 | 0.193 | 38.54 | 326/245 | C | 0.70→0.70 |
| hero-65 | ngoc-dinh-chan-nhan | Ngọc Đỉnh Chân Nhân | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn | 52120 | 0.154 | 1232 | 1921 | 0.201 | 47.98 | 247/174 | C | 0.70→0.70 |
| hero-66 | ngu-quan-vuong-lu | Ngũ Quan Vương Lữ | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 63880 | 0.249 | 1603 | 1422 | 0.132 | 70.47 | 84/69 | A | 0.70→0.85 |
| hero-67 | nguyen-tai-khong-thang | Nguyên Tái Khổng Thăng | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 52240 | 0.248 | 2175 | 979 | 0.336 | 66.68 | 110/72 | A | 0.85→0.85 |
| hero-68 | pho-hien-chan-nhan | Phổ Hiền Chân Nhân | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn | 52030 | 0.151 | 1212 | 1887 | 0.197 | 43.44 | 285/212 | C | 0.70→0.70 |
| hero-69 | quang-thanh-tu | Quảng Thành Tử | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn | 52060 | 0.152 | 1215 | 1895 | 0.198 | 44.63 | 274/210 | C | 0.70→0.70 |
| hero-70 | so-giang-vuong-lich | Sở Giang Vương Lịch | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 64090 | 0.251 | 1607 | 1485 | 0.135 | 72.82 | 55/46 | A | 0.70→0.85 |
| hero-71 | tan-quang-vuong-tuong | Tần Quảng Vương Tưởng | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 63670 | 0.244 | 1558 | 1443 | 0.129 | 68.42 | 97/81 | A | 0.70→0.85 |
| hero-72 | thai-at-chan-nhan | Thái Ất Chân Nhân | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn | 51970 | 0.150 | 1201 | 1868 | 0.195 | 41.01 | 305/227 | C | 0.70→0.70 |
| hero-73 | thai-hoang-hoang-tang | Thái Hoàng Hoàng Tăng | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52240 | 0.248 | 2172 | 978 | 0.335 | 66.55 | 113/77 | A | 1.00→1.00 |
| hero-74 | thai-son-vuong-dong | Thái Sơn Vương Đổng | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 63370 | 0.247 | 1600 | 1452 | 0.137 | 69.62 | 90/68 | A | 0.70→0.85 |
| hero-75 | thanh-hu-dao-duc-chan-quan | Thanh Hư Đạo Đức Chân Quân | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn | 52120 | 0.153 | 1225 | 1908 | 0.200 | 47.25 | 255/196 | C | 0.70→0.70 |
| hero-76 | tong-de-vuong-du | Tống Đế Vương Dư | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 64420 | 0.260 | 1678 | 1477 | 0.142 | 75.63 | 35/27 | S | 0.70→0.85 |
| hero-77 | tu-hang-dao-nhan | Từ Hàng Đạo Nhân | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn | 51910 | 0.148 | 1189 | 1854 | 0.194 | 38.85 | 323/237 | C | 0.70→0.70 |
| hero-78 | van-thu-quang-phap-thien-ton | Văn Thù Quảng Pháp Thiên Tôn | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn | 52120 | 0.153 | 1231 | 1919 | 0.201 | 47.73 | 248/185 | C | 0.70→0.70 |
| hero-79 | vi-ho | Vi Hộ | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52000 | 0.239 | 2092 | 1048 | 0.328 | 57.14 | 176/76 | B | 1.00→1.00 |
| hero-80 | vo-dang-thanh-mau | Vô Đang Thánh Mẫu | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn | 53230 | 0.163 | 1267 | 2052 | 0.226 | 60.15 | 158/166 | B | 0.70→0.70 |
| hero-81 | vu-duc-tien | Vũ Dực Tiên | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 53290 | 0.275 | 2383 | 1089 | 0.416 | 80.55 | 21/14 | S | 0.85→0.85 |
| hero-82 | xa-loi-phat | Xá Lợi Phất | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn | 51790 | 0.150 | 1209 | 1931 | 0.201 | 39.11 | 322/229 | C | 0.70→0.70 |
| hero-83 | xich-minh-hoa-duong | Xích Minh Hòa Dương | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 52420 | 0.255 | 2227 | 1002 | 0.345 | 73.40 | 46/31 | S | 0.85→0.85 |
| hero-84 | xich-tinh-tu | Xích Tinh Tử | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn | 52090 | 0.152 | 1221 | 1905 | 0.199 | 45.95 | 263/202 | C | 0.70→0.70 |
| hero-85 | banh-to-tho | Bành Tổ Thọ | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 53110 | 0.259 | 2236 | 972 | 0.387 | 77.34 | 31/62 | S | 1.00→1.00 |
| hero-86 | dieu-minh-tong-phieu | Diệu Minh Tông Phiêu | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52000 | 0.241 | 2114 | 947 | 0.330 | 56.13 | 188/129 | B | 1.00→1.00 |
| hero-87 | dai-minh-ngoc-hoan | Đại Minh Ngọc Hoàn | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52390 | 0.255 | 2230 | 998 | 0.351 | 73.04 | 49/35 | A | 1.00→1.00 |
| hero-88 | dat-ky | Đát Kỷ | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 63010 | 0.246 | 1613 | 1500 | 0.142 | 70.96 | 78/67 | A | 0.70→0.85 |
| hero-89 | dang-cuu-cong | Đặng Cửu Công | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 53470 | 0.257 | 2191 | 932 | 0.335 | 75.20 | 38/33 | S | 1.00→1.00 |
| hero-90 | dia-linh-thanh-mau | Địa Linh Thánh Mẫu | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn | 53350 | 0.165 | 1283 | 2066 | 0.229 | 60.74 | 152/157 | B | 0.70→0.70 |
| hero-91 | hien-dinh-cuc-phong | Hiển Định Cực Phong | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 52030 | 0.242 | 2117 | 948 | 0.330 | 57.35 | 173/127 | B | 0.85→0.85 |
| hero-92 | hoang-thien-hoa | Hoàng Thiên Hóa | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 53500 | 0.276 | 2378 | 1030 | 0.409 | 80.87 | 19/16 | S | 1.00→1.00 |
| hero-93 | huyen-minh-cung-hoa | Huyền Minh Cung Hoa | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52330 | 0.253 | 2211 | 990 | 0.348 | 70.79 | 81/49 | A | 1.00→1.00 |
| hero-94 | huyen-thai-binh-duc | Huyền Thai Bình Dục | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52150 | 0.246 | 2157 | 966 | 0.338 | 63.18 | 130/102 | B | 1.00→1.00 |
| hero-95 | ngo-long | Ngô Long | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 53800 | 0.281 | 2417 | 1043 | 0.418 | 81.73 | 14/11 | S | 1.00→1.00 |
| hero-96 | phong-canh-nguyen | Phòng Cảnh Nguyên | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 67600 | 0.290 | 1825 | 1590 | 0.161 | 84.15 | 9/15 | S | 0.70→0.85 |
| hero-97 | thai-an-hoang-nhai | Thái An Hoàng Nhai | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52300 | 0.252 | 2199 | 985 | 0.346 | 69.50 | 92/65 | A | 1.00→1.00 |
| hero-98 | thai-to-tu-lac | Thái Tố Tú Lạc | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 52150 | 0.246 | 2156 | 966 | 0.337 | 63.10 | 131/103 | B | 0.85→0.85 |
| hero-99 | thai-van-han-sung | Thái Văn Hàn Sủng | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52300 | 0.252 | 2204 | 987 | 0.346 | 69.88 | 89/57 | A | 1.00→1.00 |
| hero-100 | thanh-minh-ha-dong | Thanh Minh Hà Đồng | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52090 | 0.244 | 2141 | 959 | 0.335 | 60.20 | 157/110 | B | 1.00→1.00 |
| hero-101 | thuy-hoang-hieu-mang | Thủy Hoàng Hiếu Mang | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 52390 | 0.255 | 2228 | 998 | 0.351 | 72.97 | 50/38 | A | 0.85→0.85 |
| hero-102 | thuong-hao | Thường Hạo | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 67030 | 0.282 | 1765 | 1546 | 0.155 | 81.99 | 13/30 | S | 0.70→0.85 |
| hero-103 | truc-lac-hoang-gia | Trúc Lạc Hoàng Già | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52150 | 0.246 | 2158 | 966 | 0.338 | 63.21 | 129/97 | B | 1.00→1.00 |
| hero-104 | uyen-thong-vien-dong | Uyên Thông Viên Động | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52120 | 0.245 | 2148 | 962 | 0.336 | 61.51 | 141/106 | B | 1.00→1.00 |
| hero-105 | vuong-bien | Vương Biến | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 64780 | 0.249 | 1558 | 1563 | 0.134 | 74.48 | 41/34 | S | 0.70→0.85 |
| hero-106 | dieu-ban | Diêu Bân | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 63730 | 0.237 | 1476 | 1492 | 0.127 | 67.90 | 100/92 | A | 0.70→0.85 |
| hero-107 | hoang-thien-tuong | Hoàng Thiên Tường | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52390 | 0.239 | 2064 | 968 | 0.329 | 65.74 | 118/107 | A | 1.00→1.00 |
| hero-108 | hu-minh-linh-dieu | Hư Minh Linh Diệu | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52150 | 0.247 | 2164 | 969 | 0.340 | 63.87 | 125/90 | B | 1.00→1.00 |
| hero-109 | hu-vo-ngoc-hanh | Hư Vô Ngọc Hành | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52270 | 0.252 | 2200 | 985 | 0.347 | 68.99 | 94/60 | A | 1.00→1.00 |
| hero-110 | kim-quang-thanh-mau | Kim Quang Thánh Mẫu | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 63640 | 0.236 | 1475 | 1502 | 0.127 | 67.69 | 101/85 | A | 0.70→0.85 |
| hero-111 | long-bien-pham-do | Long Biến Phạm Độ | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52210 | 0.249 | 2182 | 977 | 0.344 | 66.66 | 111/73 | A | 1.00→1.00 |
| hero-112 | ma-le-hai | Ma Lễ Hải | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 67360 | 0.284 | 1772 | 1490 | 0.158 | 81.20 | 17/22 | S | 0.70→0.85 |
| hero-113 | ma-le-hong | Ma Lễ Hồng | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 53560 | 0.270 | 2316 | 1041 | 0.402 | 80.62 | 20/20 | S | 0.85→0.85 |
| hero-114 | ma-le-thanh | Ma Lễ Thanh | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 53560 | 0.271 | 2325 | 1052 | 0.406 | 80.92 | 18/17 | S | 1.00→1.00 |
| hero-115 | ma-le-tho | Ma Lễ Thọ | Chân nhân | Nội chính | Nông nghiệp | Đao thuẫn, Cung tiễn | 67030 | 0.279 | 1738 | 1489 | 0.156 | 79.98 | 25/32 | S | 0.70→0.85 |
| hero-116 | nguyen-minh-van-cu | Nguyên Minh Văn Cử | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52330 | 0.254 | 2219 | 993 | 0.350 | 71.17 | 72/41 | A | 1.00→1.00 |
| hero-117 | nu-mi | Nữ Mị | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51730 | 0.243 | 2148 | 932 | 0.337 | 51.99 | 227/135 | B | 1.00→1.00 |
| hero-118 | phap-gioi | Pháp Giới | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 67270 | 0.283 | 1764 | 1518 | 0.157 | 81.48 | 15/24 | S | 0.70→0.85 |
| hero-119 | phong-ba | Phong Bá | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52120 | 0.246 | 2159 | 967 | 0.339 | 62.47 | 132/93 | B | 1.00→1.00 |
| hero-120 | tat-dung | Tát Dũng | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn | 48670 | 0.064 | 500 | 808 | 0.081 | 0.55 | 482/482 | C | 0.70→0.70 |
| hero-121 | thai-cuc-binh-duc | Thái Cực Bình Dục | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51970 | 0.241 | 2114 | 947 | 0.331 | 55.41 | 197/128 | B | 1.00→1.00 |
| hero-122 | thai-cuc-mong-e | Thái Cực Mông Ế | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 52300 | 0.252 | 2205 | 987 | 0.348 | 70.02 | 87/53 | A | 0.85→0.85 |
| hero-123 | thai-hoan-cuc-dieu | Thái Hoán Cực Diêu | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51910 | 0.239 | 2092 | 937 | 0.327 | 53.18 | 217/146 | B | 1.00→1.00 |
| hero-124 | thai-hoang-ong-trong | Thái Hoàng Ông Trọng | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52000 | 0.242 | 2119 | 949 | 0.332 | 56.63 | 184/121 | B | 1.00→1.00 |
| hero-125 | thai-hu-vo-thuong | Thái Hư Vô Thượng | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52000 | 0.242 | 2123 | 951 | 0.333 | 56.90 | 182/116 | B | 1.00→1.00 |
| hero-126 | thai-thich-ngoc-long | Thái Thích Ngọc Long | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52300 | 0.252 | 2205 | 987 | 0.348 | 70.02 | 88/54 | A | 1.00→1.00 |
| hero-127 | that-dieu-ma-di | Thất Diệu Ma Di | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52180 | 0.248 | 2172 | 973 | 0.342 | 65.32 | 121/80 | B | 1.00→1.00 |
| hero-128 | thien-minh-cung-khanh | Thiên Minh Cung Khánh | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52120 | 0.246 | 2154 | 965 | 0.339 | 61.93 | 136/98 | B | 1.00→1.00 |
| hero-129 | thuyet-minh-doan-tinh | Thuyết Minh Đoan Tĩnh | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52180 | 0.248 | 2173 | 973 | 0.342 | 65.36 | 120/79 | A | 1.00→1.00 |
| hero-130 | thuong-diep-vien-lac | Thượng Điệp Viên Lạc | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 52330 | 0.254 | 2216 | 992 | 0.350 | 71.06 | 77/45 | A | 0.85→0.85 |
| hero-131 | ton-luong | Tôn Lương | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 63610 | 0.235 | 1467 | 1484 | 0.126 | 66.60 | 112/101 | A | 0.70→0.85 |
| hero-132 | vo-cuc-uan-the | Vô Cực Uẩn Thệ | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 51910 | 0.239 | 2089 | 936 | 0.327 | 52.91 | 219/149 | B | 0.85→0.85 |
| hero-133 | vo-tu-giang-du | Vô Tư Giang Du | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 51910 | 0.239 | 2094 | 938 | 0.328 | 53.31 | 215/144 | B | 0.85→0.85 |
| hero-134 | a-na-luat | A Na Luật | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn | 51820 | 0.153 | 1239 | 1930 | 0.211 | 41.39 | 300/224 | C | 0.70→0.70 |
| hero-135 | a-nan-da | A Nan Đà | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn | 52000 | 0.150 | 1202 | 1855 | 0.200 | 42.07 | 294/248 | C | 0.70→0.70 |
| hero-136 | bien-thi | Biến Thị | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn | 52120 | 0.146 | 1158 | 1908 | 0.197 | 44.24 | 276/239 | C | 0.70→0.70 |
| hero-137 | ca-chien-dien | Ca Chiên Diên | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn | 51580 | 0.146 | 1182 | 1921 | 0.205 | 34.85 | 364/271 | C | 0.70→0.70 |
| hero-138 | dieu-nhan | Diệu Nhãn | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn | 52600 | 0.152 | 1193 | 1980 | 0.202 | 56.21 | 187/177 | B | 0.70→0.70 |
| hero-139 | dieu-than | Diệu Thán | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn | 51550 | 0.144 | 1167 | 1879 | 0.200 | 32.88 | 383/304 | C | 0.70→0.70 |
| hero-140 | dai-ca-diep | Đại Ca Diếp | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn | 51490 | 0.150 | 1228 | 1890 | 0.210 | 35.44 | 360/268 | C | 0.70→0.70 |
| hero-141 | dong-toan | Đổng Toàn | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 64150 | 0.241 | 1509 | 1519 | 0.131 | 70.43 | 85/63 | A | 0.70→0.85 |
| hero-142 | han-bien | Hàn Biến | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 64210 | 0.250 | 1591 | 1439 | 0.137 | 71.56 | 67/59 | A | 0.70→0.85 |
| hero-143 | han-thang | Hàn Thăng | Chân nhân | Nội chính | Nông nghiệp | Đao thuẫn, Cung tiễn | 63520 | 0.241 | 1537 | 1392 | 0.132 | 66.80 | 107/100 | A | 0.70→0.85 |
| hero-144 | hoa-linh-thanh-mau | Hỏa Linh Thánh Mẫu | Chân nhân | Nội chính | Nông nghiệp | Đao thuẫn, Cung tiễn | 66760 | 0.278 | 1744 | 1443 | 0.154 | 78.70 | 29/40 | S | 0.70→0.85 |
| hero-145 | kim-tra | Kim Tra | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52060 | 0.236 | 2053 | 1000 | 0.324 | 57.29 | 174/96 | B | 1.00→1.00 |
| hero-146 | la-hau-la | La Hầu La | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn | 51520 | 0.142 | 1139 | 1900 | 0.198 | 31.70 | 395/310 | C | 0.70→0.70 |
| hero-147 | loi-am | Lôi Âm | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn | 52150 | 0.146 | 1150 | 1909 | 0.195 | 44.97 | 270/241 | C | 0.70→0.70 |
| hero-148 | luu-phu | Lưu Phủ | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn | 52240 | 0.150 | 1194 | 1963 | 0.205 | 50.60 | 235/193 | B | 0.70→0.70 |
| hero-149 | ly-duc | Lý Đức | Chân nhân | Nội chính | Nông nghiệp | Đao thuẫn, Cung tiễn | 63940 | 0.250 | 1602 | 1421 | 0.139 | 71.17 | 73/64 | A | 0.70→0.85 |
| hero-150 | ma-dieu | Ma Diệu | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn | 52270 | 0.145 | 1135 | 1888 | 0.191 | 47.09 | 256/247 | C | 0.70→0.70 |
| hero-151 | moc-tra | Mộc Tra | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 52090 | 0.237 | 2067 | 1006 | 0.326 | 58.66 | 162/86 | B | 0.85→0.85 |
| hero-152 | muc-kien-lien | Mục Kiền Liên | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn | 52360 | 0.147 | 1150 | 1982 | 0.199 | 50.68 | 232/211 | B | 0.70→0.70 |
| hero-153 | my-am | Mỹ Âm | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn | 51760 | 0.146 | 1178 | 1847 | 0.198 | 35.97 | 353/285 | C | 0.70→0.70 |
| hero-154 | ngao-nhuan | Ngao Nhuận | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 62290 | 0.238 | 1563 | 1436 | 0.143 | 66.48 | 114/84 | A | 0.70→0.85 |
| hero-155 | nhan-am | Nhân Âm | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn | 51430 | 0.146 | 1188 | 1923 | 0.207 | 33.20 | 380/279 | C | 0.70→0.70 |
| hero-156 | pham-am | Phạm Âm | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn | 52210 | 0.150 | 1189 | 1850 | 0.197 | 47.58 | 250/238 | C | 0.70→0.70 |
| hero-157 | pham-huong | Phạm Hưởng | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn | 51670 | 0.145 | 1173 | 1928 | 0.203 | 35.74 | 359/263 | C | 0.70→0.70 |
| hero-158 | phat-no | Phật Nô | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn | 52360 | 0.147 | 1158 | 1873 | 0.193 | 49.58 | 239/236 | B | 0.70→0.70 |
| hero-159 | phu-lau-na | Phú Lâu Na | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn | 52480 | 0.149 | 1169 | 2012 | 0.202 | 54.28 | 208/189 | B | 0.70→0.70 |
| hero-160 | quang-muc | Quảng Mục | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn | 52060 | 0.149 | 1194 | 1875 | 0.200 | 43.56 | 283/240 | C | 0.70→0.70 |
| hero-161 | quynh-tieu-tien-tu | Quỳnh Tiêu Tiên Tử | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 53500 | 0.273 | 2348 | 1028 | 0.404 | 80.54 | 22/19 | S | 1.00→1.00 |
| hero-162 | sung-hac-ho | Sùng Hắc Hổ | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 52930 | 0.242 | 2074 | 872 | 0.313 | 67.53 | 102/94 | A | 0.85→0.85 |
| hero-163 | su-tu | Sư Tử | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn | 51760 | 0.148 | 1195 | 1906 | 0.204 | 38.10 | 329/251 | C | 0.70→0.70 |
| hero-164 | than-dieu | Thán Diệu | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn | 52360 | 0.156 | 1242 | 1939 | 0.208 | 54.69 | 204/183 | B | 0.70→0.70 |
| hero-165 | than-my | Thán Mỹ | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn | 52390 | 0.153 | 1211 | 1935 | 0.203 | 54.26 | 209/200 | B | 0.70→0.70 |
| hero-166 | thien-co | Thiên Cổ | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn | 52420 | 0.155 | 1236 | 1943 | 0.207 | 55.94 | 189/180 | B | 0.70→0.70 |
| hero-167 | tran-ky | Trần Kỳ | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 53050 | 0.250 | 2146 | 986 | 0.341 | 74.09 | 42/43 | S | 1.00→1.00 |
| hero-168 | triet-thi | Triệt Thị | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn | 52030 | 0.144 | 1135 | 1898 | 0.194 | 40.32 | 308/264 | C | 0.70→0.70 |
| hero-169 | triet-thinh | Triệt Thính | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn | 52510 | 0.151 | 1184 | 1985 | 0.202 | 55.36 | 198/192 | B | 0.70→0.70 |
| hero-170 | trinh-luan | Trịnh Luân | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 52690 | 0.238 | 2040 | 939 | 0.322 | 67.24 | 104/105 | A | 0.85→0.85 |
| hero-171 | truong-thieu | Trương Thiệu | Chân nhân | Nội chính | Nông nghiệp | Đao thuẫn, Cung tiễn | 64390 | 0.245 | 1528 | 1536 | 0.133 | 72.22 | 59/47 | A | 0.70→0.85 |
| hero-172 | tu-bo-de | Tu Bồ Đề | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn | 51280 | 0.144 | 1170 | 1914 | 0.205 | 30.91 | 404/319 | C | 0.70→0.70 |
| hero-173 | tung-duc | Tụng Đức | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn | 52390 | 0.144 | 1125 | 1873 | 0.188 | 49.12 | 240/250 | B | 0.70→0.70 |
| hero-174 | ung-long | Ứng Long | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn | 51910 | 0.144 | 1147 | 1871 | 0.195 | 37.47 | 336/276 | C | 0.70→0.70 |
| hero-175 | uu-ba-ly | Ưu Ba Ly | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn | 51670 | 0.147 | 1189 | 1845 | 0.200 | 35.18 | 362/286 | C | 0.70→0.70 |
| hero-176 | vien-giac | Viên Giác | Chân nhân | Nội chính | Nông nghiệp | Đao thuẫn, Cung tiễn | 64300 | 0.243 | 1522 | 1530 | 0.132 | 71.56 | 68/55 | A | 0.70→0.85 |
| hero-177 | vu-cat | Vũ Cát | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 53410 | 0.261 | 2239 | 996 | 0.390 | 79.14 | 27/48 | S | 1.00→1.00 |
| hero-178 | vu-su | Vũ Sư | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn | 52360 | 0.150 | 1184 | 1963 | 0.202 | 52.06 | 226/206 | B | 0.70→0.70 |
| hero-179 | ba-ap-khao | Bá Ấp Khảo | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn | 51430 | 0.129 | 1016 | 1698 | 0.163 | 19.41 | 474/458 | C | 0.70→0.70 |
| hero-180 | bach-le | Bách Lễ | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 62500 | 0.221 | 1383 | 1410 | 0.120 | 60.50 | 154/133 | B | 0.70→0.70 |
| hero-181 | bang-hong | Bàng Hồng | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn | 51490 | 0.135 | 1077 | 1779 | 0.184 | 27.05 | 435/368 | C | 0.70→0.70 |
| hero-182 | cao-ke-nang | Cao Kế Năng | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn | 51520 | 0.144 | 1157 | 1747 | 0.191 | 30.90 | 405/332 | C | 0.70→0.70 |
| hero-183 | cat-lap | Cát Lập | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52030 | 0.217 | 1869 | 893 | 0.295 | 48.84 | 243/252 | C | 1.00→1.00 |
| hero-184 | du-hoa-long | Dư Hóa Long | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 52150 | 0.224 | 1926 | 838 | 0.297 | 52.33 | 224/231 | B | 0.85→0.85 |
| hero-185 | du-khanh | Dư Khánh | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52090 | 0.218 | 1882 | 898 | 0.297 | 51.50 | 229/232 | B | 1.00→1.00 |
| hero-186 | dai-le | Đái Lễ | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn | 51100 | 0.136 | 1098 | 1721 | 0.182 | 24.82 | 456/412 | C | 0.70→0.70 |
| hero-187 | hoang-canh | Hoàng Canh | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52360 | 0.228 | 1963 | 935 | 0.312 | 61.47 | 142/140 | B | 1.00→1.00 |
| hero-188 | kim-dai-thang | Kim Đại Thăng | Chân nhân | Nông nghiệp | Nội chính | Trường kích, Kỵ binh | 60280 | 0.211 | 1396 | 1437 | 0.139 | 57.47 | 171/142 | B | 0.70→0.70 |
| hero-189 | kim-to | Kim Tố | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52000 | 0.216 | 1861 | 889 | 0.293 | 47.49 | 251/270 | C | 1.00→1.00 |
| hero-190 | long-thanh | Long Thành | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 64810 | 0.256 | 1618 | 1303 | 0.143 | 72.90 | 53/114 | A | 0.70→0.85 |
| hero-191 | tat-cuong | Tát Cường | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 52840 | 0.101 | 661 | 515 | 0.054 | 25.53 | 449/299 | C | 0.70→0.70 |
| hero-192 | thoi-anh | Thôi Anh | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52390 | 0.229 | 1967 | 904 | 0.306 | 61.66 | 140/145 | B | 1.00→1.00 |
| hero-193 | tuong-hung | Tưởng Hùng | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 52000 | 0.215 | 1856 | 855 | 0.285 | 45.64 | 265/291 | C | 0.85→0.85 |
| hero-194 | van-sinh | Văn Sính | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 52000 | 0.215 | 1853 | 854 | 0.285 | 45.41 | 268/306 | C | 0.85→0.85 |
| hero-195 | cao-chan | Cao Chấn | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51130 | 0.211 | 1858 | 925 | 0.302 | 36.84 | 344/342 | C | 1.00→1.00 |
| hero-196 | cao-giac | Cao Giác | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn | 51640 | 0.138 | 1092 | 1772 | 0.185 | 30.32 | 411/346 | C | 0.70→0.70 |
| hero-197 | cao-lan-anh | Cao Lan Anh | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 50890 | 0.202 | 1777 | 933 | 0.287 | 31.56 | 397/373 | C | 1.00→1.00 |
| hero-198 | cao-the-can | Cao Thể Càn | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51430 | 0.215 | 1884 | 906 | 0.301 | 39.73 | 319/294 | C | 1.00→1.00 |
| hero-199 | co-tong | Cố Tông | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 65380 | 0.260 | 1627 | 1417 | 0.147 | 75.17 | 39/87 | S | 0.70→0.85 |
| hero-200 | co-thuc-khon | Cơ Thúc Khôn | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51760 | 0.212 | 1834 | 861 | 0.290 | 40.29 | 309/348 | C | 1.00→1.00 |
| hero-201 | du-tri | Dư Tri | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52720 | 0.247 | 2134 | 924 | 0.365 | 71.82 | 66/122 | A | 1.00→1.00 |
| hero-202 | duong-sam | Dương Sâm | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51370 | 0.214 | 1872 | 900 | 0.299 | 38.10 | 330/318 | C | 1.00→1.00 |
| hero-203 | dong-trung | Đổng Trung | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51760 | 0.216 | 1878 | 838 | 0.293 | 41.56 | 296/327 | C | 1.00→1.00 |
| hero-204 | khao-cach | Khảo Cách | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 66070 | 0.267 | 1659 | 1393 | 0.145 | 76.14 | 32/74 | S | 0.70→0.85 |
| hero-205 | lo-tu-duc | Lỗ Tu Đức | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 52450 | 0.244 | 2119 | 952 | 0.366 | 69.57 | 91/137 | A | 0.85→0.85 |
| hero-206 | luu-hoan | Lưu Hoàn | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 51220 | 0.211 | 1851 | 936 | 0.300 | 36.85 | 343/334 | C | 0.85→0.85 |
| hero-207 | ly-hung-ba | Lý Hưng Bá | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 51250 | 0.209 | 1830 | 881 | 0.291 | 34.45 | 368/371 | C | 0.85→0.85 |
| hero-208 | ly-toai | Lý Toại | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn | 52180 | 0.144 | 1127 | 1756 | 0.199 | 44.13 | 278/345 | C | 0.70→0.70 |
| hero-209 | ngao-kham | Ngao Khâm | Chân nhân | Nông nghiệp | Nội chính | Trường kích, Kỵ binh | 60340 | 0.211 | 1396 | 1281 | 0.129 | 55.56 | 194/184 | B | 0.70→0.70 |
| hero-210 | ngao-quang | Ngao Quang | Chân nhân | Nông nghiệp | Nội chính | Trường kích, Kỵ binh | 60610 | 0.215 | 1417 | 1299 | 0.130 | 57.58 | 170/158 | B | 0.70→0.70 |
| hero-211 | ngao-thuan | Ngao Thuận | Chân nhân | Nông nghiệp | Nội chính | Trường kích, Kỵ binh | 60310 | 0.211 | 1393 | 1279 | 0.129 | 55.07 | 202/194 | B | 0.70→0.70 |
| hero-212 | quach-than | Quách Thần | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51820 | 0.218 | 1894 | 845 | 0.296 | 43.45 | 284/297 | C | 1.00→1.00 |
| hero-213 | quan-ban | Quan Bân | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52810 | 0.243 | 2091 | 998 | 0.365 | 72.16 | 60/113 | A | 1.00→1.00 |
| hero-214 | tho-hanh-ton | Thổ Hành Tôn | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn | 51040 | 0.140 | 1141 | 1570 | 0.182 | 25.91 | 444/442 | C | 0.70→0.70 |
| hero-215 | triet-dia-phu-nhan | Triệt Địa Phu Nhân | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn | 52870 | 0.158 | 1229 | 1901 | 0.217 | 58.48 | 165/219 | B | 0.70→0.70 |
| hero-216 | trieu-giang | Triệu Giang | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 62650 | 0.223 | 1395 | 1420 | 0.121 | 61.40 | 143/126 | B | 0.70→0.70 |
| hero-217 | vuong-ma | Vương Ma | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 51760 | 0.221 | 1917 | 879 | 0.304 | 44.90 | 272/260 | C | 0.85→0.85 |
| hero-218 | cach-cao | Cách Cao | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 65770 | 0.262 | 1626 | 1378 | 0.142 | 75.35 | 37/88 | S | 0.70→0.85 |
| hero-219 | chu-chieu | Chu Chiêu | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52330 | 0.215 | 1836 | 849 | 0.283 | 53.51 | 212/259 | B | 1.00→1.00 |
| hero-220 | cung-thien | Cung Thiến | Chân nhân | Nội chính | Nông nghiệp | Đao thuẫn, Cung tiễn | 64480 | 0.247 | 1546 | 1282 | 0.135 | 69.26 | 93/130 | A | 0.70→0.85 |
| hero-221 | dong-trinh | Đồng Trinh | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 52780 | 0.247 | 2129 | 923 | 0.364 | 71.92 | 64/119 | A | 0.85→0.85 |
| hero-222 | ham-chi-tien | Hạm Chi Tiên | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn | 52090 | 0.131 | 1005 | 1779 | 0.171 | 32.52 | 386/340 | C | 0.70→0.70 |
| hero-223 | hoang-o | Hoàng Ô | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn | 52720 | 0.155 | 1220 | 1773 | 0.209 | 56.68 | 183/255 | B | 0.70→0.70 |
| hero-224 | lam-ho | Lam Hổ | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 65620 | 0.267 | 1682 | 1357 | 0.149 | 75.91 | 34/78 | S | 0.70→0.85 |
| hero-225 | ngo-tu-ngoc | Ngô Tứ Ngọc | Chân nhân | Nội chính | Nông nghiệp | Đao thuẫn, Cung tiễn | 65320 | 0.259 | 1625 | 1368 | 0.144 | 74.54 | 40/99 | S | 0.70→0.85 |
| hero-226 | phuong-quy | Phương Quý | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 51430 | 0.210 | 1829 | 895 | 0.293 | 36.31 | 351/350 | C | 0.85→0.85 |
| hero-227 | tat-kien | Tát Kiên | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 48400 | 0.094 | 821 | 382 | 0.130 | 1.34 | 481/465 | C | 1.00→1.00 |
| hero-228 | tong-loc | Tống Lộc | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn | 52450 | 0.151 | 1185 | 1710 | 0.202 | 52.63 | 221/296 | B | 0.70→0.70 |
| hero-229 | truong-ky | Trương Kỳ | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52690 | 0.244 | 2106 | 998 | 0.368 | 72.01 | 62/112 | A | 1.00→1.00 |
| hero-230 | vuong-giao | Vương Giao | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 51580 | 0.213 | 1853 | 894 | 0.296 | 39.90 | 317/314 | C | 0.85→0.85 |
| hero-231 | bich-tieu-tien-tu | Bích Tiêu Tiên Tử | Chân nhân | Nội chính | Nông nghiệp | Đao thuẫn, Cung tiễn | 65320 | 0.259 | 1617 | 1343 | 0.142 | 74.02 | 43/104 | S | 0.70→0.85 |
| hero-232 | cao-minh | Cao Minh | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn | 51040 | 0.126 | 1010 | 1648 | 0.172 | 17.76 | 477/474 | C | 0.70→0.70 |
| hero-233 | cau-chuong | Cẩu Chương | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn | 51340 | 0.130 | 1035 | 1768 | 0.180 | 21.37 | 464/409 | C | 0.70→0.70 |
| hero-234 | khong-thien-trieu | Khổng Thiên Triệu | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 65170 | 0.255 | 1592 | 1358 | 0.141 | 72.90 | 52/109 | A | 0.70→0.85 |
| hero-235 | khuong-ngoc | Khuông Ngọc | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn | 52420 | 0.151 | 1192 | 1715 | 0.203 | 52.53 | 223/293 | B | 0.70→0.70 |
| hero-236 | luu-hanh | Lưu Hành | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn | 52810 | 0.153 | 1191 | 1889 | 0.212 | 57.00 | 179/230 | B | 0.70→0.70 |
| hero-237 | on-luong | Ôn Lương | Giáp sĩ | Thủ thành | Quân sự | Kỵ binh | 51430 | 0.220 | 1929 | 912 | 0.313 | 41.36 | 302/249 | C | 1.00→1.00 |
| hero-238 | phan-hoan | Phàn Hoán | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52480 | 0.237 | 2042 | 894 | 0.350 | 66.26 | 115/175 | A | 1.00→1.00 |
| hero-239 | quach-ti | Quách Tị | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52690 | 0.246 | 2128 | 922 | 0.365 | 71.15 | 74/125 | A | 1.00→1.00 |
| hero-240 | tang-thanh-dao | Tang Thành Đạo | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52150 | 0.226 | 1951 | 927 | 0.340 | 56.93 | 180/244 | B | 1.00→1.00 |
| hero-241 | tat-hoan | Tất Hoàn | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn | 51190 | 0.127 | 1010 | 1729 | 0.175 | 19.02 | 476/456 | C | 0.70→0.70 |
| hero-242 | thach-co-nuong-nuong | Thạch Cơ Nương Nương | Giáp sĩ | Quân sự | Thủ thành | Đao thuẫn, Trường kích | 52540 | 0.231 | 1977 | 966 | 0.345 | 66.85 | 106/168 | A | 0.85→0.85 |
| hero-243 | thai-cong | Thái Công | Giáp sĩ | Quân sự | Thủ thành | Đao thuẫn, Trường kích | 52450 | 0.227 | 1940 | 946 | 0.338 | 63.88 | 124/214 | B | 0.85→0.85 |
| hero-244 | thai-van-tien-tu | Thái Vân Tiên Tử | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn | 51730 | 0.124 | 955 | 1704 | 0.163 | 22.09 | 463/461 | C | 0.70→0.70 |
| hero-245 | tran-nguyen | Trần Nguyên | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52300 | 0.231 | 1990 | 871 | 0.340 | 60.32 | 156/235 | B | 1.00→1.00 |
| hero-246 | tu-cat | Từ Cát | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 65650 | 0.261 | 1628 | 1380 | 0.143 | 75.40 | 36/91 | S | 0.70→0.85 |
| hero-247 | vuong-binh | Vương Bình | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn | 52720 | 0.150 | 1163 | 1832 | 0.205 | 54.57 | 206/257 | B | 0.70→0.70 |
| hero-248 | an-pha-bai | Ân Phá Bại | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 51550 | 0.204 | 1760 | 834 | 0.285 | 32.40 | 387/367 | C | 0.85→0.85 |
| hero-249 | bach-huu-hoan | Bách Hữu Hoạn | Chân nhân | Nội chính | Nông nghiệp | Đao thuẫn, Cung tiễn | 65200 | 0.255 | 1592 | 1330 | 0.139 | 72.63 | 56/111 | A | 0.70→0.85 |
| hero-250 | bich-thuy-du | Bích Thủy Du | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 52120 | 0.134 | 1032 | 1487 | 0.168 | 32.24 | 388/411 | C | 0.70→0.70 |
| hero-251 | cang-kim-long | Cang Kim Long | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 52360 | 0.142 | 1097 | 1592 | 0.180 | 46.29 | 260/302 | C | 0.70→0.70 |
| hero-252 | chan-nhan-thien-dinh | Chân Nhân Thiên Đình | Chân nhân | Nội chính | Nông nghiệp | Đao thuẫn, Cung tiễn | 61360 | 0.218 | 1416 | 1218 | 0.122 | 58.01 | 167/186 | B | 0.70→0.70 |
| hero-253 | chan-thuy-dan | Chẩn Thủy Dẫn | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn, Đao thuẫn | 52420 | 0.144 | 1115 | 1616 | 0.183 | 48.33 | 245/278 | C | 0.70→0.70 |
| hero-254 | chu-ky-2 | Chu Ký | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 51610 | 0.205 | 1766 | 826 | 0.290 | 33.60 | 376/399 | C | 0.85→0.85 |
| hero-255 | chuy-hoa-hau | Chủy Hỏa Hầu | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn, Đao thuẫn | 52360 | 0.140 | 1078 | 1578 | 0.179 | 45.46 | 267/309 | C | 0.70→0.70 |
| hero-256 | co-cong-minh | Cơ Công Minh | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51520 | 0.203 | 1748 | 825 | 0.285 | 30.98 | 403/383 | C | 1.00→1.00 |
| hero-257 | co-thuc-duc | Cơ Thúc Đức | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51430 | 0.200 | 1726 | 819 | 0.279 | 28.50 | 425/421 | C | 1.00→1.00 |
| hero-258 | co-thuy-bao | Cơ Thủy Báo | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 52450 | 0.142 | 1095 | 1605 | 0.182 | 48.46 | 244/280 | C | 0.70→0.70 |
| hero-259 | dieu-trung | Diêu Trung | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51850 | 0.214 | 1849 | 863 | 0.307 | 43.57 | 282/273 | C | 1.00→1.00 |
| hero-260 | duc-hoa-xa | Dực Hỏa Xà | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn, Đao thuẫn | 52450 | 0.141 | 1081 | 1561 | 0.177 | 47.41 | 253/288 | C | 0.70→0.70 |
| hero-261 | dao-si-thien-dinh | Đạo Sĩ Thiên Đình | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn | 51790 | 0.138 | 1085 | 1620 | 0.174 | 31.41 | 398/420 | C | 0.70→0.70 |
| hero-262 | dau-kim-nguu | Đẩu Kim Ngưu | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn, Đao thuẫn | 52210 | 0.135 | 1040 | 1496 | 0.166 | 35.88 | 356/385 | C | 0.70→0.70 |
| hero-263 | dau-moc-giai | Đẩu Mộc Giải | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 52120 | 0.136 | 1047 | 1485 | 0.168 | 34.04 | 370/394 | C | 0.70→0.70 |
| hero-264 | de-tho-lac | Đê Thổ Lạc | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn, Đao thuẫn | 52420 | 0.142 | 1092 | 1572 | 0.178 | 47.34 | 254/277 | C | 0.70→0.70 |
| hero-265 | giac-moc-giao | Giác Mộc Giao | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn, Đao thuẫn | 52240 | 0.136 | 1041 | 1498 | 0.167 | 37.35 | 338/363 | C | 0.70→0.70 |
| hero-266 | giap-si-thien-dinh | Giáp Sĩ Thiên Đình | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 51940 | 0.217 | 1874 | 907 | 0.298 | 47.45 | 252/246 | C | 0.85→0.85 |
| hero-267 | hac-moc-lan | Hắc Mộc Lan | Giáp sĩ | Quân sự | Thủ thành | Trường kích | 51940 | 0.216 | 1861 | 876 | 0.308 | 46.68 | 259/253 | C | 0.85→0.85 |
| hero-268 | ho-thang | Hồ Thăng | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 51730 | 0.209 | 1807 | 849 | 0.295 | 38.31 | 328/303 | C | 0.85→0.85 |
| hero-269 | ho-ve-thien-dinh | Hộ Vệ Thiên Đình | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51700 | 0.208 | 1802 | 875 | 0.285 | 37.86 | 333/366 | C | 1.00→1.00 |
| hero-270 | hu-nhat-thu | Hư Nhật Thử | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn, Đao thuẫn | 52240 | 0.137 | 1056 | 1534 | 0.173 | 39.90 | 316/361 | C | 0.70→0.70 |
| hero-271 | khue-moc-lang | Khuê Mộc Lang | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn, Đao thuẫn | 52060 | 0.132 | 1017 | 1478 | 0.166 | 28.35 | 427/447 | C | 0.70→0.70 |
| hero-272 | khuong-van-hoan | Khương Văn Hoán | Giáp sĩ | Thủ thành | Quân sự | Kỵ binh, Cung tiễn | 51730 | 0.207 | 1785 | 850 | 0.291 | 37.12 | 339/336 | C | 1.00→1.00 |
| hero-273 | kieu-khon | Kiều Khôn | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 52030 | 0.134 | 1039 | 1481 | 0.168 | 29.59 | 417/426 | C | 0.70→0.70 |
| hero-274 | lau-kim-cau | Lâu Kim Cẩu | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 52030 | 0.134 | 1032 | 1473 | 0.166 | 28.20 | 428/433 | C | 0.70→0.70 |
| hero-275 | lieu-tho-chuong | Liễu Thổ Chương | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn, Đao thuẫn | 52180 | 0.136 | 1046 | 1513 | 0.170 | 36.71 | 345/405 | C | 0.70→0.70 |
| hero-276 | ma-thien | Mã Thiện | Giáp sĩ | Thủ thành | Quân sự | Kỵ binh | 51580 | 0.221 | 1927 | 873 | 0.309 | 42.39 | 291/256 | C | 1.00→1.00 |
| hero-277 | ma-trung | Mã Trung | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 51700 | 0.207 | 1780 | 826 | 0.295 | 35.85 | 357/374 | C | 0.85→0.85 |
| hero-278 | mai-ba | Mai Bá | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn, Đao thuẫn | 52150 | 0.134 | 1032 | 1483 | 0.166 | 32.69 | 384/404 | C | 0.70→0.70 |
| hero-279 | mao-nhat-ke | Mão Nhật Kê | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn, Đao thuẫn | 52420 | 0.139 | 1062 | 1542 | 0.173 | 44.90 | 273/298 | C | 0.70→0.70 |
| hero-280 | ngao-binh | Ngao Bính | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 50890 | 0.207 | 1825 | 857 | 0.293 | 31.90 | 391/392 | C | 1.00→1.00 |
| hero-281 | ngo-khiem | Ngô Khiêm | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51460 | 0.201 | 1739 | 830 | 0.280 | 29.97 | 414/406 | C | 1.00→1.00 |
| hero-282 | nguy-bi | Ngụy Bí | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51760 | 0.211 | 1828 | 877 | 0.299 | 41.38 | 301/258 | C | 1.00→1.00 |
| hero-283 | nguy-nguyet-yen | Nguy Nguyệt Yến | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn, Đao thuẫn | 52390 | 0.141 | 1083 | 1568 | 0.175 | 46.19 | 261/292 | C | 0.70→0.70 |
| hero-284 | ninh-tam-ich | Ninh Tam Ích | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52420 | 0.236 | 2037 | 902 | 0.350 | 65.30 | 122/182 | B | 1.00→1.00 |
| hero-285 | nu-tho-buc | Nữ Thổ Bức | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn, Đao thuẫn | 52180 | 0.135 | 1041 | 1526 | 0.171 | 36.41 | 349/390 | C | 0.70→0.70 |
| hero-286 | phong-nhat-tho | Phòng Nhật Thố | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn, Đao thuẫn | 52060 | 0.135 | 1047 | 1477 | 0.168 | 31.14 | 400/414 | C | 0.70→0.70 |
| hero-287 | phuong-cat | Phương Cát | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 52240 | 0.230 | 1988 | 943 | 0.347 | 61.07 | 147/208 | B | 0.85→0.85 |
| hero-288 | quy-kim-duong | Quỷ Kim Dương | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 52060 | 0.136 | 1051 | 1521 | 0.172 | 33.83 | 373/415 | C | 0.70→0.70 |
| hero-289 | sam-thuy-vien | Sâm Thủy Viên | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn, Đao thuẫn | 51970 | 0.134 | 1037 | 1470 | 0.166 | 26.87 | 436/452 | C | 0.70→0.70 |
| hero-290 | tam-nguyet-ho | Tâm Nguyệt Hồ | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 51940 | 0.134 | 1036 | 1460 | 0.164 | 25.85 | 445/457 | C | 0.70→0.70 |
| hero-291 | tat-nguyet-o | Tất Nguyệt Ô | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn, Đao thuẫn | 52420 | 0.140 | 1076 | 1545 | 0.175 | 45.90 | 264/290 | C | 0.70→0.70 |
| hero-292 | tham-tieu | Thẩm Tiêu | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51910 | 0.214 | 1851 | 876 | 0.301 | 45.04 | 269/226 | C | 1.00→1.00 |
| hero-293 | that-hoa-tru | Thất Hỏa Trư | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 52360 | 0.139 | 1074 | 1563 | 0.176 | 44.91 | 271/317 | C | 0.70→0.70 |
| hero-294 | thuy-quan | Thủy Quan | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52390 | 0.231 | 1992 | 870 | 0.339 | 62.23 | 134/223 | B | 1.00→1.00 |
| hero-295 | thuong-sinh-tinh-quan | Thượng Sinh Tinh Quân | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 61630 | 0.222 | 1436 | 1292 | 0.128 | 60.43 | 155/139 | B | 0.70→0.70 |
| hero-296 | tiet-phong | Tiết Phong | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51580 | 0.204 | 1761 | 837 | 0.288 | 33.07 | 381/397 | C | 1.00→1.00 |
| hero-297 | tieu-dien | Tiêu Điện | Giáp sĩ | Quân sự | Thủ thành | Đao thuẫn, Trường kích | 52570 | 0.229 | 1962 | 972 | 0.343 | 66.73 | 108/169 | A | 0.85→0.85 |
| hero-298 | tinh-moc-han | Tỉnh Mộc Hãn | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 52180 | 0.138 | 1068 | 1528 | 0.174 | 39.26 | 321/384 | C | 0.70→0.70 |
| hero-299 | tinh-nhat-ma | Tinh Nhật Mã | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn, Đao thuẫn | 52210 | 0.138 | 1067 | 1530 | 0.171 | 39.95 | 314/338 | C | 0.70→0.70 |
| hero-300 | ton-bao | Tôn Bảo | Giáp sĩ | Thủ thành | Quân sự | Đao thuẫn | 51520 | 0.203 | 1753 | 823 | 0.286 | 31.20 | 399/395 | C | 1.00→1.00 |
| hero-301 | trac-cong | Trác Công | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 52450 | 0.234 | 2018 | 878 | 0.344 | 64.63 | 123/203 | B | 0.85→0.85 |
| hero-302 | tran-ngo | Trần Ngô | Giáp sĩ | Quân sự | Thủ thành | Đao thuẫn | 51610 | 0.206 | 1773 | 831 | 0.292 | 34.46 | 367/388 | C | 0.85→0.85 |
| hero-303 | trien-tu-giang | Triển Tử Giang | Chân nhân | Nông nghiệp | Nội chính | Trường kích, Kỵ binh | 61450 | 0.218 | 1414 | 1239 | 0.126 | 58.77 | 161/160 | B | 0.70→0.70 |
| hero-304 | trieu-dien | Triều Điền | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 51490 | 0.201 | 1731 | 816 | 0.284 | 29.65 | 416/418 | C | 0.85→0.85 |
| hero-305 | trieu-thien-quan | Triệu Thiên Quân | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 52240 | 0.138 | 1061 | 1546 | 0.172 | 40.60 | 307/328 | C | 0.70→0.70 |
| hero-306 | truong-linh-nguyet | Trương Linh Nguyệt | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 60880 | 0.211 | 1369 | 1222 | 0.122 | 54.66 | 205/199 | B | 0.70→0.70 |
| hero-307 | truong-nguyet-loc | Trương Nguyệt Lộc | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn, Đao thuẫn | 52180 | 0.135 | 1037 | 1492 | 0.166 | 34.56 | 365/396 | C | 0.70→0.70 |
| hero-308 | truong-nhi-dinh-quang-tien | Trường Nhĩ Định Quang Tiên | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 51970 | 0.135 | 1046 | 1479 | 0.170 | 28.67 | 423/443 | C | 0.70→0.70 |
| hero-309 | truong-son | Trương Sơn | Giáp sĩ | Thủ thành | Quân sự | Đao thuẫn | 51730 | 0.211 | 1823 | 872 | 0.296 | 40.03 | 312/272 | C | 1.00→1.00 |
| hero-310 | tu-thanh | Tu Thành | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52660 | 0.245 | 2116 | 911 | 0.362 | 70.04 | 86/131 | A | 1.00→1.00 |
| hero-311 | tu-khon | Từ Khôn | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 51700 | 0.207 | 1779 | 854 | 0.291 | 36.48 | 347/352 | C | 0.85→0.85 |
| hero-312 | tu-loc-tinh-quan | Tư Lộc Tinh Quân | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 61330 | 0.215 | 1390 | 1223 | 0.124 | 57.07 | 177/176 | B | 0.70→0.70 |
| hero-313 | tu-menh-tinh-quan | Tư Mệnh Tinh Quân | Chân nhân | Nông nghiệp | Nội chính | Trường kích, Kỵ binh | 60940 | 0.213 | 1384 | 1221 | 0.123 | 55.62 | 193/188 | B | 0.70→0.70 |
| hero-314 | uong-tuong | Uông Tường | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 52750 | 0.246 | 2121 | 920 | 0.363 | 71.14 | 75/123 | A | 0.85→0.85 |
| hero-315 | vi-hoa-ho | Vĩ Hỏa Hổ | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn, Đao thuẫn | 51970 | 0.132 | 1017 | 1478 | 0.164 | 25.48 | 450/464 | C | 0.70→0.70 |
| hero-316 | vi-tho-tri | Vị Thổ Trĩ | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn, Đao thuẫn | 52300 | 0.139 | 1069 | 1553 | 0.174 | 43.14 | 287/325 | C | 0.70→0.70 |
| hero-317 | vuong-ho | Vương Hổ | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51400 | 0.199 | 1720 | 814 | 0.278 | 27.47 | 432/419 | C | 1.00→1.00 |
| hero-318 | au-duong-thuan | Âu Dương Thuần | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 51940 | 0.214 | 1843 | 872 | 0.304 | 45.51 | 266/242 | C | 0.85→0.85 |
| hero-319 | bach-ho-tinh-quan | Bạch Hổ Tinh Quân | Chân nhân | Nội chính | Nông nghiệp | Đao thuẫn, Cung tiễn | 61480 | 0.217 | 1400 | 1242 | 0.125 | 58.55 | 164/167 | B | 0.70→0.70 |
| hero-320 | bao-long | Bão Long | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52390 | 0.233 | 2007 | 901 | 0.345 | 63.84 | 126/197 | B | 1.00→1.00 |
| hero-321 | bien-kim-long | Biện Kim Long | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51460 | 0.200 | 1726 | 809 | 0.284 | 28.95 | 421/422 | C | 1.00→1.00 |
| hero-322 | chi-ton-ngoc | Chí Tôn Ngọc | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn, Đao thuẫn | 52060 | 0.132 | 1018 | 1484 | 0.167 | 28.81 | 422/455 | C | 0.70→0.70 |
| hero-323 | cong-ton-dac | Công Tôn Đạc | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51850 | 0.210 | 1808 | 871 | 0.297 | 41.51 | 297/289 | C | 1.00→1.00 |
| hero-324 | cuu-mo | Cưu Mỗ | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn, Đao thuẫn | 52060 | 0.134 | 1030 | 1477 | 0.165 | 29.00 | 420/444 | C | 0.70→0.70 |
| hero-325 | dieu-kim-tu | Diêu Kim Tú | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52240 | 0.224 | 1926 | 846 | 0.328 | 55.88 | 190/312 | B | 1.00→1.00 |
| hero-326 | dau-vinh | Đậu Vinh | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 51820 | 0.212 | 1833 | 845 | 0.304 | 41.47 | 299/283 | C | 0.85→0.85 |
| hero-327 | doan-thanh | Đoàn Thanh | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52360 | 0.232 | 2003 | 881 | 0.343 | 62.44 | 133/216 | B | 1.00→1.00 |
| hero-328 | do-nguyen-tien | Đỗ Nguyên Tiển | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 51910 | 0.130 | 1005 | 1436 | 0.161 | 22.20 | 462/468 | C | 0.70→0.70 |
| hero-329 | dong-thien-quan | Đổng Thiên Quân | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 52270 | 0.137 | 1058 | 1551 | 0.174 | 41.14 | 303/339 | C | 0.70→0.70 |
| hero-330 | hoang-binh-khanh | Hoàng Bính Khánh | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn | 52480 | 0.147 | 1146 | 1775 | 0.201 | 51.73 | 228/287 | B | 0.70→0.70 |
| hero-331 | ho-thien-bang | Hồ Thiên Bằng | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51820 | 0.209 | 1800 | 852 | 0.299 | 39.91 | 315/335 | C | 1.00→1.00 |
| hero-332 | ho-van-truong | Hỗ Văn Trường | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 51760 | 0.208 | 1795 | 855 | 0.295 | 38.57 | 325/308 | C | 0.85→0.85 |
| hero-333 | ich-toan-tinh-quan | Ích Toán Tinh Quân | Chân nhân | Nông nghiệp | Nội chính | Trường kích, Kỵ binh | 60400 | 0.208 | 1355 | 1215 | 0.120 | 52.25 | 225/213 | B | 0.70→0.70 |
| hero-334 | khong-thanh | Khổng Thành | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52360 | 0.230 | 1978 | 870 | 0.338 | 61.01 | 148/234 | B | 1.00→1.00 |
| hero-335 | khuong-van-le | Khương Văn Lễ | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51820 | 0.213 | 1839 | 866 | 0.302 | 42.58 | 290/267 | C | 1.00→1.00 |
| hero-336 | kim-quang-tien | Kim Quang Tiên | Chân nhân | Nội chính | Nông nghiệp | Đao thuẫn, Cung tiễn | 61960 | 0.225 | 1452 | 1279 | 0.130 | 61.22 | 144/132 | B | 0.70→0.70 |
| hero-337 | linh-bao-phap-su | Linh Bảo Pháp Sư | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn, Đao thuẫn | 52210 | 0.135 | 1040 | 1517 | 0.167 | 36.37 | 350/357 | C | 0.70→0.70 |
| hero-338 | loi-bang | Lôi Bằng | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn, Đao thuẫn | 51970 | 0.133 | 1028 | 1468 | 0.166 | 25.84 | 446/460 | C | 0.70→0.70 |
| hero-339 | loi-khai | Lôi Khai | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51700 | 0.209 | 1808 | 855 | 0.294 | 38.09 | 331/284 | C | 1.00→1.00 |
| hero-340 | ly-xuong | Lý Xương | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn | 52660 | 0.152 | 1194 | 1819 | 0.209 | 55.53 | 195/254 | B | 0.70→0.70 |
| hero-341 | minh-van-chuong | Minh Văn Chương | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 60970 | 0.213 | 1382 | 1234 | 0.123 | 55.81 | 191/195 | B | 0.70→0.70 |
| hero-342 | moc-thien-la | Mộc Thiên La | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 62050 | 0.225 | 1445 | 1275 | 0.129 | 61.08 | 146/141 | B | 0.70→0.70 |
| hero-343 | ngac-sung-vu | Ngạc Sùng Vũ | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn, Đao thuẫn | 52090 | 0.136 | 1049 | 1490 | 0.168 | 33.21 | 379/408 | C | 0.70→0.70 |
| hero-344 | phuong-nghia-chan | Phương Nghĩa Chân | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 51670 | 0.208 | 1796 | 843 | 0.295 | 36.60 | 346/320 | C | 0.85→0.85 |
| hero-345 | thach-thuc-thong | Thạch Thục Thông | Chân nhân | Nội chính | Nông nghiệp | Trường kích, Kỵ binh | 60220 | 0.206 | 1347 | 1199 | 0.120 | 51.34 | 230/220 | B | 0.70→0.70 |
| hero-346 | than-le | Thân Lễ | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51580 | 0.203 | 1745 | 831 | 0.285 | 32.04 | 389/380 | C | 1.00→1.00 |
| hero-347 | thoi-cu-khanh | Thôi Cự Khanh | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 61120 | 0.215 | 1401 | 1249 | 0.125 | 57.46 | 172/154 | B | 0.70→0.70 |
| hero-348 | tien-bao | Tiền Bảo | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 52330 | 0.139 | 1073 | 1556 | 0.177 | 44.22 | 277/311 | C | 0.70→0.70 |
| hero-349 | tran-canh | Trần Canh | Chân nhân | Nông nghiệp | Nội chính | Trường kích, Kỵ binh | 60760 | 0.209 | 1358 | 1190 | 0.121 | 53.20 | 216/215 | B | 0.70→0.70 |
| hero-350 | tran-ke-chan | Trần Kế Chân | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52090 | 0.224 | 1937 | 864 | 0.333 | 52.58 | 222/307 | B | 1.00→1.00 |
| hero-351 | tran-quy-trinh | Trần Quý Trinh | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51970 | 0.218 | 1879 | 879 | 0.313 | 48.13 | 246/218 | C | 1.00→1.00 |
| hero-352 | trieu-khai | Triệu Khải | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 52360 | 0.138 | 1063 | 1549 | 0.173 | 43.65 | 281/321 | C | 0.70→0.70 |
| hero-353 | trinh-xuan | Trịnh Xuân | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn, Đao thuẫn | 52240 | 0.138 | 1063 | 1523 | 0.172 | 40.06 | 311/330 | C | 0.70→0.70 |
| hero-354 | truong-thien-quan | Trương Thiên Quân | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn, Đao thuẫn | 51940 | 0.133 | 1032 | 1456 | 0.165 | 25.37 | 452/462 | C | 0.70→0.70 |
| hero-355 | truong-tiet | Trương Tiết | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51430 | 0.201 | 1737 | 829 | 0.282 | 29.45 | 419/403 | C | 1.00→1.00 |
| hero-356 | tu-cai | Từ Cái | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51310 | 0.197 | 1704 | 814 | 0.276 | 26.38 | 440/428 | C | 1.00→1.00 |
| hero-357 | ba-di | Bá Di | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 52090 | 0.134 | 1030 | 1493 | 0.168 | 31.08 | 401/430 | C | 0.70→0.70 |
| hero-358 | ba-dat | Bá Đạt | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn, Đao thuẫn | 52420 | 0.140 | 1081 | 1578 | 0.177 | 46.98 | 257/295 | C | 0.70→0.70 |
| hero-359 | cau-thu-tien | Cầu Thủ Tiên | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 61090 | 0.214 | 1384 | 1232 | 0.123 | 56.28 | 186/190 | B | 0.70→0.70 |
| hero-360 | cu-mon-tinh-quan | Cự Môn Tinh Quân | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 62230 | 0.227 | 1458 | 1286 | 0.130 | 62.04 | 135/134 | B | 0.70→0.70 |
| hero-361 | diep-trung | Diệp Trung | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52630 | 0.240 | 2073 | 915 | 0.356 | 68.60 | 96/143 | A | 1.00→1.00 |
| hero-362 | du-thanh | Dư Thành | Giáp sĩ | Quân sự | Thủ thành | Đao thuẫn | 51580 | 0.205 | 1773 | 842 | 0.289 | 33.93 | 372/353 | C | 0.85→0.85 |
| hero-363 | dia-quan | Địa Quan | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn | 52690 | 0.149 | 1160 | 1799 | 0.203 | 53.85 | 210/265 | B | 0.70→0.70 |
| hero-364 | hoang-canh-nguyen | Hoàng Cảnh Nguyên | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52180 | 0.226 | 1952 | 876 | 0.336 | 56.44 | 185/269 | B | 1.00→1.00 |
| hero-365 | hoang-nguyen-te | Hoàng Nguyên Tế | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51400 | 0.196 | 1688 | 797 | 0.276 | 26.45 | 439/434 | C | 1.00→1.00 |
| hero-366 | hoac-chi-nguyen | Hoắc Chi Nguyên | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52270 | 0.228 | 1961 | 850 | 0.334 | 57.87 | 169/266 | B | 1.00→1.00 |
| hero-367 | ho-loi | Hồ Lôi | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51730 | 0.208 | 1796 | 855 | 0.298 | 38.42 | 327/343 | C | 1.00→1.00 |
| hero-368 | kim-thai | Kim Thái | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 51880 | 0.211 | 1816 | 865 | 0.300 | 42.27 | 293/282 | C | 0.85→0.85 |
| hero-369 | lo-chi | Lỗ Chi | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52480 | 0.236 | 2029 | 895 | 0.348 | 66.00 | 116/178 | A | 1.00→1.00 |
| hero-370 | loc-ton-tinh-quan | Lộc Tồn Tinh Quân | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 61450 | 0.216 | 1394 | 1235 | 0.124 | 57.92 | 168/162 | B | 0.70→0.70 |
| hero-371 | ly-can | Lý Cấn | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51460 | 0.201 | 1734 | 818 | 0.284 | 29.48 | 418/423 | C | 1.00→1.00 |
| hero-372 | ma-phuong | Mã Phương | Giáp sĩ | Thủ thành | Quân sự | Đao thuẫn | 51640 | 0.205 | 1763 | 839 | 0.291 | 34.27 | 369/381 | C | 1.00→1.00 |
| hero-373 | manh-phi-khanh | Mạnh Phi Khanh | Chân nhân | Nông nghiệp | Nội chính | Trường kích, Kỵ binh | 61900 | 0.225 | 1451 | 1271 | 0.130 | 60.96 | 150/138 | B | 0.70→0.70 |
| hero-374 | pha-quan-tinh-quan | Phá Quân Tinh Quân | Chân nhân | Nội chính | Nông nghiệp | Đao thuẫn, Cung tiễn | 61330 | 0.217 | 1405 | 1253 | 0.125 | 58.18 | 166/156 | B | 0.70→0.70 |
| hero-375 | phuong-thanh | Phương Thanh | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn, Đao thuẫn | 52300 | 0.138 | 1058 | 1531 | 0.173 | 41.48 | 298/341 | C | 0.70→0.70 |
| hero-376 | sung-hau-ho | Sùng Hầu Hổ | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51310 | 0.194 | 1667 | 797 | 0.270 | 25.44 | 451/437 | C | 1.00→1.00 |
| hero-377 | tham-khiem | Thẩm Khiêm | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 52180 | 0.136 | 1047 | 1527 | 0.172 | 37.57 | 335/369 | C | 0.70→0.70 |
| hero-378 | thieu-cong | Thiệu Công | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn, Đao thuẫn | 51790 | 0.129 | 994 | 1414 | 0.159 | 19.19 | 475/477 | C | 0.70→0.70 |
| hero-379 | thuc-te | Thúc Tề | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 52030 | 0.132 | 1012 | 1461 | 0.163 | 26.45 | 438/435 | C | 0.70→0.70 |
| hero-380 | tieu-ngan | Tiêu Ngân | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51520 | 0.201 | 1727 | 825 | 0.283 | 30.20 | 412/413 | C | 1.00→1.00 |
| hero-381 | to-lam | Tổ Lâm | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52600 | 0.234 | 2003 | 889 | 0.343 | 65.82 | 117/187 | A | 1.00→1.00 |
| hero-382 | ton-tuong | Tôn Tường | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 64930 | 0.251 | 1561 | 1316 | 0.137 | 71.14 | 76/117 | A | 0.70→0.85 |
| hero-383 | trieu-thang | Triệu Thăng | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn, Đao thuẫn | 52120 | 0.136 | 1053 | 1512 | 0.173 | 35.85 | 358/393 | C | 0.70→0.70 |
| hero-384 | trong-dot | Trọng Đột | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 52150 | 0.135 | 1036 | 1493 | 0.167 | 33.67 | 375/401 | C | 0.70→0.70 |
| hero-385 | tuyet-linh-lung | Tuyết Linh Lung | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 60550 | 0.208 | 1359 | 1211 | 0.121 | 52.83 | 220/205 | B | 0.70→0.70 |
| hero-386 | tu-ma-khanh | Tư Mã Khanh | Chân nhân | Nội chính | Nông nghiệp | Trường kích, Kỵ binh | 60160 | 0.205 | 1338 | 1188 | 0.119 | 50.63 | 234/228 | B | 0.70→0.70 |
| hero-387 | tu-phuong | Từ Phương | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51640 | 0.205 | 1770 | 818 | 0.293 | 34.03 | 371/372 | C | 1.00→1.00 |
| hero-388 | tu-trung | Từ Trung | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51820 | 0.212 | 1828 | 861 | 0.302 | 41.83 | 295/305 | C | 1.00→1.00 |
| hero-389 | ve-ngoc-khanh | Vệ Ngọc Khanh | Chân nhân | Nông nghiệp | Nội chính | Trường kích, Kỵ binh | 61480 | 0.220 | 1427 | 1252 | 0.127 | 59.45 | 160/152 | B | 0.70→0.70 |
| hero-390 | vien-thien-quan | Viên Thiên Quân | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn, Đao thuẫn | 51940 | 0.132 | 1021 | 1468 | 0.165 | 24.95 | 455/449 | C | 0.70→0.70 |
| hero-391 | vu-vinh | Vũ Vinh | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51580 | 0.200 | 1715 | 820 | 0.283 | 30.40 | 408/417 | C | 1.00→1.00 |
| hero-392 | vuong-van-khanh | Vương Văn Khanh | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51580 | 0.204 | 1759 | 834 | 0.287 | 32.89 | 382/389 | C | 1.00→1.00 |
| hero-393 | ba-quat | Bá Quát | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn, Đao thuẫn | 52180 | 0.135 | 1041 | 1507 | 0.169 | 35.97 | 354/358 | C | 0.70→0.70 |
| hero-394 | bach-hien-trung | Bách Hiển Trung | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 51850 | 0.130 | 1006 | 1433 | 0.162 | 21.25 | 465/470 | C | 0.70→0.70 |
| hero-395 | bach-van-thai | Bạch Văn Thái | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn, Đao thuẫn | 52000 | 0.134 | 1034 | 1481 | 0.169 | 28.39 | 426/445 | C | 0.70→0.70 |
| hero-396 | canh-nhan | Cảnh Nhan | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52090 | 0.222 | 1912 | 827 | 0.326 | 50.34 | 236/347 | B | 1.00→1.00 |
| hero-397 | cam-xao-van | Cầm Xảo Vân | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 51820 | 0.130 | 1003 | 1437 | 0.163 | 20.69 | 469/472 | C | 0.70→0.70 |
| hero-398 | chu-canh | Chu Canh | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn | 52180 | 0.140 | 1092 | 1697 | 0.192 | 42.65 | 289/386 | C | 0.70→0.70 |
| hero-399 | chu-ky | Chu Kỷ | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51580 | 0.204 | 1759 | 822 | 0.291 | 32.54 | 385/400 | C | 1.00→1.00 |
| hero-400 | co-thuc-thang | Cơ Thúc Thăng | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 52030 | 0.131 | 1007 | 1461 | 0.162 | 26.03 | 442/446 | C | 0.70→0.70 |
| hero-401 | dieu-thu-luong | Diêu Thứ Lương | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 51640 | 0.205 | 1770 | 829 | 0.294 | 34.50 | 366/377 | C | 0.85→0.85 |
| hero-402 | gia-thanh | Giả Thành | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52270 | 0.231 | 1996 | 891 | 0.344 | 60.81 | 151/222 | B | 1.00→1.00 |
| hero-403 | ha-tuong | Hạ Tường | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 65200 | 0.256 | 1599 | 1335 | 0.141 | 73.04 | 48/108 | S | 0.70→0.85 |
| hero-404 | khuong-trung | Khương Trung | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 52210 | 0.227 | 1961 | 868 | 0.337 | 57.16 | 175/262 | B | 0.85→0.85 |
| hero-405 | kim-co-tien | Kim Cô Tiên | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 51850 | 0.129 | 992 | 1424 | 0.158 | 20.29 | 471/478 | C | 0.70→0.70 |
| hero-406 | kim-thanh | Kim Thành | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51460 | 0.197 | 1696 | 797 | 0.280 | 27.77 | 430/432 | C | 1.00→1.00 |
| hero-407 | liem-trinh-tinh-quan | Liêm Trinh Tinh Quân | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 62290 | 0.227 | 1454 | 1270 | 0.130 | 61.81 | 138/136 | B | 0.70→0.70 |
| hero-408 | long-tu-ho | Long Tu Hổ | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn, Đao thuẫn | 52270 | 0.138 | 1059 | 1533 | 0.171 | 40.64 | 306/329 | C | 0.70→0.70 |
| hero-409 | mao-cong-toai | Mao Công Toại | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn, Đao thuẫn | 52240 | 0.138 | 1064 | 1547 | 0.175 | 41.12 | 304/355 | C | 0.70→0.70 |
| hero-410 | ngac-thuan | Ngạc Thuận | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn, Đao thuẫn | 51880 | 0.129 | 995 | 1431 | 0.162 | 21.08 | 467/473 | C | 0.70→0.70 |
| hero-411 | phuong-bat | Phương Bật | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 51700 | 0.208 | 1799 | 845 | 0.297 | 37.42 | 337/333 | C | 0.85→0.85 |
| hero-412 | tan-phi | Tần Phi | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51850 | 0.213 | 1836 | 859 | 0.305 | 42.98 | 288/281 | C | 1.00→1.00 |
| hero-413 | thai-van-dong-tu | Thái Vân Đồng Tử | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 52300 | 0.139 | 1070 | 1554 | 0.175 | 43.30 | 286/322 | C | 0.70→0.70 |
| hero-414 | thuy-hoa-dong-nhi | Thủy Hỏa Đồng Nhi | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn, Đao thuẫn | 52000 | 0.135 | 1046 | 1500 | 0.171 | 30.49 | 406/440 | C | 0.70→0.70 |
| hero-415 | thuong-le | Thường Lễ | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 51820 | 0.130 | 1004 | 1436 | 0.162 | 20.60 | 470/476 | C | 0.70→0.70 |
| hero-416 | ton-diem-hong | Tôn Diễm Hồng | Chân nhân | Nông nghiệp | Nội chính | Trường kích, Kỵ binh | 60790 | 0.213 | 1388 | 1220 | 0.124 | 55.48 | 196/179 | B | 0.70→0.70 |
| hero-417 | ton-hop | Tôn Hợp | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 51640 | 0.207 | 1785 | 832 | 0.294 | 35.38 | 361/337 | C | 0.85→0.85 |
| hero-418 | tong-di-nhan | Tống Dị Nhân | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn, Đao thuẫn | 52060 | 0.134 | 1032 | 1495 | 0.168 | 30.39 | 409/410 | C | 0.70→0.70 |
| hero-419 | tran-canh-2 | Trần Canh | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn, Đao thuẫn | 52150 | 0.138 | 1066 | 1538 | 0.176 | 38.65 | 324/356 | C | 0.70→0.70 |
| hero-420 | tran-cuu-cong | Trần Cửu Công | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn, Đao thuẫn | 52120 | 0.137 | 1059 | 1515 | 0.172 | 35.90 | 355/365 | C | 0.70→0.70 |
| hero-421 | trong-hot | Trọng Hốt | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 52300 | 0.138 | 1063 | 1543 | 0.173 | 42.34 | 292/315 | C | 0.70→0.70 |
| hero-422 | truong-phuong | Trương Phượng | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51550 | 0.204 | 1758 | 825 | 0.289 | 31.88 | 393/370 | C | 1.00→1.00 |
| hero-423 | tu-hanh | Từ Hành | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51430 | 0.197 | 1698 | 803 | 0.276 | 27.31 | 433/431 | C | 1.00→1.00 |
| hero-424 | vien-dinh-tuong | Viên Đỉnh Tương | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52480 | 0.238 | 2049 | 911 | 0.353 | 67.10 | 105/159 | A | 1.00→1.00 |
| hero-425 | vuong-ta | Vương Tá | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 52210 | 0.138 | 1068 | 1525 | 0.172 | 39.99 | 313/331 | C | 0.70→0.70 |
| hero-426 | xa-khon | Xa Khôn | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52240 | 0.228 | 1970 | 872 | 0.338 | 58.62 | 163/243 | B | 1.00→1.00 |
| hero-427 | xich-van-dong-tu | Xích Vân Đồng Tử | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn, Đao thuẫn | 52180 | 0.136 | 1044 | 1519 | 0.171 | 36.88 | 342/360 | C | 0.70→0.70 |
| hero-428 | ba-cam | Bá Cầm | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn, Đao thuẫn | 52060 | 0.133 | 1029 | 1493 | 0.168 | 29.95 | 415/425 | C | 0.70→0.70 |
| hero-429 | chu-thang | Chu Thăng | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 52000 | 0.134 | 1042 | 1502 | 0.172 | 30.33 | 410/429 | C | 0.70→0.70 |
| hero-430 | cuu-dau-tri-ke-tinh | Cửu Đầu Trĩ Kê Tinh | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 61330 | 0.215 | 1386 | 1228 | 0.124 | 57.01 | 178/171 | B | 0.70→0.70 |
| hero-431 | dieu-thieu-ty | Diêu Thiếu Ty | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 60940 | 0.210 | 1353 | 1195 | 0.121 | 53.71 | 211/217 | B | 0.70→0.70 |
| hero-432 | du-hue | Dư Huệ | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn | 52540 | 0.149 | 1170 | 1784 | 0.205 | 53.45 | 213/275 | B | 0.70→0.70 |
| hero-433 | du-tien | Dư Tiên | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 51580 | 0.203 | 1748 | 825 | 0.286 | 31.88 | 392/391 | C | 0.85→0.85 |
| hero-434 | hinh-tam-loan | Hình Tam Loan | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52150 | 0.227 | 1961 | 859 | 0.336 | 55.15 | 201/274 | B | 1.00→1.00 |
| hero-435 | ho-bach-nhan | Hô Bách Nhan | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 63880 | 0.238 | 1481 | 1256 | 0.130 | 65.45 | 119/151 | A | 0.70→0.85 |
| hero-436 | kim-nam-dao | Kim Nam Đạo | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52480 | 0.237 | 2047 | 901 | 0.352 | 66.70 | 109/163 | A | 1.00→1.00 |
| hero-437 | lam-thien | Lâm Thiện | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51760 | 0.208 | 1786 | 846 | 0.296 | 38.05 | 332/316 | C | 1.00→1.00 |
| hero-438 | ly-binh | Lý Bình | Chân nhân | Nội chính | Nông nghiệp | Đao thuẫn, Cung tiễn | 61090 | 0.212 | 1368 | 1192 | 0.122 | 55.06 | 203/209 | B | 0.70→0.70 |
| hero-439 | ly-duoc | Lý Dược | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 52300 | 0.231 | 1989 | 882 | 0.342 | 60.97 | 149/221 | B | 1.00→1.00 |
| hero-440 | mai-duc | Mai Đức | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51400 | 0.198 | 1705 | 813 | 0.278 | 27.15 | 434/416 | C | 1.00→1.00 |
| hero-441 | minh-nguyet-dong-tu | Minh Nguyệt Đồng Tử | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn, Đao thuẫn | 51910 | 0.131 | 1007 | 1459 | 0.165 | 23.10 | 458/471 | C | 0.70→0.70 |
| hero-442 | mon-dao-chinh | Môn Đạo Chính | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 52090 | 0.222 | 1916 | 846 | 0.328 | 51.30 | 231/326 | B | 0.85→0.85 |
| hero-443 | nam-cung-quat | Nam Cung Quát | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51490 | 0.203 | 1753 | 827 | 0.285 | 30.99 | 402/375 | C | 1.00→1.00 |
| hero-444 | nhat-khi-tien-ma-nguyen | Nhất Khí Tiên Mã Nguyên | Chân nhân | Nông nghiệp | Nội chính | Trường kích, Kỵ binh | 60550 | 0.209 | 1369 | 1206 | 0.122 | 53.32 | 214/198 | B | 0.70→0.70 |
| hero-445 | phuong-tuong | Phương Tướng | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51340 | 0.196 | 1688 | 786 | 0.279 | 25.99 | 443/439 | C | 1.00→1.00 |
| hero-446 | tan-nghi-sinh | Tán Nghi Sinh | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 52030 | 0.133 | 1027 | 1485 | 0.168 | 28.58 | 424/424 | C | 0.70→0.70 |
| hero-447 | te-cong | Tề Công | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn | 52480 | 0.145 | 1129 | 1746 | 0.198 | 50.67 | 233/300 | B | 0.70→0.70 |
| hero-448 | thien-quan | Thiên Quan | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 63670 | 0.233 | 1440 | 1253 | 0.126 | 63.56 | 127/165 | B | 0.70→0.70 |
| hero-449 | thu-ly | Thu Ly | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 51910 | 0.131 | 1010 | 1461 | 0.166 | 23.44 | 457/469 | C | 0.70→0.70 |
| hero-450 | ti-ba-tinh | Tì Bà Tinh | Chân nhân | Nội chính | Nông nghiệp | Đao thuẫn, Cung tiễn | 61870 | 0.222 | 1424 | 1258 | 0.127 | 60.01 | 159/150 | B | 0.70→0.70 |
| hero-451 | tiet-ac-ho | Tiết Ác Hổ | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 52180 | 0.138 | 1073 | 1535 | 0.176 | 40.16 | 310/344 | C | 0.70→0.70 |
| hero-452 | vuong-bao | Vương Báo | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51670 | 0.207 | 1781 | 847 | 0.297 | 36.46 | 348/351 | C | 1.00→1.00 |
| hero-453 | ac-lai | Ác Lai | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn, Đao thuẫn | 52060 | 0.133 | 1028 | 1495 | 0.168 | 30.04 | 413/387 | C | 0.70→0.70 |
| hero-454 | an-thanh-tu | Ân Thành Tú | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn, Đao thuẫn | 51910 | 0.133 | 1029 | 1481 | 0.169 | 25.60 | 448/463 | C | 0.70→0.70 |
| hero-455 | bach-tuoc-dong-tu | Bạch Tước Đồng Tử | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 64960 | 0.252 | 1565 | 1314 | 0.137 | 71.48 | 70/115 | A | 0.70→0.85 |
| hero-456 | chan-nhan-nha-chu | Chân Nhân Nhà Chu | Chân nhân | Nội chính | Nông nghiệp | Đao thuẫn, Cung tiễn | 60700 | 0.210 | 1367 | 1171 | 0.120 | 53.13 | 218/204 | B | 0.70→0.70 |
| hero-457 | chan-nhan-nha-thuong | Chân Nhân Nhà Thương | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 60940 | 0.213 | 1386 | 1187 | 0.122 | 55.34 | 199/172 | B | 0.70→0.70 |
| hero-458 | chan-nhan-yeu-toc | Chân Nhân Yêu Tộc | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 60490 | 0.198 | 1257 | 1206 | 0.121 | 49.84 | 238/233 | B | 0.70→0.70 |
| hero-459 | cuu-le | Cửu Lê | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn, Đao thuẫn | 51970 | 0.131 | 1013 | 1472 | 0.166 | 25.07 | 453/453 | C | 0.70→0.70 |
| hero-460 | dao-si-nha-chu | Đạo Sĩ Nhà Chu | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn | 51340 | 0.131 | 1041 | 1545 | 0.169 | 19.61 | 473/466 | C | 0.70→0.70 |
| hero-461 | dao-si-nha-thuong | Đạo Sĩ Nhà Thương | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn | 51100 | 0.126 | 999 | 1478 | 0.161 | 13.44 | 480/481 | C | 0.70→0.70 |
| hero-462 | dao-si-yeu-toc | Đạo Sĩ Yêu Tộc | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn, Đao thuẫn | 52240 | 0.143 | 1114 | 1602 | 0.174 | 43.83 | 280/324 | C | 0.70→0.70 |
| hero-463 | giap-si-nha-chu | Giáp Sĩ Nhà Chu | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 51400 | 0.203 | 1759 | 850 | 0.283 | 30.42 | 407/379 | C | 0.85→0.85 |
| hero-464 | giap-si-nha-thuong | Giáp Sĩ Nhà Thương | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51460 | 0.206 | 1780 | 859 | 0.287 | 33.33 | 377/349 | C | 1.00→1.00 |
| hero-465 | giap-si-yeu-toc | Giáp Sĩ Yêu Tộc | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51520 | 0.196 | 1683 | 915 | 0.281 | 31.71 | 394/407 | C | 1.00→1.00 |
| hero-466 | ha-chieu | Hạ Chiêu | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 51850 | 0.129 | 994 | 1420 | 0.160 | 20.26 | 472/475 | C | 0.70→0.70 |
| hero-467 | ho-ve-yeu-toc | Hộ Vệ Yêu Tộc | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 52090 | 0.208 | 1771 | 954 | 0.295 | 47.69 | 249/261 | C | 0.85→0.85 |
| hero-468 | kim-giac-dong-tu | Kim Giác Đồng Tử | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn, Đao thuẫn | 52030 | 0.135 | 1047 | 1504 | 0.171 | 31.91 | 390/402 | C | 0.70→0.70 |
| hero-469 | kim-ha-dong-nhi | Kim Hà Đồng Nhi | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 52030 | 0.132 | 1015 | 1488 | 0.168 | 28.10 | 429/448 | C | 0.70→0.70 |
| hero-470 | kim-tuoc-dong-tu | Kim Tước Đồng Tử | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51910 | 0.218 | 1883 | 816 | 0.321 | 44.52 | 275/382 | C | 1.00→1.00 |
| hero-471 | linh-tuoc-dong-tu | Linh Tước Đồng Tử | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn | 51970 | 0.136 | 1058 | 1659 | 0.187 | 33.76 | 374/451 | C | 0.70→0.70 |
| hero-472 | ly-cam | Lý Cẩm | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn, Đao thuẫn | 51670 | 0.126 | 976 | 1384 | 0.156 | 16.72 | 479/480 | C | 0.70→0.70 |
| hero-473 | man-hoang-chan-nhan | Man Hoang Chân Nhân | Chân nhân | Nội chính | Nông nghiệp | Đao thuẫn, Cung tiễn | 60910 | 0.212 | 1373 | 1174 | 0.120 | 54.34 | 207/201 | B | 0.70→0.70 |
| hero-474 | man-hoang-dao-si | Man Hoang Đạo Sĩ | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn | 51400 | 0.132 | 1047 | 1558 | 0.171 | 21.09 | 466/459 | C | 0.70→0.70 |
| hero-475 | man-hoang-giap-si | Man Hoang Giáp Sĩ | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51130 | 0.194 | 1679 | 808 | 0.270 | 24.99 | 454/441 | C | 1.00→1.00 |
| hero-476 | man-toc-chan-nhan | Man Tộc Chân Nhân | Chân nhân | Nông nghiệp | Nội chính | Đao thuẫn, Cung tiễn | 61450 | 0.210 | 1331 | 1269 | 0.127 | 55.80 | 192/164 | B | 0.70→0.70 |
| hero-477 | man-toc-dao-si | Man Tộc Đạo Sĩ | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 52120 | 0.141 | 1097 | 1575 | 0.171 | 39.40 | 320/362 | C | 0.70→0.70 |
| hero-478 | man-toc-giap-si | Man Tộc Giáp Sĩ | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51760 | 0.205 | 1762 | 950 | 0.297 | 39.86 | 318/313 | C | 1.00→1.00 |
| hero-479 | man-toc-ho-ve | Man Tộc Hộ Vệ | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51850 | 0.199 | 1696 | 920 | 0.282 | 37.05 | 340/364 | C | 1.00→1.00 |
| hero-480 | man-toc-tuong-quan | Man Tộc Tướng Quân | Giáp sĩ | Quân sự | Thủ thành | Trường kích, Kỵ binh | 51280 | 0.191 | 1648 | 879 | 0.268 | 27.75 | 431/427 | C | 0.85→0.85 |
| hero-481 | ngan-giac-dong-tu | Ngân Giác Đồng Tử | Đạo sĩ | Thương nghiệp | Nội chính | Cung tiễn, Đao thuẫn | 52120 | 0.137 | 1065 | 1524 | 0.176 | 36.98 | 341/359 | C | 0.70→0.70 |
| hero-482 | phi-liem | Phi Liêm | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 51700 | 0.127 | 979 | 1402 | 0.158 | 17.42 | 478/479 | C | 0.70→0.70 |
| hero-483 | phi-trong | Phí Trọng | Đạo sĩ | Nội chính | Nông nghiệp | Cung tiễn, Đao thuẫn | 52090 | 0.134 | 1036 | 1488 | 0.169 | 31.67 | 396/378 | C | 0.70→0.70 |
| hero-484 | tieu-tai-than | Tiểu Tài Thần | Chân nhân | Nội chính | Nông nghiệp | Đao thuẫn, Cung tiễn | 52450 | 0.086 | 531 | 469 | 0.047 | 23.02 | 460/354 | C | 0.70→0.70 |
| hero-485 | tuong-quan-nha-chu | Tướng Quân Nhà Chu | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51190 | 0.186 | 1607 | 867 | 0.260 | 26.20 | 441/438 | C | 1.00→1.00 |
| hero-486 | tuong-quan-nha-thuong | Tướng Quân Nhà Thương | Giáp sĩ | Thủ thành | Quân sự | Trường kích, Kỵ binh | 51220 | 0.188 | 1615 | 871 | 0.261 | 26.69 | 437/436 | C | 1.00→1.00 |
| hero-487 | vuu-hon | Vưu Hồn | Đạo sĩ | Công nghiệp | Thương nghiệp | Cung tiễn, Đao thuẫn | 51850 | 0.129 | 997 | 1434 | 0.162 | 20.86 | 468/467 | C | 0.70→0.70 |
| hero-488 | ly-tinh | Lý Tịnh | Giáp sĩ | Quân sự | Thủ thành | Đao thuẫn, Trường kích | 50500 | 0.173 | 1506 | 744 | 0.235 | 22.54 | 461/454 | C | 0.85→0.85 |
