# D01 — DIVINE BUILD DEPTH (DB01–DB06)

Date: 2026-12-09. Research/design checkpoint, not a new gameplay lock or runtime feature. Parent `af481ce11affe8a051e890be3a5d4163b4eeb60e`, exact CI71 run 48212218921 PASS (Chromium job, frozen verification, build, G00/G03 browser/pointer workflow). GitHub artifact 16241666802, reported digest sha256:806dd36a47595b0308b62a5ed17ba9dc7b234a77a8c8cf7d45181e963b8db01b; metadata checked, archive not downloaded or images independently reviewed in this design pass.

## Authority and boundaries

Owner B: deepen distinct builds using actual attributes, specialties, divine skills and artifact combinations; do not equalize endgame damage. ONE GAME, Save v4, no main merge, no NPC nerf, no source-rate modification, no new arbitrary damage multipliers, no occupation lock beyond existing eligibility. The preceding Owner A soft-v1 supersedes only D01-01B's hard attack/defense command caps for new native battle inputs. D01–D08 and other previously locked mechanics remain. All six learned common skills can operate together; prioritizing a skill is an investment choice, not disabling other learned skills. One active squad per side, reserve never casts or buffs another active squad, six deployed max, four artifact slots per hero, two distinct valid casts per round. Preserve ownership, actual MP debits, frozen legacy snapshot policy and one source hero instance.

Authority files: src/hero-rules-d01.js (level300, ascension5 at 80/120/160/200/250, rebirth5, divine20, skill50, potential high-water, talent5); src/engine.js (ascend/rebirth/deify/trainDivine/allocatePotential/skill actions); src/combat/hero-progression.js; src/combat/product-v13.js (shared stats and soft-v1); src/d08-content-data.js (D08_HERO_ROWS 482: 203 Giáp sĩ / 174 Đạo sĩ / 105 Chân nhân); src/combat/specialty-d02.js; src/combat/army-battle.js; src/combat/legacy-duel.js; docs/D03_04_ARTIFACT_SKILL_SOURCE_AUDIT.json; src/combat/artifact-exclusive-data.js, artifact-evolution-data.js, artifact-expanded.js and their exact-ID consumers; src/combat/gem-d04-data.js and gem-d04.js. Source D08 identity and typed effects include previously approved local mappings; do not mislabel extrapolated growth as verified original game mechanics.

## 1. Five-attribute authority

| Attribute | Existing direct consumer | Build implication / do not assume |
|---|---|---|
| Dũng vũ (physical) | personal attack; soft-v1 raw command attack uses .0005*final attack | Best direct attribute coefficient for army offense. Not automatic damage to hero from every army hit. |
| Đạo pháp (arcane) | personal magic; .00015*final magic in raw command attack; legacy duel magic damage/mana drain | Magic-oriented duels and some army command. Does not directly multiply artifact percentages, or grant extra MP. |
| Mưu lược (strategy) | defense and resistance each round(.3*strategy + corresponding .2*resource); duel speed round(10+.4*strategy) | Personal initiative, resistance and army defense via final defense. Army initiative instead uses active troop speed and specialty; no new bridge. Common skill named Mưu lược is NOT automatic scaling from this attribute. |
| Thể lực (vitality) | personal maxHP; .2 contribution to personal defense, then command defense | Commander survival and army defense. Fatigue law unchanged; cannot guarantee no fatigue by HP alone. |
| Tinh lực (spirit) | maxMP; .2 contribution to resistance | More paid artifact/spell casts, resistance. No universal artifact damage boost. |

SourceGrowth local extrapolation rates per level (physical, arcane, strategy, vitality, spirit): Giáp sĩ [3,1,1,9,4], Đạo sĩ [1,3,1,5,8], Chân nhân [1,1,3,7,6]. Growth factor=(1+root/100)*exact coefficient*(1+.10*ascensionCount). Rebirth action adds 1 root per reset, max 5; potential budget gains 10 per rebirth, no second reset stat multiplier. Ascension action sets level1, increases growth factor, preserves existing progression per lock; source retained legacy stats consumed if present. Divine +3%/level for attack, magic, defense, resistance, maxHP, maxMP, not speed; talent is exact stat and +2% per rank for these six examples. At highest level300 with five rebirths and no gifts: 1550 total potential, minus previously allocated points, not 1550 additional points on every reset. No automatic free respec; no new progression caps. The soft-v1 function is r for r<=k, k+k*ln(r/k) otherwise, k=1 attack/.3 defense; raw ratio from final stats. No cap on that post-knee growth, still diminishing returns. Do not reapply growth inside army consumer.

## 2. Six candidate builds (not prescribed classes)

All six use 1550 potential total. Exact D08 IDs, talent stat and specialty. P/A/S/V/M = Dũng vũ/Đạo pháp/Mưu lược/Thể lực/Tinh lực. Four distinct artifact IDs per row, all 24 IDs distinct across this demonstration, exact source occupation "Mọi nghề"; ownership/acquisition, level and available slots must be checked at the point of equipping. No grants, no claim of an earned full build.

| Build | Hero / profession / D08 talent / specialty | P/A/S/V/M | Suggested artifacts (IDs) | Investment priority, deployment |
|---|---|---|---|---|
| DB01 Phá trận | na-tra · Na Tra · Giáp sĩ · defense · Trường kích/Kỵ binh | 950/0/0/350/250 | 5047,8839,8958,5066 | Truy kích then Mưu lược; cavalry or spear according to target counter. Strong opening, direct troop loss plus normal damage. |
| DB02 Chiến thần thiết vệ | duong-tien · Dương Tiễn · Giáp sĩ · maxHp · Trường kích/Kỵ binh | 450/0/250/700/150 | 8840,5101,8960,5048 | Ban phúc, Né chiêu, Tử chiến, Trùng sinh; keep own active squad and commander alive, restore losses, counterattack. Not a forced low-HP exploit. |
| DB03 Đấu pháp thiên sư | khuong-tu-nha · Khương Tử Nha · Đạo sĩ · magic · Đao thuẫn/Cung tiễn | 0/1000/150/0/400 | 8901,5043,5106,8829 | Duel magic/mana drain, army: Mưu lược then Truy kích; use one cancellation + one direct loss when relevant. Do not claim army artifacts cast in standalone personal tower duel. |
| DB04 Pháp bảo liên hoàn | nam-cuc-tien-ong · Nam Cực Tiên Ông · Đạo sĩ · maxMana · Cung tiễn | 0/350/0/0/1200 | 9039,8959,5107,5118 | Sustain paid casts, then Truy kích advanced; strong against large active enemy squad if casts succeed. Low-cost fallbacks when MP/level insufficient. |
| DB05 Hộ trận trường kỳ | loi-chan-tu · Lôi Chấn Tử · Chân nhân · resistance · Đao thuẫn/Cung tiễn | 0/0/650/600/300 | 5040,5041,5113,9037 | Mưu lược, Ban phúc, Né chiêu, Trùng sinh. Durable shield deployment; defense artifact or anti-artifact as situation requires. |
| DB06 Trấn áp thiên cơ | le-son-lao-mau · Lê Sơn Lão Mẫu · Chân nhân · resistance · Đao thuẫn/Cung tiễn | 0/0/1000/150/400 | 9035,8909,5103,8841 | Duel initiative, defensive resistance; in army select counter-artifact/absorption according to threat, not unconditional seal. Mưu lược, Truy kích, Né chiêu. |

All builds may learn every common skill. These are illustrative hero choices and suggested allocation paths; not new stat bonuses, fixed build constraints, forced auto-allocation, or promises of wins. Specialty ratio grows 5/7.5/10/12.5/15% at XP 0/500/1500/3500/7500 for matched family only; normal source specialty multiplier is applied once to attack/defense/life/speed. Respect current specialty XP eligibility. Gem choices can differentiate further: 7638/7639/7640 increase corresponding item base attribute by 50% (not hero total); 7642 is a 10% chance of +100% army damage, existing proc group cap 2x, not permanent doubling. No double counting of gems, set bonuses, talents, reset or artifact evolution.

## 3. Exact artifact combinations

| Build | Opening pair / base MP budget | Situational and progression rationale |
|---|---|---|
| DB01 | 8958 Linh Chùy Chiến Thần (+30% attack/+30% defense, level101, 1000 MP) + 8839 Bảo Tháp Phục Yêu (-20% current living enemy, level1, 250 MP) =1250 | 5047 Bánh Xe Phong Hỏa (+15% attack; Na Tra exclusive 16.5%, level50, 150 MP) or 5066 Hoa Hồ Điêu Tử Kim (-13%, level1, 150 MP) for budget. Do not stack same signed buff group as if independent. |
| DB02 | 8840 Đao Tam Tiêm Lưỡng Nhận (+30% attack; Dương Tiễn exclusive 33%, -7% enemy living, level1, 250 MP) + 8960 Pháp Trần Khô Mộc (+25% defense, restore25% initial deployed capped by losses, level101, 1000 MP) =1250 | 5101 Thương Bá Vương Hoàng Long (restore14% initial +20% attack, level90, 400 MP) if losses justify; 5048 Khiếu Thiên Khuyển (attack15%, exclusive16.5%, level50, 150 MP) cheaper. No recovery past initial squad. |
| DB03 | 8901 Thần Quang Ngũ Sắc (cancel artifact +16% enemy living loss, level10, 300 MP) + 5043 Kiếm Diệt Sát Thiên Địa (-16% enemy living, level70, 150 MP) =450 | 5106 (-14%, level40, 200 MP), 8829 (+30% attack, level80, 250 MP) when other pair inappropriate. Standalone duel uses actual legacy-duel spells and final stats, not this army pair. |
| DB04 | 9039 Gậy Cưu (cancel artifact +25% enemy living loss, Nam Cực exclusive27.5%, level10, 300 MP) + 8959 Thiên Kiếm Diệt Thần (-25% current living, -25% enemy attack, level101, 1000 MP) =1300 | 5107 (-15%, lv50, 150 MP) and 5118 (-16%, lv1, 150 MP). If both primary casts resolve without suppression, no intervening effects, 100000 living -> 72500 -> 54375 using 27.5% then25%. Direct loss, not HP damage, never additive 52.5%, not whole army or reserves. This is arithmetic illustration, not battle proof. |
| DB05 | 9037 Cửu Xỉ Đinh Ba (cancel artifact +50% defense, lv10, 300 MP) + 5041 Gậy Vàng Lôi Thần (+20% attack, Lôi Chấn Tử exclusive22%, lv1, 150 MP) =450 | 5040 Đôi Cánh Phong Lôi (+18% defense, exclusive19.8%, lv1,150 MP) and 5113 (+35% defense, -7% enemy living, lv40,200 MP). Prefer cheap 5040+5041 at early stage or if cancellation irrelevant. |
| DB06 | 9035 Đại Thiên Bảo Nguyệt (cancel artifact +50% attack, Lê Sơn exclusive55%, lv10, 300 MP) + 5103 Thần Phù Ngũ Sắc (-15% enemy living, lv60,200 MP) =500 | 8909 Thiên Mệnh Ngũ Hành (artifact absorption and -12% current enemy troops, lv1,200 MP) instead when absorption is useful; 8841 Kim Đấu Hỗn Nguyên (personal spell absorption and +100% defense, lv1,500 MP) for distinct threat. Spell cancellation != artifact cancellation. 8841 and 5062 share a name but are distinct source IDs, never join by name. |

Source effects and costs are from exact audit rows; owner-exclusive values are already approved local replacements, not source magnitudes. Existing D04 evolution can strengthen one component by up to 15% relative or choose conditional guard/alternate effect according to its exact tree. Example 8959 primary 25% -> 28.75% in approved Phá Quân branch; alternatively improve enemy attack reduction, not both branches simultaneously. Same-component exclusive and evolution take strongest authorized replacement, never multiply. Mastery receipts, day and voucher requirements unchanged. No new acquisition route assumed. 8906 stays HOLD: D04 tree held pending canonical Nghịch Thiên Thuật ID; legacy-duel-facts.js exact name scan has no match, textual artifact mapping alone insufficient.

## 4. Common skills / divine milestones / turn timing

- Truy kích: enemy below 75% initial active troops at skill phase, attack +min(.40,.04+.008*lv); advanced lv>=17 suppresses enemy troop recovery by 30%. Artifact loss can create the threshold for a later skill phase, not guaranteed same-round extra attack; a 25% loss alone leaves exactly75%, not below.
- Tử chiến: own active troops below35% at skill phase, attack +min(.50,.06+.012*lv); do not deliberately sacrifice army if survival/defender win condition makes it worse.
- Mưu lược: +.004*lv outgoing attack, -.003*lv incoming damage ratio, i.e. at50 +20% attack / -15% incoming. Distinct learned skill, no scaling from attribute points.
- Né chiêu: probability min(.30,.04+.006*lv), on proc incoming multiplier .35. Ban phúc: restore up to 3.5% initial per eligible end-round while own active troops survive. Trùng sinh: restore up to18% initial when active squad zero, once per hero per battle, requires living commander; existing suppression and missing-troop caps.
- Combined common+divine attack multiplier capped1.8, incoming factor floor .25 (existing LOCK). Do not raise these caps silently as part of soft-v1.
- Divine5 Hộ Thần first battle round reduction12% Giáp sĩ, 8% others. Divine10 Thần Uy first battle round attack12% Đạo sĩ, 8% others. Divine15 Hồi Nguyên battle round3 restore8% MP Đạo sĩ, 5% others, limited missing MP. Divine20 Phong Thần Quyết when active own troops below35% (duel: HP below35%), +12% Giáp sĩ, +8% others. Native seal consumer can suppress existing divine milestone effects; timing must remain phase-consistent. These are local implemented milestone effects; do not imply each hero has independent unique divine spell tree. Global round triggers not reset by swapping reserve. Reserve gets no new free cast or first-round buff.
- Battle challenge uses actual final personal stats, duel initiative by Mưu lược-derived speed, personal spells and MP; not free simultaneous artifact and duel actions. Important distinction: ordinary army strikes and siege HP do not gain a new personal-spell coefficient. Native siege path uses base troop attack/specialty and existing siege model; no unsupported claim that commandAttack affects wall hit.
- Strategy role remains real but narrower than physical/magic/MP: Chân nhân has no extra occupation-specific army milestone advantage over the baseline; consider future tactical specialization only after explicit owner decision, without changing existing common skills or adding universal buffs.

## 5. Analytical projection (not engine battle, no earned save)

Assumptions: level300, five phi thăng, five chuyển sinh (+5 root), divine20, talent5, 1550 potential, base source row with no extra retained values, gear, gems, matrices, gifts, title/collection/buff; legacy mastery factor1.025 (skillLevel1, affinity0), full HP/MP. Computed directly from the source equations in hero-progression and product-v13. No damage or win claim. Base MP-pair count = floor(maxMP / unmodified pair cost), ignoring Hồi Nguyên, discounts, cancellation, death, turn limit and other casts. Figures rounded for display.

| Build | Attack | Magic | HP | MP | Duel speed | Cmd ATK % | Cmd DEF % | Full-cost pair MP budget |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| DB01 | 5168 | 1221 | 11333 | 5224 | 304 | 201.78 | 77.07 | 4 |
| DB02 | 4408 | 1240 | 13291 | 5160 | 410 | 187.13 | 77.25 | 4 |
| DB03 | 1197 | 5811.3 | 6003 | 10349 | 368 | 138.54 | 59.98 | 22 |
| DB04 | 1418 | 5798 | 8270 | 16493 | 356 | 145.66 | 67.14 | 12 |
| DB05 | 1027 | 1026 | 8146 | 6590 | 1026 | 66.74 | 76.72 | 14 |
| DB06 | 1450 | 1450 | 11403 | 11237 | 1708 | 94.25 | 89.21 | 22 |

Same Khương Tử Nha, all other assumptions fixed, invest all1550 points in one attribute instead:

| Investment | Cmd ATK % | Cmd DEF % | Magic | HP | MP | Duel speed | floor(MP/1000) |
|---|---:|---:|---:|---:|---:|---:|---:|
| Dũng vũ | 190.45 | 58.63 | 4007.3 | 6003 | 9709 | 308 | 9 |
| Đạo pháp | 148.17 | 58.63 | 6802.4 | 6003 | 9709 | 308 | 9 |
| Mưu lược | 118.20 | 70.34 | 4007.3 | 6003 | 9709 | 928 | 9 |
| Thể lực | 118.20 | 66.92 | 4007.3 | 8483 | 9709 | 308 | 9 |
| Tinh lực | 118.20 | 58.63 | 4007.3 | 6003 | 12189 | 308 | 12 |

This supports build differentiation via trade-offs, not artificial equal DPS. A player with a large earned gear/root/attribute advantage should outperform weaker builds; no enemy scaling to player power added. No claims of balance or legal full gear acquisition from the projections.

## 6. Design priorities, next owner review

Candidate UI: existing hero dossier shows three compact sections (personal combat; active-squad command; artifact endurance) and actual specialty icons. Preview allocated point deltas using the same shared stat consumer; display per-artifact source ID, eligibility, normal/owner/evolved effect, cost, estimated paid casts at current MP, and conditional trigger. Recommend two best context-appropriate cast pairs and show reasons (direct loss vs normal HP, control, recovery, cheap fallback), only for owned/eligible artifacts; no fake inventory, no new equip/skill limit. Display specialization as suggestions, not a seventh game system. Existing AI artifact chooser is score-based and not a full tactical build planner; no new AI logic in this research pass.

Next focused implementation/acceptance, if owner chooses: use existing CI71 artifact and engine, compare DB01–06 with equal troop counts vs same source target, use appropriate troop families, measure normal HP, direct loss, MP spent/restored, actual spell/cancellation/recovery receipts and casualties separately; compare same hero distribution in duel/army, no broad all-pair QA. Check actual UI for available artifact/evolution, chosen pair, potential preview. Validate one six-squad Boss encounter with existing source army counts. Separate prepared fixtures from earned progression. No need to tune six builds to equal win rates. Investigate 8906 only if authoritative skill ID becomes available; keep HOLD otherwise.

Status: research closed for initial six profiles, runtime unchanged, no new Save version or feature release. No new screenshot/GIF was generated or claimed. CI71 exact parent PASS; this doc-only checkpoint may trigger existing CI on push, do not cancel it or run new workflows.


## Supersession: strong-v2 (2026-12-09)
The prior projections and tables use soft-v1 and remain historical design evidence. Owner requested substantially larger investment returns. New battles use strong-v2 documented in TOTAL_GAME_DESIGN_LOCK.md: post-knee slopes attack10 and defense4. On the same DB projection assumptions for Khương Tử Nha: baseline +299.595% attack; 1550 physical +1570.595% (4.18x total attack factor vs no investment); arcane +718.86%; baseline defense +221.6%, strategy +370.4%, vitality +320.8%; spirit keeps same MP advantage. These are analytical values; do not present prior soft-v1 table as current or claim runtime results. Re-evaluate six builds on exact CI before acceptance.
