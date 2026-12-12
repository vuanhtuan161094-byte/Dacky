# DACKY — PROG-R2 TOTAL PROGRESSION DESIGN

Date: 2026-12-12 ICT. Status: **DESIGN CANDIDATE COMPLETE — OWNER REVIEW REQUIRED; NO IMPLEMENTATION AUTHORIZATION**.
Branch: review/dacky-premium-visual-rebuild. Exact audited base: c4e4a452835f5f74f93e682fd69ccf5e5cdaa3b4. Inherits PROG-R1 audit (recovered prior discussion: 48 story quests, 33 mandatory/15 optional; 56/56 prior functional routes, 1,890 story vouchers; 80/200/360 daily, 180 weekly, tower 9,999, six R2 rates). No standalone PROG-R1 report found in the audited docs listing; do not claim full independent recovery of that report. Per-ID source and current consumers checked again. Military design is closed by [FINAL_MILITARY_DESIGN_PACKAGE](FINAL_MILITARY_DESIGN_PACKAGE.md); no reopening MIL/DB. Official runtime remains R10 bdd72935 / CI146 PASS; no new runtime test or HTML.
Authority: [CURRENT_RELEASE](CURRENT_RELEASE.md), [DECISIONS](../DECISIONS.md), D01–D08 unsuperseded LOCKs, latest explicit owner decisions. ONE GAME, Web Desktop/offline HTML, Save v4, production ×5, training ×10, march ×20, initial construction 3, strong-v2/restore-v1, R6 art and 151 VFX, 8906 and 18 set HOLD, also 5056 Guard HOLD per military package. No changes to runtime, Save, assets, LOCK, rewards, prices, source IDs, RNG, NPC strength, CI or main. No force push, Codex Cloud, broad QA, new currency or paid dependency. This is a single additive design document; no implied owner approval of new targets.

## 1. Progression architecture — three parallel tracks, not one fake endgame

- P1 Đế nghiệp: complete all 33 required objectives in the eight D07 chapters; all 48 including optional is a separate completion indicator. Chapter open uses required objectives, not claiming every reward; remember high-water/legacy evidence. Actual world unlock is max(legacy storyStage chapter, D07 open chapter); do not replace with D07-only gate. No mandatory optional task or new hard day lock.
- P2 Thiên hạ: earn land, maintain legal garrison and supplies, named city control, distinct mountain floor and strongpoint wins, 25 advanced Boss clears and 5 Bất Chu Sơn gates. The final story flag is not proof of all these. Conquest tracks unique valid wins and current control separately; repeated loot does not count as unique conquest; title lost must not erase valid historical victories or count as current control.
- P3 Thần đạo: chosen six commanders (roles and troop specializations), per-copy equipment and artifact evolution, skill progress, cultivation/ascension/rebirth/divinity. Distinguish current hero level from highest-ever level used by gates. No requirement to max all 100 roster heroes, 151 artifact IDs or 9,999 tower floors.
- Proposed dashboard goal “Bá chủ thiên hạ” = P1 complete AND 25 distinct advanced Boss first wins AND Buzhou 1–5 legitimately settled AND stable main six-squad army and core build milestones per §2. This is a display/goal definition candidate, no new reward, entitlement, persisted state or world gate. “Toàn tập” (48/48 story, all source-eligible collection goals, tower 9,999) remains post-year-one voluntary; HOLD not counted as completable.
- Keep regular challenge/hunt/cultivation selectable after every major milestone. No fake infinite rewards, mandatory logins, spending Xu, reset seasons or forced build homogenization. Day labels are planning checkpoints, not unlock conditions; show actual blocker and direct navigation.

## 2. 365-day milestone contract (B candidate; not measured gameplay)

Regular planning persona = five active UTC days/week, three flex daily claims, three weekly claims; real time, normal offline settlement, no fixture gifts, accelerated clocks, replay reward farming or paid resources. Use a fresh legitimate account. Below are goal bands to inspect with actual quotes/receipts. If an objective is blocked, show prerequisite and revise pacing rather than grant/nerf. Hero level targets refer to highest-ever unless stated; troop targets are ready headcount (not D02 weighted population or dispatch cap). Mountain target is highest actual floor within a single location with prerequisite chain; not cumulative wins. Boss target counts distinct IDs advanced:1..25, not arbitrary PvE victory. Named city target is current control, separate from founded satellite cities and historical conquests. Tower planning values follow §3, conditional on access and wins, no hard cap except live gate.

| Day | Story target completed | Capital / hero level | Legal active squads / ready army | Land raid level / connected owned land | Named cities held | Mountain floor / distinct Boss / Buzhou | Tower target | Build objective |
|---:|---|---|---|---|---:|---|---:|---|
| 1 | I | 2–3 / 1–20 | 1 / 20–100 | 1 / 0–1 | 0 | 0 / 0 / 0 | 0 | Tutorial real scout, 20 spear training, first raid, first production queues |
| 7 | II–III | 5 / 20–45 | 2 / 100–500 | 2–3 / 2–5 | 0 | 1 / 0 / 0 | 0–10 | Two role-distinct heroes, legal first equipment, market/altar/manor, tower eligibility |
| 30 | III–IV | 8–12 / 50–80 | 3–4 / 2k–8k | 5–8 / 8–15 | 0–1 | 3–5 / 0–3 / 0 | 34 | Four planned roles, eligible T1 artifact copies, first Cam exchange only after live PvE gate |
| 60 | IV–V | 12–16 / 65–100 | 4–5 / 8k–20k | 8–12 / 15–24 | 1 | 5–7 / 3–6 / 0–1 | 76 | Six-hero roster in progress; first Phi thăng only when actual item/gold/idle gate; 4713 ledger |
| 90 | V–VI | 16–20 / 80–120 | 5–6 / 15k–35k | 10–15 / 20–30 | 1–2 | 7–10 / 5–10 / 1–2 | 120 | Six core commanders, first ascensions, 6–12 eligible T2 copies; selective rare sets |
| 120 | VI–VII | 20–23 / 100–160 | 6 / 25k–60k | 15–20 / 25–40 | 2 | 10+ / 8–14 / 1–3 | 162 | Two complementary army loadouts, actual supply/repair and loss replacement plan |
| 180 | VII–VIII | 25–28 / 120–200 | 6 / 50k–100k | 20–25 / 35–50 | 2–3 | 10+ / 12–19 / 2–4 | 250 | T3 on 8–16 chosen copies subject to receipts, high-tier Boss gear gated by wins and real hero level |
| 270 | VIII | 30 / 160–250 | 6 / 100k–200k | 25–30 / 45–65 | 3–4 | 10+ / 19–24 / 3–5 | 376 | Specialize six commanders, planned Buzhou 5 entry only if ready >=100k; no free replacements |
| 365 | VIII + goals | 30 / 200–300 stretch | 6 / 100k–300k stretch | 30 / 50–80, within actual cap | 3–4 | 10+ / 25 stretch / 5 stretch | 512 | 18–24 T3 copies stretch, 6 functioning builds, role-specific skill milestones, stable recovery and logistics |

Not all bands can be presumed feasible together. Milestone D365 “Bá chủ” target specifically: 33/33 required (and report optional /15), capital30, six eligible deployed commanders and 100k ready troop entry gate for Buzhou5, 25/25 distinct advanced Boss wins and Buzhou5/5, hold ≥3 lawful named cities and ≥50 connected garrisoned lands within legal cap, at least 18 distinct eligible T3 copies on the six builds (not necessarily 24), tower ≥250 with 512 stretch, no negative ledger and recovery after one legal battle. Independent stretch goals: first hero Lv300 with 5 ascensions, one completed high-quality set for each of 6 roles, 24 T3 copies, 4 cities, 30-level land, 512+ tower. Requirements for actual build feasibility: exact legal equipment slot/level and artifact instance eligibility, distinct specialization choices, no 8906/HOLD, no bypass. A character may satisfy highest-level gate and then reset current level after ascension; require actual current combat capability on every dispatch. These are targets for evaluation, not proven deadlines. No arbitrary increase in rewards to force any date.

## 3. Deterministic planning budgets — no synthetic runtime acceptance

UTC-day and ISO-week source rules preserved. Day 1 assumed aligned Monday solely for comparable arithmetic; only count full seven-day blocks (weekly period may differ on an actual calendar). Activity days are first N days of each seven-day block. Active profiles: limited 3 days/week ×2 daily, 2 weekly; regular 5×3, 3 weekly; intensive 7×4, 4 weekly. Assumed rank transitions to mid/high after D30/D120, D14/D90, D7/D60 respectively. These are assumptions, not automatically earned ranks. Rank 4 requires prior rank3, 1,600 fame and 400 gold for promotion; rank11 requires prior10, 12,100 fame and 1,100 gold; all intermediate promotions sequential. Formula rank r=100r² fame and 100r gold. Rank tier fixed by first actual flex receipt of that day. Daily claims 20/50/90 per task, max 4; weekly 45×4. A delayed rank lowers receipts; legacy-period bridge preserved. No counting 1,075 historic ladder on top of flex.

| Day | Limited active days / recurring thẻ | Regular active days / recurring thẻ | Intensive active days / recurring thẻ |
|---:|---:|---:|---:|
| 7 | 3 / 210 | 5 / 435 | 7 / 740 |
| 30 | 14 / 920 | 22 / 2,940 | 30 / 5,880 |
| 90 | 39 / 4,140 | 65 / 10,470 | 90 / 24,120 |
| 180 | 78 / 11,290 | 130 / 29,775 | 180 / 58,860 |
| 365 | 157 / 27,940 | 261 / 68,790 | 365 / 130,320 |

Regular daily/weekly subtotals D7 300/135; D30 2400/540; D90 8850/1620; D180 26400/3375; D365 61770/7020. Theoretical all-year rank11+ max = 365×360+52×180=140,760 (not feasible from fresh account at rank0 without earning promotion; partial ISO weeks omitted). Up to 1,890 story + 1,690 achievement vouchers separately only if genuine one-time claims; no double count. Balance(t)=opening + actual daily/weekly/story/achievement/other canonical receipts − hero recruitment − artifact evolution − item exchange − all other voucher debits. No assumed spending income or chest parity. At D365 regular budget 68,790 before spend, not balance. Six recruits at max 800 each = 4,800; 24 eligible copies one branch each at actual 240–510 = 5,760–12,240; combined upper example 17,040, leaving 51,750 before gear/consumables and all other spending. D90 10,470 cannot fund upper example already; D180 29,775 can fund that arithmetic, not necessarily gate/availability. 18 T3 cost 4,320–9,180. No forced assignment of resources: suggest budget review at D30/90/180 with actual receipts, quote and missing materials. Four eligible artifact slots per hero is build-planning assumption, validate each real slot and copy, not a grant. For 150 non-held trees costs 240/270/300/330/360/510 per full branch from D04 data. 8906 excluded.
- Hero exchange quotes 80/160/400/800; max one hero/day, 10 shared orders/day, roster min(100,5+5*manor). Lý Tịnh special lv45 source base at price80/gate1 preserved. Other direct/hostel and starter actual gates preserved; no fictitious target probability. Hunt exact ID, challenge 1/3/5 by bracket and occupation; no bonus currency or duplicate hero grant.
- Gear budget: direct ordinary Cam 95–107 vouchers, one per UTC day after 3 distinct mountain wins OR 1 Boss win; high-level gear by E03 routes. Hoan Hi/Bá Vương exact 150 voucher target chests; one piece per set/week; Hoan Hi 3 distinct mountain wins, Bá Vương 2 distinct Boss wins in current ISO week, hero highest50/market and existing bag/owned gates. Six pieces =900 per set and at least six qualifying weekly periods, not six days. No forced Cam drops or generic chest.
- Shared 4713: MIL package: 20 pieces/24 Xu, max3 purchases/day, repeated Xu cap60/day conditional; with 50% allocation to this SKU and full hypothetical repeat Xu, 365-day floor(365*30/24)*20=9,120 pieces. Dedicated rare troops only would be at most 91,200 Thiên Đình or 45,600 Âm Dương; gear consumes same wallet, troop training and recovery consume actual other costs. No guaranteed access or output. Track paid shares separately; don't assume parallel full spend.
- Land income dampening F=1/(1+.04*max(0,N-10)), N=10/30/50/80 gives 1/.5556/.3846/.2632. Connected owned, supplied, garrisoned only; actual stock and cap. N=80 is a stretch, not promise of higher per-site yield. No automatic city conquest or income before settlement. Production ×5 remains canonical, don't reapply multiplier.

### Tower budget
Entry citadel>=5, highest hero>=20, actual eligible assigned hero and valid duel, 10 paid-by-attempt-count (free access) starts/UTC day, failure consumes attempt, floor only increases on actual victory, max9999. Universal ceiling D30/90/180/365 =300/900/1800/3650 only if unlocked from day1; minimal 1000 days even with all wins. Plan all profiles access no earlier than D8 for comparable budget (actual can be earlier/later). Active day attempts limited/regular/intensive 2/4/8; illustrative successful clears 1/2/4 per active day (50% planning yield, not predicted win probability). D30=11/34/92, D90=36/120/332, D180=75/250/692, D365=154/512/1432; regular started attempts D365 1024. Count only new floors, no fake replay wins. Weekly flex options avoid forced tower after cap. Preserve exact source tower floor rows and progression; no proposed compression.

### Hero EXP, room capacity, skill budget
Current local EXP formula cost from L to L+1 =100+34L², not recovered original source server table. Level resets to1 and XP0 for ascension and rebirth, highest preserved. Room phase=min(ascensionCount, max(earned Buzhou floor, count(tower thresholds 20/50/100/150/200), r2ContentPhase(floor(storyStage/3)))). Note R2 room phase reads legacy storyStage, not D07 chapter completion; do not silently equate. Current session 2/6/12h, max18h per hero UTC day, actual elapsed once; manor1/5/10/15/20 →1/2/3/4/6 simultaneous rooms, unavailable while governing/marching etc per quote. Source-specific books and XP buff unchanged; no duplicated XP, no auto point grant from rooms. Phase0/1/2/3/4/5 cultivation rates 10k/35k/70k/120k/200k/250k EXP/h; battle XP 5k/12k/25k/45k/75k/100k, skill points 600/900/1500/2400/3600/4800 (eligible non-tower win; loss half; tower XP exact row; use real participation/consumer). Room boost/other eligible buffs change pacing, never presume them. 
| Leg from level1 | EXP to gate | Best base room rate assuming all phase content gates earned | Base hours |
|---|---:|---:|---:|
| 80 | 5,702,220 | 10,000 | 570.222 |
| 120 | 19,351,780 | 35,000 | 552.908 |
| 160 | 46,002,940 | 70,000 | 657.185 |
| 200 | 90,007,700 | 120,000 | 750.064 |
| 250 | 176,047,150 | 200,000 | 880.236 |
| 300 | 304,501,600 | 250,000 | 1218.006 |
Total 4628.621 room-hours (~258 days at 18h every day). This is conditional base-rate arithmetic assuming all phase gates and materials, not an achievable timeline proof or universal minimum (battle, books, buffs, higher source base levels affect it). Lý Tịnh lv45→80 4,699,240 XP before other rewards. At regular 261 active days ×6h=1,566 room-hours for one focal hero (×18h=4,698 near theoretical ideal but conflicts with combat/assignment unless managed). Full six heroes with same curve not a credible mandatory annual goal; choose one focal ascension path, keep other heroes usable, rotate room hours and dispatch. Rebirth adds reset cost; not included in above. Buzhou rooms book IDs 8902/8903/8904/6316/8905; 12h exact floor cleared and cooldown 2/2/5/4/30 days, one hero per floor, actual completed receipt. Stronghold contribution and land/scout EXP source ID routes unchanged.
Skill: one Lv50 1,187,100 points including advanced per MIL; six Lv50 7,122,600 per hero. At highest phase 4,800 points per eligible win = ceil(1,187,100/4800)=248 and ceil(7,122,600/4800)=1484 win-equivalents for one hero if all points usable. Six heroes total 42,735,600 points, not 1484 total unique battles guaranteed; validate per-participant earning and meaningful caps. Keep MIL skill caps and scope, no new sources. Day365 candidate: two role-relevant skills per commander ≥Lv20, one focal skill near effective cap; optional max one skill rather than all 36 Lv50. 
Artifact maturity: tier I/II/III minimum account days30/90/180 AND per-copy 30/90/180 valid cast receipts AND exact node costs, branch, idle, eligibility. Actual recordArtifactMastery at audited HEAD dedupes one copy per battle and ignores canceled cast, cap180; historical R5 design says per-copy per UTC day. This discrepancy requires separate owner decision before changing policy; no correction or interpretation as daily limit in this document. Calendar floors remain. Repeat actual valid battle only, never grant from time alone.

## 4. World conquest contract — from tactical raid to stable dominion

Current canonical map catalog: 512×512; 73 city identities, 624 mountain locations, 27 strongpoints, 5 advanced fields, 30 land levels; 25 advanced bosses across 5 fields; Buzhou 5 gates. Catalog entries are not guaranteed active/accessible: HOLD/identity/reach rules remain. Not all world cells are conquerable. At capital30 and tech19<=30 ordinary territory cap min(150,8+2*30+floor(30/2))=83, not150; named city cap min(5,1+floor(30/8))=4, not5. Distinct concurrent satellite-city caps separate. Deployment min(6,1+floor(citadel/4)); levels 4/8/12/16/20 unlock 2/3/4/5/6 squads. Named city held gate at capital8/16/24 ->2/3/4 named slots; actual conquest still requires valid source identity, wall, siege victory, garrison and elapsed occupation. Land reach 8+floor(citadel/2), 23 traversable cells at 30, connected land rules enforced. Generated land 1–3 requires capital1, 4–30 requires capital (L−2), e.g. land8→6, 15→13, 20→18, 25→23, 30→28. Existing normal land occupation 5+2L minutes; named city occupation 30+3 wall level per D06 authority, inspect exact consumer on future implementation. Raid only loot, no title; settlement must reserve target owner version, survivors/garrison, cap and reach, not pay/transfer twice. Manual army arrival waits for explicit order; no skip or automatic victory. Capture loss stops future income/privileges, retains earned assets and historical legitimate first-win receipts. Never count held, unresolved legacy-only IDs, nontransferable capital or reserve terrain as required targets. No map regeneration.
- W1 reconnaissance: choose accessible resource sites, scout receipt reveals real opponent and route; first raid after legal dispatch. W2 local economy: connect 8–15 lands, preserve wounded, no conquest at expense of food collapse. W3 regional: higher land and first named city, cap check, stable route/supply. W4 regional power: distinct strongpoint fights and 2–3 held named cities, repeat PvE for gear; no simultaneous siege beyond legal queue/garrison. W5 imperial: high fields Boss/Buzhou chain, four held named cities optional, 50–80 connected lands; survive actual fight and recover. These five labels are guidance, not new prerequisites.
- Conquest score proposed as dashboard counts, not stat buffs: 25 boss distinct /25; 5 Buzhou /5; strongpoint distinct /27 source catalog (only eligible denominator; show HOLD excluded); named distinct historical /73 catalog with current cap /4; mountain distinct actual playable floor wins and location chain completion (do not substitute 624 for floor count). Owned land current/actual cap, connected and garrisoned counts; raid wins by level and unique target. No summed weighted “power” or invented rewards. First-clear proofs must be exact existing pveWins/settlement; no extrapolation from prior prepared snapshot.
- Five advanced fields each 5 Boss: predecessor chain within each field, not fabricated cross-field gate. pveLock uses actual node chapter (ceil encounter level/10 bounded1..8), predecessor, same-day receipt and special gates. No one universal campaign power number. High repeat gear: IDs16–19 gear Lv81–90 with 10 distinct prior Boss wins, IDs20–22 Lv91–100 with 15, IDs23–25 Lv101–108 with 20; require prior clear/first receipt, repeat gear category roll, real dispatch hero level within band; prior clear ≠ eligible drop. 6 mountain +2 Boss G01 eligible loot settlements/day, once per node/day, pending capacity checked; not general attempt caps. Actual Buzhou sequence1→5, all waves required, no intermediate first reward, cleared gates not repeatable; first entry to4 needs25k ready headcount, 5 needs100k; genuine started siege with remaining waves may resume after regrouping under existing exception. Preserve per-wave ≤6 squad and exact legal march capacity, no fictitious source hero-count requirement imposed over actual pveLock.
- After D365: optional defend/conquer new regions while respecting cap, rotate named city holdings with valid loss/abandonment, tower deeper, specialize alternate teams, choose targeted rare sets, develop second build. No endless inflation or repeated account-completion payout. Daily/weekly flex stays bounded; no new mandatory season or reward track.

## 5. Unlock matrix — existing gates vs proposed navigation

| ID | Feature | Actual gate and evidence | Failure / guidance |
|---|---|---|---|
| U01 | D07 chapter I | initialized valid account | tutorial links, no paid gate |
| U02 | Chapters II–VIII | preceding required tasks done or legitimate high-water evidence; 33 mandatory total | direct first unmet objective, optional independent |
| U03 | World chapter | max(legacy chapter, D07 open chapter) | display both sources, no circular dependency |
| U04 | Development | exact existing building/tech quote, queue and resource capacity | show next required level/material/time; no free upgrade |
| U05 | Rank tier 1/2/3 | official0–3/4–10/11–19; sequential promotion | rank/fame/gold, first claim fixes tier |
| U06 | Roster and recruitment | manor cap, canonical route/quote and actual bag or roster capacity | missing gold/jade/voucher, source level gate, one/day |
| U07 | Earned hero hunt | exact selected ID and 1/3/5 actual post-selection role receipts, normal earned quote | show exact objective and price, no bonus or auto claim |
| U08 | Squad count | min(6,1+floor(capital/4)); live assigned/available hero and legal troops | direct deployment screen, no reserve spill |
| U09 | Land raid | valid site, capital by land level, chapter if non-generated, stock/cooldown, dispatch | scout/upgrade or wait |
| U10 | Land occupation | U09 legal battle, cap/reach, surviving garrison, elapsed and owner version | no title on raid/defeat, reconnect |
| U11 | Named city | verified mobileCityId/wall, cap min(5,1+floor(capital/8)), siege/occupation | no legacy alias, no full-map instant control |
| U12 | Tiên Sơn | actual node chapter, previous floor receipt, daily repeat rule, legal dispatch | exact next floor, no fake win |
| U13 | Phong Thần Tháp | city5, highest hero20, eligible assigned hero, 10 attempts/day | missing hero/attempt, no replay grant |
| U14 | Boss | actual node chapter and previous within field, daily repeat, legal dispatch | point to actual next boss |
| U15 | Buzhou 1–3 | node chapter, predecessor and all actual waves | show remaining wave, actual survivors |
| U16 | Buzhou 4 | U15 plus first-entry ready25k | count actual eligible reserve+assigned headcount, resume exception unchanged |
| U17 | Buzhou 5 | U15 plus first-entry ready100k | same, no free force |
| U18 | Tiên cảnh | manor1/5/10/15/20 slots, idle, <300, duration, 18h UTC | queue/return hero, no gold/food training |
| U19 | Buzhou cultivation | actual floor won, 12h, book cooldown and valid source ID, one hero/floor | no books before completion |
| U20 | Phi thăng | current lv80/120/160/200/250, exact Lệnh Phi Thăng/gold, idle | reset lv1, retain highest; no calendar substitute |
| U21 | Chuyển sinh | ascended, current lv>=59, lò luyện, idle/gold, cap5 | show reset and root bonus |
| U22 | Phong thần/thần thông | ascended/deified and actual growthQuote, idle/gold, cap20 | no skill from cultivation |
| U23 | Artifact evolution | exact copy, eligible supported branch, day30/90/180, receipts30/90/180, vouchers and idle | distinguish calendar from earned mastery; HOLD intact |
| U24 | Chiến Kỹ | actual skillQuote, points/idle, max50; MIL caps | display effective marginal effect; no false extra effect |
| U25 | Ordinary Cam | ≥3 distinct Tiên Sơn wins or ≥1 Boss win, item quote and daily cap | no price/rate changes |
| U26 | Hoan Hi/Bá Vương | exact 150-voucher chest IDs, highest50, market, weekly3 mountain/2 Boss, one piece/set/week | atomic bound once, no duplicate |
| U27 | High Boss gear | repeat clear+receipt, prior 10/15/20 Boss IDs, actual dispatch hero lv, gear roll | no promised drop |
| U28 | Special troops | per-ID D08 building/tech/city/Buzhou/Boss gate, shared 4713 and weighted population | actual quoteTraining, no change to source gate |
| U29 | G01 reward | victory, 6 mountain/2 Boss eligible daily settlements, per-node, pending capacity, actual reward joins | pending escrow exact item, no duplicate claim |
| U30 | Endgame dashboard | §2 goal metrics, existing earned receipt/state only | display incomplete goals; **no new hard gate, reward or persisted flag** |

## 6. All 48 story tasks and exact requirements (source projection)
Projection from D07_02_PROGRESSION_AND_RECRUITMENT and d07-runtime.js. Required/optional preserved; total 33/15. No new task IDs, rewards or changes to any existing objective.
| Ch | Exact ID | Name | Status | Objectives (AND) | Voucher |
|---:|---|---|---|---|---:|
| 1 | d07-c1-q1 | An cư lập nghiệp | Bắt buộc | building:housing ≥ 2; building:farm ≥ 1 | 0 |
| 1 | d07-c1-q2 | Khai mở sản xuất | Bắt buộc | building:grove ≥ 1; building:mine ≥ 1; building:foundryfield ≥ 1 | 0 |
| 1 | d07-c1-q3 | Thỉnh tiên | Tùy chọn | building:altar ≥ 1; building:manor ≥ 1; heroRecruited ×1 | 20 |
| 1 | d07-c1-q4 | Luyện thân vệ | Bắt buộc | trainingCompleted ×20 unitId=1000 | 0 |
| 1 | d07-c1-q5 | Phối quân và trinh sát | Bắt buộc | squadAssigned ×1; landScoutSettled ×1 minTargetLevel=1 | 0 |
| 1 | d07-c1-q6 | Xuất quân đầu tiên | Bắt buộc | landRaidWon ×1 minTargetLevel=1 | 20 |
| 2 | d07-c2-q1 | Củng cố Tử Vi Thành | Bắt buộc | building:citadel ≥ 3 | 0 |
| 2 | d07-c2-q2 | Tu tiên căn bản | Bắt buộc | technology:tech-01 ≥ 1; technology:tech-09 ≥ 1 | 0 |
| 2 | d07-c2-q3 | Rèn trang bị | Tùy chọn | eligibleGearEquipped ×1 | 20 |
| 2 | d07-c2-q4 | Cướp đất cấp 2 | Bắt buộc | landRaidWon ×1 minTargetLevel=2 | 0 |
| 2 | d07-c2-q5 | Lập lãnh địa | Bắt buộc | landCaptureSettled ×1 minTargetLevel=1 | 30 |
| 2 | d07-c2-q6 | Bảo vệ dân | Tùy chọn | garrisonSettled ×1 | 0 |
| 3 | d07-c3-q1 | Thành trì cấp 5 | Bắt buộc | building:citadel ≥ 5 | 0 |
| 3 | d07-c3-q2 | Khai thị | Tùy chọn | building:market ≥ 1; marketTradeSettled ×1 | 0 |
| 3 | d07-c3-q3 | Thần tiên trưởng thành | Bắt buộc | highestOwnedHeroLevel:account ≥ 20 | 30 |
| 3 | d07-c3-q4 | Tiên Sơn sơ nhập | Bắt buộc | mountainFloorWon ×1 minTargetLevel=1 | 40 |
| 3 | d07-c3-q5 | Cường hóa lần đầu | Tùy chọn | gearEnhanceSucceeded ×1 | 0 |
| 3 | d07-c3-q6 | Phối quân hai đạo | Bắt buộc | armyDispatchSettled ×1 minSquads=2 | 0 |
| 4 | d07-c4-q1 | Thành trì cấp 8 | Bắt buộc | building:citadel ≥ 8 | 0 |
| 4 | d07-c4-q2 | Đánh đất cấp 5 | Bắt buộc | landRaidWon ×1 minTargetLevel=5 | 40 |
| 4 | d07-c4-q3 | Tạo thành phụ | Tùy chọn | secondaryCityFounded ×1 | 0 |
| 4 | d07-c4-q4 | Hậu cần thực tế | Tùy chọn | convoyDelivered ×1 | 30 |
| 4 | d07-c4-q5 | Khiêu chiến Tháp | Bắt buộc | towerFloorWon ×1 minTargetLevel=1 | 40 |
| 4 | d07-c4-q6 | Tiên Sơn tầng 3 | Bắt buộc | mountainFloorWon ×1 minTargetLevel=3 | 50 |
| 5 | d07-c5-q1 | Thành trì cấp 12 | Bắt buộc | building:citadel ≥ 12 | 0 |
| 5 | d07-c5-q2 | Liên minh | Tùy chọn | allianceJoined ×1 | 0 |
| 5 | d07-c5-q3 | Thần tiên cấp 50 | Bắt buộc | highestOwnedHeroLevel:account ≥ 50 | 60 |
| 5 | d07-c5-q4 | Tiên Sơn tầng 5 | Bắt buộc | mountainFloorWon ×1 minTargetLevel=5 | 70 |
| 5 | d07-c5-q5 | Giữ đất cấp 5 | Tùy chọn | landCaptureSettled ×1 minTargetLevel=5 | 0 |
| 5 | d07-c5-q6 | Đất hoang cao cấp | Bắt buộc | landRaidWon ×1 minTargetLevel=8 | 60 |
| 6 | d07-c6-q1 | Thành trì cấp 16 | Bắt buộc | building:citadel ≥ 16 | 0 |
| 6 | d07-c6-q2 | Tăng cường chỉ huy | Bắt buộc | technology:tech-13 ≥ 10 | 0 |
| 6 | d07-c6-q3 | Phong Thần tầng 10 | Bắt buộc | towerFloorWon ×1 minTargetLevel=10 | 80 |
| 6 | d07-c6-q4 | Thần tiên cấp 80 | Bắt buộc | highestOwnedHeroLevel:account ≥ 80 | 80 |
| 6 | d07-c6-q5 | Phi thăng đầu tiên | Tùy chọn | heroAscended ×1 | 0 |
| 6 | d07-c6-q6 | Bất Chu Sơn cửa 1 | Tùy chọn | buzhouFloorWon ×1 floor=1 | 100 |
| 7 | d07-c7-q1 | Thành trì cấp 20 | Bắt buộc | building:citadel ≥ 20 | 0 |
| 7 | d07-c7-q2 | Lãnh binh sáu đội | Tùy chọn | armyDispatchSettled ×1 minSquads=6 | 0 |
| 7 | d07-c7-q3 | Đất hoang cấp 15 | Bắt buộc | landRaidWon ×1 minTargetLevel=15 | 100 |
| 7 | d07-c7-q4 | Tiên Sơn tầng 10 | Bắt buộc | mountainFloorWon ×1 minTargetLevel=10 | 100 |
| 7 | d07-c7-q5 | Công phá danh thành | Tùy chọn | namedCitySiegeWon ×1 | 100 |
| 7 | d07-c7-q6 | Thần tiên cấp 100 | Bắt buộc | highestOwnedHeroLevel:account ≥ 100 | 0 |
| 8 | d07-c8-q1 | Thành trì cấp 25 | Bắt buộc | building:citadel ≥ 25 | 0 |
| 8 | d07-c8-q2 | Đất hoang cấp 20 | Bắt buộc | landRaidWon ×1 minTargetLevel=20 | 120 |
| 8 | d07-c8-q3 | Thiên Đình đại trận | Tùy chọn | advancedBossWon ×1 bossId=1 | 150 |
| 8 | d07-c8-q4 | Bất Chu Sơn cửa 5 | Tùy chọn | buzhouFloorWon ×1 floor=5 | 200 |
| 8 | d07-c8-q5 | Phong Thần tầng 50 | Bắt buộc | towerFloorWon ×1 minTargetLevel=50 | 150 |
| 8 | d07-c8-q6 | Tử Vi Thành viên mãn | Bắt buộc | building:citadel ≥ 30 | 200 |

## 7. Decisions requiring owner review (PROG-D01–D10)
All B recommendations are design proposals, not approved merely because C selected research scope.
| ID | A | B (recommended) | C |
|---|---|---|---|
| D01 | one story-only ending | three parallel completion tracks, optional composite title | require all collection/tower for ending (reject as year-one) |
| D02 | no calendar guide | target bands at 1/7/30/60/90/120/180/270/365; no hard day locks | hard date gates (changes LOCK; out of scope) |
| D03 | story flag as endgame | 25 distinct bosses + Buzhou5 separate from Chapter VIII | force optional quests into mandatory (not authorized) |
| D04 | only conquest count | current title + connected/garrisoned counts + historical first wins | raise territorial cap (LOCK; not authorized) |
| D05 | 365d require all 9999 | tower independent; 250 floor target / 512 regular stretch | compress floors or add attempts (not authorized) |
| D06 | max all heroes | focal ascension, six viable builds, optional max hero | increase XP/reset curves (not authorized) |
| D07 | spend all vouchers on gear | track one shared budget and per-copy goals | add currencies or payouts (not authorized) |
| D08 | no endgame direction | exact route-specific Boss/sets/artifact goals, optional post365 | inflate NPC/drop rates (not authorized) |
| D09 | calendar unlock list | quote-backed unlock matrix and blocker navigation | substitute power score for actual gates (not authorized) |
| D10 | declare 365d PASS from prepared fixtures | earned-account evidence gates, no new runtime work now; note mastery per-battle vs historic day conflict for separate owner review | change runtime/Save/LOCK now (explicitly prohibited) |

## 8. Future implementation / acceptance (not executed)
Only after separate explicit owner authorization; minimal exact-HEAD checks on current implementation. Use existing state/receipts to derive read-only progress; no Save format change, no materializing invented achievements. Test no duplicated reward/receipt, rollback, existing legitimate prior progression, current vs historic counters.
| Req | Contract | Acceptance evidence |
|---|---|---|
| P01 | Three independent goal panels | fresh and legitimate migrated save show correct 33/48, optional 15, boss25 and Buzhou5; no existing gate changes |
| P02 | All 48 story objectives | compare exact 48 IDs/33 mandatory/15 optional against source, actual receipts, legacy high-water safe; no new payouts |
| P03 | Earned pacing | record at D1/7/30/90/180/365 actual elapsed, active time, level, rank, resources, queue/army, receipts; no accelerated fixture/gifts passed as earned; explain missed targets |
| P04 | Shared budgets | voucher and Xu sources/sinks reconcile to balances, legacy bridges once, four flex limit, no repeated claim |
| P05 | Tower | city5/hero20 gate, start consumes attempt, 10/UTC day, one new floor per real win, no clear on retreat, actual tier gate |
| P06 | World | 30 levels, range/cap and distinct held city/land counts; raid no title, timed occupation and loss/reconnect, existing identity preserved |
| P07 | Boss and Buzhou | 25 unique advanced IDs, predecessor per field, high-tier gear bands, wave sequence 1–5, actual 25k/100k gate/resume, no fake first clear |
| P08 | Hero growth | local XP exact curve, phase min(ascension,earned content), level reset vs highest, manor room cap and 18h, book and material ledger |
| P09 | Build maturity | 18/24 target copies with actual eligible per-copy casts/day/quote, 8906 and other HOLD excluded, no mastery semantic change without owner review |
| P10 | Skills and gear | actual skill points and effective cap, per-copy gear ownership/level, bound rare chest, correct E03 prior-wins and eligible gear category |
| P11 | Long term sustain | earned losses, wounds, training, food, stationing, route, replenishment; no negative inventory, no free rescue; record unmet target before balance proposal |
| P12 | Preservation | ONE GAME R10, Save v4, existing receipts, old saved battle snapshot, source IDs, ×5/×10/×20, strong-v2/restore-v1, R6, 151 VFX, all HOLD and LOCK; no broad QA, no render |

## 9. Evidence and remaining limits
Audited direct consumers at exact base: [engine.js](../src/engine.js) (unlockedChapter, officialPromote, ascension, tower, settlement), [d07-runtime.js](../src/d07-runtime.js), [d07-flex-runtime.js](../src/d07-flex-runtime.js), [d08-content-runtime.js](../src/d08-content-runtime.js), [d08-content-data.js](../src/d08-content-data.js), [d08-runtime-data.js](../src/d08-runtime-data.js), [d06-world-data.js](../src/d06-world-data.js), [d06-geography.js](../src/d06-geography.js), [territory-r5.js](../src/territory-r5.js), [pve-campaign.js](../src/pve-campaign.js), [hero-progression-r2.js](../src/hero-progression-r2.js), [hero-rules-d01.js](../src/hero-rules-d01.js), [simulated-world.js](../src/simulated-world.js), [g01-pve-reward.js](../src/g01-pve-reward.js), [artifact-evolution.js](../src/combat/artifact-evolution.js). Relevant authority: [D07 per-chapter progression](D07_02_PROGRESSION_AND_RECRUITMENT.json), [flex/hunt approved closure](QUEST_LONG_TERM_PRODUCT_CLOSURE_20261209.md), [long-term progression](LONG_TERM_PROGRESSION_C_20261209.md), [hero R2](HERO_PROGRESSION_IMPLEMENTATION_R2_20261210.md), [D06 handoff](D06_FINAL_DESIGN_HANDOFF.json) (historical candidate clauses do not override actual approved consumer), [E03](E03_ENDGAME_SPECIALIZATION_20261209.md), [E05](E05_FINAL_PRODUCT_CLOSURE_20261210.md), [artifact evolution exact costs](D04_08_R5_ARTIFACT_EVOLUTION_DESIGN.json), [military package](FINAL_MILITARY_DESIGN_PACKAGE.md).
Static source read and deterministic arithmetic only. Existing official CI146 proves limited fresh-start flow and prepared late fixtures, not full natural 365-day campaign. No independent new actual gameplay measurements, no full 365d economy simulation, no original-source XP/loot probability claim. Rank dates, win yield, milestone bands, goal name and thresholds, activity profile and 18/24 specialization target chosen as candidates in this research, not existing LOCK. Explicitly flag potentially overambitious D365 25 Boss / Buzhou5 / Lv300 vs available XP, rare material, legal losses and logistics; those are stretch/acceptance targets to verify through actual earned play, not guaranteed. Exact hero copy choices, total material and resource quote budgets and complete per-boss victory feasibility remain OPEN until actual route selection and earned evidence; do not synthesize missing values. Historical daily artifact mastery rule differs from runtime battle-dedup; preserve both records and runtime unchanged. Current release index remains unchanged. No additional work or implementation authorized by this document.
