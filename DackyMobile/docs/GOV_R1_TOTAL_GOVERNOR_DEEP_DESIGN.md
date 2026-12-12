# GOV-R1 — TOTAL GOVERNOR DEEP DESIGN (proposal, not LOCK)
Ngày 2026-12-12. Baseline 61a56c5b36eca39d10abc3db501f4af3a996ac18, CI161 success https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/48953684350. P03 implementation receipt, FINAL_TOTAL_GAME_DESIGN_PACKAGE, FINAL_MILITARY_DESIGN_PACKAGE inherited. This is a candidate for explicit owner review; no gameplay, source table, schema, asset, old LOCK, HOLD, or main merge. All coefficients below except identified existing consumers are proposed local game design, NOT facts from original Dacky. No runtime acceptance claimed.

## 1. Source evidence
- catalog.js: 540 authored rows; approved-source-data.js heroes 482; 58 authored fallback rows not sourced, not eligible for new source-specific affinity; do not count as 540 verified or grant/recruit them.
- Exact join 482/482: runtime ID, source ID, name, grade, occupation, level, root, physical, arcane, strategy, vitality, spirit all matched between approved-source-data.js and d08-content-data.js. Grade 1:1, 2:313, 3:159, 4:9. Occupations Giáp sĩ 203, Đạo sĩ 174, Chân nhân 105. Base governance absent, not a zero-valued historical stat; no alias to Mưu lược. D08 talent distribution attack60, defense109, maxHp100, magic62, maxMana54, resistance97. D08 specialty family separate from economic aptitude, no new army specialty.
- d05-governance.js: governorBonus = min(15, floor(E/20))/100, E from legal gear-set internalGovernance. Existing tax and population consumers only; assignGovernor requires owned city/government>=1, physically stationed idle hero without squad/assigned/march/cultivation/other governor. engine.js quoteGovernorAppointment and doG03Action enforce local station. governor normalizer and busy handling must not accidentally delete lawful new local defense appointment. Salary 2+.15*current level hourly/account, arrears cap24h unchanged.
- e02-equipment-plan.js: 43 sets, 17 active governance milestones in 15 sets. 2p Phục Hy30, Thần Nông50, Ngọc Thanh200, Thượng Thanh230, Thái Thanh160, Nguyên Từ10, Tinh Tú20, Thất Thái20, Phụng Vũ40, Anh Chiêu25, Vân Ty10, Ngũ Sắc15, Lông Hạc25; Nữ Oa and Thiên Quân each 4p100+6p50. E uses actual legal slot, occupation, level, intact unique item IDs; no duplicate copy. HOLD stays inert. No new loot or item effects.
- engine.js:540-551 and d05-runtime.js:81-94: capital and satellite production different actual baseline consumers; governor only tax/growth. Preserve each existing multiplier and rounding (capital tax outside production ×5; satellite current tax inside player production ×5; do not silently harmonize). Fixed base, owned-land outputs, altar jade, tax, stock caps, population, labor and upkeep remain separate. P03 MANUAL/PRIORITY preview not persisted.
- engine.js:1965 defendNpc callback uses first runtime hero placeholder, MP0/vitality100, commandAttack/Defense0, no artifact. Shared by territory defense, convoy interceptions and NPC-versus-NPC: never replace callback globally. territory-r5.js:190-215 resolves real world.territory[site].garrison only; generated land and named city threats, no capital threat creation. Capital protection unchanged. Named-city ownership loss calls revokeCity; P03 local treatment/return receipts mandatory. No assertion of real runtime battle test here.
- product-v13.js:98-102 has actual commander(save,state) incl current HP/MP, legal artifacts, specialty, profession, strong-v2 command stats; source-v4.js:10-24 locked weighted capacity formula, 300000 cap. Native P02 policy/old snapshots and CC-D02 shortage signed once must be preserved; exact named-city adapter must be proved before rollout. 4555 semantics and Bế quan/Phòng thủ policy remain HOLD, independent from new defense specialty.

## 2. Proposed design
One governor per owned city; appoint only local eligible hero via existing quote. No campaign while appointed, no duplicate salary, no teleport, no duplicate army/stock. Hero remains able to defend own city with real local soldiers. Specialization is an appointment mode distinct from current five city roles and six national policies; no changes to these policy IDs. Initial default is deterministic primary recommendation below. Six modes can be chosen; only one active mode, no stacking. Choice independent of combat profession and does not change combat talent. Persisting a user override requires separate state authorization; until then read-only preview only. No new persisted field or migration now.

Candidate APTITUDE (GOV-D02/D03 B) — source occupation + exact existing combat talent mapped as a LOCAL design prior, not claimed source aptitude or lore. Giáp sĩ attack→Quân sự; defense/maxHp→Thủ thành. Đạo sĩ magic→Công nghiệp; maxMana→Thương nghiệp; resistance→Nội chính. Chân nhân defense→Nội chính; maxHp/resistance→Nông nghiệp. Primary counts {"Công nghiệp":62,"Thủ thành":143,"Nông nghiệp":76,"Nội chính":87,"Thương nghiệp":54,"Quân sự":60}. Secondary mapping Nông nghiệp→Nội chính, Công nghiệp→Thương nghiệp, Thương nghiệp→Nội chính, Nội chính→Nông nghiệp, Quân sự↔Thủ thành. All six selectable for all exact heroes, affinity A=1 primary/.85 secondary/.70 other. Not a fixed occupation lock; adjust individual assignments only after owner reviews roster. Unknown heroes: legacy governorBonus preserved, new bonus disabled pending evidence, no fabricated aptitude. Exact ID first, never name-only joins.
Candidate G0=40+floor(.6*L)+5*(grade-1)+floor(root/5)+4*asc+2*reb+floor(D/2); L=current level 1..300, exact grade 1..4 observed, root exact nonnegative source, asc0..5, reb0..5, D=current divineLevel0..20 only if deified. E=existing governorItemPoints, G=G0+min(300,max(0,E)), q=clamp(G/350,0,1). Do not use highest level, strategy, unearned talent, broken gear, global title power, or new XP. No governor/ineligible => q=0 for new effects. Existing E tax/growth floor/20 cap15% unchanged; no double governor effects to same tax or population component. Personal score is a preview, not a new spendable stat. Example L1 grade3 root45 G=59 q=.16857 (primary +6.74% industry); L100 grade4 root55 G=126 q=.36 (14.4%), E200 G326 q=.93143 (37.26%); L300 grade4 root55 asc5 reb5 D20 G286 q=.81714 (32.69%), with E>=64 q=1 (40%). Recompute from actual state, settle prior interval before mutation.

## 3. Effect table (fractions)
Universal eligible city industry bonus B0=.10*q for food, timber, stone, iron, market gold only, no jade. Specialized additive on same eligible industry component, no multiplicative second bonus. Nông nghiệp: food +.30*q*A; Công nghiệp: timber/stone/iron +.30*q*A; Thương nghiệp: market gold +.30*q*A (not tax or arbitrage). Nội chính: construction speed +.25*q*A; research speed +.15*q*A; tax and growth legacy only. Quân sự: training speed +.25*q*A; Thủ thành: real local commander and candidate armyDefense +.15*q*A on commanded eligible contingent only. Any appointed hero may defend its city, not only guard mode. No army attack, HP, mana, heal, wall repair, wall penetration, free troops, cost discount, new event, reserve capacity, or speed buff to moving army. Max total industry +40%, off-affinity +31%, second +35.5%; other eligible industry +10%; construction +25%, research +15%, training +25% speed (max 20% shorter time), guard +15 percentage points within existing lawful modifier group cap. At q=1 A=1, all other effects not listed are zero.
Apply production: replace ONLY actual eligible post-labor/morale/tech/local-policy/item-buff industry term I_k by I_k*(1+B0+Bspec_k) in each existing formula. Preserve fixed base, land and tax, jade, existing x5 once, storage and rounding. No double reward on trade, convoy, mining captures, passive altar, research rewards. Production split at effective time (before equip/unequip/level change, appointment/removal, role switch, capture); no retroactive output, no new offline time allowance. If current temporal consumer cannot split accurately, do not enable. No new quota/price. New lawful queue quote duration = existing authorized duration/(1+b), including x10 once for training and existing floors; use existing min/floor ordering and only future jobs, unchanged costs and population debit. Construction/research/training satellite quote and commit must agree; if research city context not explicit, HOLD that consumer. Existing jobs and paid orders immutable.
Existing command capacity H=min(300000,floor((1000+300*L+30*commandStrategy)*(1+.02*tech13)*(1+.10*asc+.05*reb)*(1+commandLeadBonus)*(1+commandCapacityBonus))) as actual locked consumer, not new function. No new leadership bonus by default; H is weighted population, not soldiers. Example unbuffed L100 S500 tech0 asc0 reb0 H46000; weight5 => 9200 soldiers. Candidate optional separate decision C +10% local defense capacity before unchanged 300000 cap is NOT recommended; changes LOCK semantics and requires explicit amendment.

## 4. Direct named-city defense
- Do not assign governor to outgoing army, sourceSquad, field garrison, convoy, NPC or capital event that does not exist. Use exact named city ID and ownerVersion, valid threat, true owned local garrison at freeze, governor physically stationed and not busy/cultivating, legal current stats, actual equipment, current HP/MP. No hero with zero HP, no live soldier -> no phantom defense. Preserve all no-governor baseline paths. No new raids/capital targets. For mixed/over-capacity use explicit local contingent selection from physical garrison only: at freeze choose troop ID with largest eligible weighted strength (min(count,floor(H/pop))*pop; tie sorted source ID); assigned count min(count,floor(H/pop)), no ledger transfer; remainder keeps existing anonymous defense groups. Preview same choice; owner may later separately authorize explicit selection. Weighted sum <=H, conserve each troop ID. Do NOT silently delete remainder or let single commander cast on entire mixed over-cap force. Mixed residual with anonymous commanders needs native squad/settlement compatibility proof; if unsupported, hold direct integration for that case, preserve entire existing garrison legacy resolver and label fallback. No mutation of live garrison until one settlement. Do not use reserve, existing sourceSquad or R4 separate garrison unless later explicit verified ledger scope.
- Freeze actual commander() and lawful local guard modifier on own commanded group, using existing strong-v2/hp-v1/sequential/.24, specialty and legal artifact guards, no cast from 8906, three 5056 HOLD, 18 set HOLD; no 4555 reinterpretation. Own armyDefense group cap then subtract signed shortage exactly once as approved CC-D02; never apply city buff to attacking/convoy/NPC side. No new flat damage, HP or wall buff; keep existing 50-round/defender timeout rules where lawful. If per-squad modifier, residual group, shortage or immutable snapshot consumer unproved, gate the new path rather than changing shared army-battle resolver. Other defenders unaffected, capital no new threat.
- Real HP/MP update from native outcome, correct combat recovery clock; not full heal each defense. XP/artifact mastery/specialty only if existing actual mode and contribution receipts permit, no novel reward or repeated XP. Use exact existing casualties and loss conservation per ID; settlement initial=remaining+wounded+dead, local clinic only, no new food or fee, P03 return/ownership rules. If city lost, revoke appointment only for matching city/ownerVersion, no continuing buff; preserve hero ownership, require lawful existing station/relocation transition before direct activation (no auto teleport, no stranded governor exploit); if unresolved hold direct loss path. Same-time loss ordering before arrival maintained. Atomic idempotent battleId/receipt, snapshot/replay, no new army if repeated tick.
- City UX: one governor portrait in city overview, present actual grade/current level/role/affinity/score, breakdown of before→after gross AND net hourly rates, show actual HP/MP, garrison weighted occupancy/H, commander vs residual, defend status, food reserve and supply shortfall, warning/defense battle report with actual name and casts; clear why unavailable. Appointment/replace/unassign/preview directly in same view; do not use user confirmation to change an already frozen battle. One explicit action; no background auto appoint or dispatch.

## 5. Calibration and sensitivity, not native tests
One city eligible industry 10000/h: +6.74% ~10674/h; +14.4% 11440/h; +37.26% ~13726/h; +40% 14000/h. Four illustrative cities 10000/h each: +16000/h max, +384000 per 24 active production hours before storage/8h offline cap/upkeep. Network boost is weighted average, never 4×40%=160% of global output. For 2/4/5 cities examples are independent; actual named city gates unchanged. Food consumption D08 actual per-ID: 100k troops at 1.5/day=150k/day, 500k=750k/day; at 4.5/day=450k/2250000 per day (actual 1040/1050 vs 1043/1053/1063 rows); wounded quarter. No net/sufficiency claim without actual city inventory, labor, troop mix, 8h elapsed cap and treatment. Existing training baseline 1000s ->800s at max +25% (not 750s), same cost and batch. 500 jobs still require manpower, resource, slot and source gates; no additional queue or 100k free army. Full annual earned progression remains unproved. No synthetic game wins claimed.

## 6. Decision proposals (all OPEN, B recommended)
| ID | A | B (recommended) | C |
|---|---|---|---|
| GOV-D01 | Existing tax/pop only | New local governance score, preserve legacy | Source-stat overhaul (not allowed) |
| GOV-D02 | Uniform aptitude | Primary/secondary recommendation by exact ID, six choices, no new combat talent | Manually curate all 482 (more authoring) |
| GOV-D03 | Fixed specialty | User choice at appointment, deterministic default, override STATE-gated | Switch at will without gate (reject) |
| GOV-D04 | Max20% eligible industry | Common10% + primary30%, no tax/jade/land | Max60% (higher inflation, not recommended) |
| GOV-D05 | Only gear bonuses | G0 level/grade/root/asc/reb/divine + E cap300, q cap1; tax/growth unchanged | Strategy conversion (reject source ambiguity) |
| GOV-D06 | No queue speed | Construction25/research15/training25 speed only new jobs | Reduce costs/add slots (outside LOCK) |
| GOV-D07 | Anonymous guard only | Actual governor + native stats/cap, local garrison only | New +10% defense capacity before cap (separate amendment) |
| GOV-D08 | Whole garrison under hero even over cap | Legal homogeneous contingent + residual neutral, gated native proof | Force all troops homogeneous/change cap (reject) |
| GOV-D09 | No new local defense bonus | +15pp max to guard group, exact shortage and HOLD | Wall/repair/4555 (HOLD) |
| GOV-D10 | Immediate activation | Design then explicit approval + narrow native/STATE proof | Broad runtime rewrite (not authorized) |

## 7. Targeted future acceptance gates (no tests executed here)
G01 exact roster 482 and 58 excluded, same ID/name/grade/root, all six counts sum482, no name alias. G02 E legality/gear break, q boundary L1/300/current reset/asc/reb/D, no governor exact baseline. G03 capital and satellite production parity q0, all six bonuses, no jade/base/land/tax leakage, x5 once, saturation/stock/morale/labor. G04 construction/research/training quote=commit, x10 once, floor, queue old immutable, actual cost/pop unchanged. G05 duplicate appointment/remote/marching/cultivation/held city, one hero once, salary once. G06 active guard hero actual legal artifacts and HP/MP, q0 legacy, zero troops/HP/busy fallback, guard only correct city/group, weighted cap per ID, neutral remainder conservation, no capital/convoy/NPC changes. G07 shortage 0/6/12/24 hours with positive guard bonus, exact signed once, old snapshots identical, 4555 and HOLD untouched. G08 victory/loss with ownerVersion, casualties/return/clinic, no teleport, no duplicate battle/XP, same timestamp order. G09 local production before and after equip/appointment changes and 8h offline, same quote and actual receipt. G10 Save v4/old saves byte-compatible and no migration without explicit owner, UI clear, no merge. Scope: do not reopen P03 or general balance QA. No new persistent role or guard state without approval.

## 8. Complete exact-ID roster candidate
The table maps all 482 sourced heroes; primary/secondary is candidate local aptitude, not sourced lore, not immutable. Source grade/root/source level from exact matched rows; live G uses current level. Specialty families are existing army specialty, not new economic bonuses. All can select another role; 58 unmapped authored catalog IDs are intentionally excluded.
| Runtime ID | D08 source ID | Thần tiên | Nghề | Grade | Root | Cấp gốc | Combat talent | Chuyên binh | Chính (1.0) | Phụ (.85) |
|---|---|---|---|---:|---:|---:|---|---|---|---|
| hero-01 | khuong-tu-nha | Khương Tử Nha | Đạo sĩ | 3 | 45 | 1 | magic | Đao thuẫn, Cung tiễn | Công nghiệp | Thương nghiệp |
| hero-02 | na-tra | Na Tra | Giáp sĩ | 3 | 45 | 1 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-03 | duong-tien | Dương Tiễn | Giáp sĩ | 3 | 45 | 1 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-04 | hoang-phi-ho | Hoàng Phi Hổ | Giáp sĩ | 3 | 40 | 1 | maxHp | Kỵ binh, Trường kích | Thủ thành | Quân sự |
| hero-05 | loi-chan-tu | Lôi Chấn Tử | Chân nhân | 2 | 30 | 1 | resistance | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-06 | dang-thien-ngoc | Đặng Thiền Ngọc | Giáp sĩ | 3 | 41 | 40 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-07 | long-cat-cong-chua | Long Cát Công Chúa | Giáp sĩ | 3 | 43 | 1 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-09 | han-doc-long | Hàn Độc Long | Đạo sĩ | 2 | 32 | 29 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-11 | bach-hac-dong-tu | Bạch Hạc Đồng Tử | Đạo sĩ | 2 | 30 | 27 | resistance | Cung tiễn, Đao thuẫn | Nội chính | Nông nghiệp |
| hero-13 | tan-hoan | Tần Hoàn | Chân nhân | 2 | 39 | 38 | maxHp | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-14 | trieu-cong-minh | Triệu Công Minh | Đạo sĩ | 3 | 45 | 1 | maxMana | Cung tiễn | Thương nghiệp | Nội chính |
| hero-16 | than-cong-bao | Thân Công Báo | Chân nhân | 3 | 45 | 1 | resistance | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-19 | le-son-lao-mau | Lê Sơn Lão Mẫu | Chân nhân | 4 | 55 | 100 | resistance | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-20 | nam-cuc-tien-ong | Nam Cực Tiên Ông | Đạo sĩ | 4 | 55 | 100 | maxMana | Cung tiễn | Thương nghiệp | Nội chính |
| hero-21 | thien-bong-nguyen-soai | Thiên Bồng Nguyên Soái | Giáp sĩ | 4 | 55 | 100 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-22 | bien-dai-tien | Biện Đại Tiên | Giáp sĩ | 4 | 50 | 100 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-23 | dien-tieu-tien | Điền Tiểu Tiên | Giáp sĩ | 4 | 50 | 100 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-24 | ly-thuong-tien | Lý Thượng Tiên | Giáp sĩ | 4 | 50 | 100 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-25 | thai-thuong-lao-quan | Thái Thượng Lão Quân | Đạo sĩ | 4 | 50 | 100 | magic | Cung tiễn | Công nghiệp | Thương nghiệp |
| hero-26 | thai-tieu-tien | Thái Tiểu Tiên | Giáp sĩ | 4 | 50 | 100 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-27 | tien-dai-tien | Tiền Đại Tiên | Giáp sĩ | 4 | 50 | 100 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-28 | ba-trieu | Bà Triệu | Chân nhân | 3 | 45 | 1 | resistance | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-29 | ba-trung | Bà Trưng | Chân nhân | 3 | 45 | 1 | defense | Đao thuẫn, Cung tiễn | Nội chính | Nông nghiệp |
| hero-30 | bach-giam | Bách Giám | Giáp sĩ | 3 | 45 | 50 | attack | Đao thuẫn | Quân sự | Thủ thành |
| hero-31 | cau-mang | Câu Mang | Chân nhân | 3 | 45 | 60 | resistance | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-32 | chuc-cuu-am | Chúc Cửu Âm | Chân nhân | 3 | 45 | 60 | maxHp | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-33 | chuc-dung | Chúc Dung | Chân nhân | 3 | 45 | 60 | defense | Đao thuẫn, Cung tiễn | Nội chính | Nông nghiệp |
| hero-34 | chung-quy | Chung Quỳ | Đạo sĩ | 3 | 45 | 100 | magic | Cung tiễn | Công nghiệp | Thương nghiệp |
| hero-35 | cong-cong | Cộng Công | Chân nhân | 3 | 45 | 60 | maxHp | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-36 | cuong-luong | Cường Lương | Chân nhân | 3 | 45 | 60 | resistance | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-37 | de-giang | Đế Giang | Chân nhân | 3 | 45 | 60 | defense | Đao thuẫn, Cung tiễn | Nội chính | Nông nghiệp |
| hero-38 | hap-tu | Hấp Tư | Chân nhân | 3 | 45 | 60 | defense | Đao thuẫn, Cung tiễn | Nội chính | Nông nghiệp |
| hero-39 | hau-tho | Hậu Thổ | Chân nhân | 3 | 45 | 60 | maxHp | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-40 | ho-xuan-huong | Hồ Xuân Hương | Đạo sĩ | 3 | 45 | 1 | magic | Cung tiễn | Công nghiệp | Thương nghiệp |
| hero-41 | huyen-minh | Huyền Minh | Chân nhân | 3 | 45 | 60 | resistance | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-42 | hung-dao-vuong | Hưng Đạo Vương | Giáp sĩ | 3 | 45 | 1 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-43 | khong-tuyen | Khổng Tuyên | Chân nhân | 3 | 45 | 100 | resistance | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-44 | long-khanh | Long Khanh | Giáp sĩ | 3 | 45 | 1 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-45 | lu-nhac | Lữ Nhạc | Đạo sĩ | 3 | 45 | 60 | maxMana | Cung tiễn | Thương nghiệp | Nội chính |
| hero-46 | nhuc-thu | Nhục Thu | Chân nhân | 3 | 45 | 60 | defense | Đao thuẫn, Cung tiễn | Nội chính | Nông nghiệp |
| hero-47 | thanh-giong | Thánh Gióng | Giáp sĩ | 3 | 45 | 1 | maxHp | Kỵ binh | Thủ thành | Quân sự |
| hero-48 | thien-hao | Thiên Hạo | Chân nhân | 3 | 45 | 60 | defense | Đao thuẫn, Cung tiễn | Nội chính | Nông nghiệp |
| hero-49 | van-tieu-tien-tu | Vân Tiêu Tiên Tử | Đạo sĩ | 3 | 45 | 1 | resistance | Cung tiễn | Nội chính | Nông nghiệp |
| hero-50 | vien-hong | Viên Hồng | Giáp sĩ | 3 | 45 | 1 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-51 | xa-ty-thi | Xa Tỷ Thi | Chân nhân | 3 | 45 | 60 | defense | Đao thuẫn, Cung tiễn | Nội chính | Nông nghiệp |
| hero-52 | con-bang | Côn Bằng | Giáp sĩ | 3 | 44 | 50 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-53 | de-tuan | Đế Tuấn | Giáp sĩ | 3 | 44 | 50 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-54 | thai-nhat | Thái Nhất | Giáp sĩ | 3 | 44 | 50 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-55 | bien-thanh-vuong-tat | Biện Thành Vương Tất | Chân nhân | 3 | 43 | 45 | resistance | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-56 | binh-dang-vuong-luc | Bình Đẳng Vương Lục | Chân nhân | 3 | 43 | 45 | defense | Đao thuẫn, Cung tiễn | Nội chính | Nông nghiệp |
| hero-57 | chuyen-luan-vuong-tiet | Chuyển Luân Vương Tiết | Chân nhân | 3 | 43 | 45 | maxHp | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-58 | cu-luu-ton | Cụ Lưu Tôn | Đạo sĩ | 3 | 43 | 46 | resistance | Cung tiễn | Nội chính | Nông nghiệp |
| hero-59 | diem-la-thien-tu-bao | Diêm La Thiên Tử Bao | Chân nhân | 3 | 43 | 45 | resistance | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-60 | dao-hanh-thien-ton | Đạo Hạnh Thiên Tôn | Đạo sĩ | 3 | 43 | 46 | resistance | Cung tiễn | Nội chính | Nông nghiệp |
| hero-61 | do-thi-vuong-hoang | Đô Thị Vương Hoàng | Chân nhân | 3 | 43 | 45 | maxHp | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-62 | hao-dinh-tieu-do | Hạo Đình Tiêu Độ | Giáp sĩ | 3 | 43 | 45 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-63 | hoang-long-chan-nhan | Hoàng Long Chân Nhân | Đạo sĩ | 3 | 43 | 45 | resistance | Cung tiễn | Nội chính | Nông nghiệp |
| hero-64 | linh-bao-dai-phap-su | Linh Bảo Đại Pháp Sư | Đạo sĩ | 3 | 43 | 45 | magic | Cung tiễn | Công nghiệp | Thương nghiệp |
| hero-65 | ngoc-dinh-chan-nhan | Ngọc Đỉnh Chân Nhân | Đạo sĩ | 3 | 43 | 48 | resistance | Cung tiễn | Nội chính | Nông nghiệp |
| hero-66 | ngu-quan-vuong-lu | Ngũ Quan Vương Lữ | Chân nhân | 3 | 43 | 45 | resistance | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-67 | nguyen-tai-khong-thang | Nguyên Tái Khổng Thăng | Giáp sĩ | 3 | 43 | 45 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-68 | pho-hien-chan-nhan | Phổ Hiền Chân Nhân | Đạo sĩ | 3 | 43 | 47 | maxMana | Cung tiễn | Thương nghiệp | Nội chính |
| hero-69 | quang-thanh-tu | Quảng Thành Tử | Đạo sĩ | 3 | 43 | 46 | magic | Cung tiễn | Công nghiệp | Thương nghiệp |
| hero-70 | so-giang-vuong-lich | Sở Giang Vương Lịch | Chân nhân | 3 | 43 | 45 | resistance | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-71 | tan-quang-vuong-tuong | Tần Quảng Vương Tưởng | Chân nhân | 3 | 43 | 45 | maxHp | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-72 | thai-at-chan-nhan | Thái Ất Chân Nhân | Đạo sĩ | 3 | 43 | 47 | resistance | Cung tiễn | Nội chính | Nông nghiệp |
| hero-73 | thai-hoang-hoang-tang | Thái Hoàng Hoàng Tăng | Giáp sĩ | 3 | 43 | 45 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-74 | thai-son-vuong-dong | Thái Sơn Vương Đổng | Chân nhân | 3 | 43 | 45 | maxHp | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-75 | thanh-hu-dao-duc-chan-quan | Thanh Hư Đạo Đức Chân Quân | Đạo sĩ | 3 | 43 | 47 | magic | Cung tiễn | Công nghiệp | Thương nghiệp |
| hero-76 | tong-de-vuong-du | Tống Đế Vương Dư | Chân nhân | 3 | 43 | 45 | resistance | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-77 | tu-hang-dao-nhan | Từ Hàng Đạo Nhân | Đạo sĩ | 3 | 43 | 46 | magic | Cung tiễn | Công nghiệp | Thương nghiệp |
| hero-78 | van-thu-quang-phap-thien-ton | Văn Thù Quảng Pháp Thiên Tôn | Đạo sĩ | 3 | 43 | 48 | magic | Cung tiễn | Công nghiệp | Thương nghiệp |
| hero-79 | vi-ho | Vi Hộ | Giáp sĩ | 3 | 43 | 50 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-80 | vo-dang-thanh-mau | Vô Đang Thánh Mẫu | Đạo sĩ | 3 | 43 | 1 | maxMana | Cung tiễn | Thương nghiệp | Nội chính |
| hero-81 | vu-duc-tien | Vũ Dực Tiên | Giáp sĩ | 3 | 43 | 1 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-82 | xa-loi-phat | Xá Lợi Phất | Đạo sĩ | 3 | 43 | 45 | resistance | Cung tiễn | Nội chính | Nông nghiệp |
| hero-83 | xich-minh-hoa-duong | Xích Minh Hòa Dương | Giáp sĩ | 3 | 43 | 45 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-84 | xich-tinh-tu | Xích Tinh Tử | Đạo sĩ | 3 | 43 | 46 | resistance | Cung tiễn | Nội chính | Nông nghiệp |
| hero-85 | banh-to-tho | Bành Tổ Thọ | Giáp sĩ | 3 | 42 | 1 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-86 | dieu-minh-tong-phieu | Diệu Minh Tông Phiêu | Giáp sĩ | 3 | 42 | 40 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-87 | dai-minh-ngoc-hoan | Đại Minh Ngọc Hoàn | Giáp sĩ | 3 | 42 | 40 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-88 | dat-ky | Đát Kỷ | Chân nhân | 3 | 42 | 45 | maxHp | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-89 | dang-cuu-cong | Đặng Cửu Công | Giáp sĩ | 3 | 42 | 40 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-90 | dia-linh-thanh-mau | Địa Linh Thánh Mẫu | Đạo sĩ | 3 | 42 | 1 | resistance | Cung tiễn | Nội chính | Nông nghiệp |
| hero-91 | hien-dinh-cuc-phong | Hiển Định Cực Phong | Giáp sĩ | 3 | 42 | 40 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-92 | hoang-thien-hoa | Hoàng Thiên Hóa | Giáp sĩ | 3 | 42 | 1 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-93 | huyen-minh-cung-hoa | Huyền Minh Cung Hoa | Giáp sĩ | 3 | 42 | 40 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-94 | huyen-thai-binh-duc | Huyền Thai Bình Dục | Giáp sĩ | 3 | 42 | 40 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-95 | ngo-long | Ngô Long | Giáp sĩ | 3 | 42 | 1 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-96 | phong-canh-nguyen | Phòng Cảnh Nguyên | Chân nhân | 3 | 42 | 1 | resistance | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-97 | thai-an-hoang-nhai | Thái An Hoàng Nhai | Giáp sĩ | 3 | 42 | 40 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-98 | thai-to-tu-lac | Thái Tố Tú Lạc | Giáp sĩ | 3 | 42 | 40 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-99 | thai-van-han-sung | Thái Văn Hàn Sủng | Giáp sĩ | 3 | 42 | 40 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-100 | thanh-minh-ha-dong | Thanh Minh Hà Đồng | Giáp sĩ | 3 | 42 | 40 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-101 | thuy-hoang-hieu-mang | Thủy Hoàng Hiếu Mang | Giáp sĩ | 3 | 42 | 40 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-102 | thuong-hao | Thường Hạo | Chân nhân | 3 | 42 | 1 | resistance | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-103 | truc-lac-hoang-gia | Trúc Lạc Hoàng Già | Giáp sĩ | 3 | 42 | 40 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-104 | uyen-thong-vien-dong | Uyên Thông Viên Động | Giáp sĩ | 3 | 42 | 40 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-105 | vuong-bien | Vương Biến | Chân nhân | 3 | 42 | 38 | maxHp | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-106 | dieu-ban | Diêu Bân | Chân nhân | 3 | 41 | 38 | maxHp | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-107 | hoang-thien-tuong | Hoàng Thiên Tường | Giáp sĩ | 3 | 41 | 36 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-108 | hu-minh-linh-dieu | Hư Minh Linh Diệu | Giáp sĩ | 3 | 41 | 40 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-109 | hu-vo-ngoc-hanh | Hư Vô Ngọc Hành | Giáp sĩ | 3 | 41 | 40 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-110 | kim-quang-thanh-mau | Kim Quang Thánh Mẫu | Chân nhân | 3 | 41 | 40 | resistance | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-111 | long-bien-pham-do | Long Biến Phạm Độ | Giáp sĩ | 3 | 41 | 40 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-112 | ma-le-hai | Ma Lễ Hải | Chân nhân | 3 | 41 | 1 | resistance | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-113 | ma-le-hong | Ma Lễ Hồng | Giáp sĩ | 3 | 41 | 1 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-114 | ma-le-thanh | Ma Lễ Thanh | Giáp sĩ | 3 | 41 | 1 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-115 | ma-le-tho | Ma Lễ Thọ | Chân nhân | 3 | 41 | 1 | defense | Đao thuẫn, Cung tiễn | Nội chính | Nông nghiệp |
| hero-116 | nguyen-minh-van-cu | Nguyên Minh Văn Cử | Giáp sĩ | 3 | 41 | 40 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-117 | nu-mi | Nữ Mị | Giáp sĩ | 3 | 41 | 40 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-118 | phap-gioi | Pháp Giới | Chân nhân | 3 | 41 | 1 | maxHp | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-119 | phong-ba | Phong Bá | Giáp sĩ | 3 | 41 | 40 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-120 | tat-dung | Tát Dũng | Đạo sĩ | 3 | 41 | 101 | maxMana | Cung tiễn | Thương nghiệp | Nội chính |
| hero-121 | thai-cuc-binh-duc | Thái Cực Bình Dục | Giáp sĩ | 3 | 41 | 40 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-122 | thai-cuc-mong-e | Thái Cực Mông Ế | Giáp sĩ | 3 | 41 | 40 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-123 | thai-hoan-cuc-dieu | Thái Hoán Cực Diêu | Giáp sĩ | 3 | 41 | 40 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-124 | thai-hoang-ong-trong | Thái Hoàng Ông Trọng | Giáp sĩ | 3 | 41 | 40 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-125 | thai-hu-vo-thuong | Thái Hư Vô Thượng | Giáp sĩ | 3 | 41 | 40 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-126 | thai-thich-ngoc-long | Thái Thích Ngọc Long | Giáp sĩ | 3 | 41 | 40 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-127 | that-dieu-ma-di | Thất Diệu Ma Di | Giáp sĩ | 3 | 41 | 40 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-128 | thien-minh-cung-khanh | Thiên Minh Cung Khánh | Giáp sĩ | 3 | 41 | 40 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-129 | thuyet-minh-doan-tinh | Thuyết Minh Đoan Tĩnh | Giáp sĩ | 3 | 41 | 40 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-130 | thuong-diep-vien-lac | Thượng Điệp Viên Lạc | Giáp sĩ | 3 | 41 | 40 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-131 | ton-luong | Tôn Lương | Chân nhân | 3 | 41 | 38 | maxHp | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-132 | vo-cuc-uan-the | Vô Cực Uẩn Thệ | Giáp sĩ | 3 | 41 | 40 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-133 | vo-tu-giang-du | Vô Tư Giang Du | Giáp sĩ | 3 | 41 | 40 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-134 | a-na-luat | A Na Luật | Đạo sĩ | 3 | 40 | 35 | resistance | Cung tiễn | Nội chính | Nông nghiệp |
| hero-135 | a-nan-da | A Nan Đà | Đạo sĩ | 3 | 40 | 35 | resistance | Cung tiễn | Nội chính | Nông nghiệp |
| hero-136 | bien-thi | Biến Thị | Đạo sĩ | 3 | 40 | 35 | resistance | Cung tiễn | Nội chính | Nông nghiệp |
| hero-137 | ca-chien-dien | Ca Chiên Diên | Đạo sĩ | 3 | 40 | 35 | magic | Cung tiễn | Công nghiệp | Thương nghiệp |
| hero-138 | dieu-nhan | Diệu Nhãn | Đạo sĩ | 3 | 40 | 35 | maxMana | Cung tiễn | Thương nghiệp | Nội chính |
| hero-139 | dieu-than | Diệu Thán | Đạo sĩ | 3 | 40 | 35 | magic | Cung tiễn | Công nghiệp | Thương nghiệp |
| hero-140 | dai-ca-diep | Đại Ca Diếp | Đạo sĩ | 3 | 40 | 35 | maxMana | Cung tiễn | Thương nghiệp | Nội chính |
| hero-141 | dong-toan | Đổng Toàn | Chân nhân | 3 | 40 | 38 | resistance | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-142 | han-bien | Hàn Biến | Chân nhân | 3 | 40 | 36 | maxHp | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-143 | han-thang | Hàn Thăng | Chân nhân | 3 | 40 | 36 | defense | Đao thuẫn, Cung tiễn | Nội chính | Nông nghiệp |
| hero-144 | hoa-linh-thanh-mau | Hỏa Linh Thánh Mẫu | Chân nhân | 3 | 40 | 1 | defense | Đao thuẫn, Cung tiễn | Nội chính | Nông nghiệp |
| hero-145 | kim-tra | Kim Tra | Giáp sĩ | 3 | 40 | 47 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-146 | la-hau-la | La Hầu La | Đạo sĩ | 3 | 40 | 35 | maxMana | Cung tiễn | Thương nghiệp | Nội chính |
| hero-147 | loi-am | Lôi Âm | Đạo sĩ | 3 | 40 | 35 | maxMana | Cung tiễn | Thương nghiệp | Nội chính |
| hero-148 | luu-phu | Lưu Phủ | Đạo sĩ | 3 | 40 | 36 | maxMana | Cung tiễn | Thương nghiệp | Nội chính |
| hero-149 | ly-duc | Lý Đức | Chân nhân | 3 | 40 | 36 | defense | Đao thuẫn, Cung tiễn | Nội chính | Nông nghiệp |
| hero-150 | ma-dieu | Ma Diệu | Đạo sĩ | 3 | 40 | 35 | maxMana | Cung tiễn | Thương nghiệp | Nội chính |
| hero-151 | moc-tra | Mộc Tra | Giáp sĩ | 3 | 40 | 47 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-152 | muc-kien-lien | Mục Kiền Liên | Đạo sĩ | 3 | 40 | 35 | magic | Cung tiễn | Công nghiệp | Thương nghiệp |
| hero-153 | my-am | Mỹ Âm | Đạo sĩ | 3 | 40 | 35 | maxMana | Cung tiễn | Thương nghiệp | Nội chính |
| hero-154 | ngao-nhuan | Ngao Nhuận | Chân nhân | 3 | 40 | 45 | maxHp | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-155 | nhan-am | Nhân Âm | Đạo sĩ | 3 | 40 | 35 | resistance | Cung tiễn | Nội chính | Nông nghiệp |
| hero-156 | pham-am | Phạm Âm | Đạo sĩ | 3 | 40 | 35 | magic | Cung tiễn | Công nghiệp | Thương nghiệp |
| hero-157 | pham-huong | Phạm Hưởng | Đạo sĩ | 3 | 40 | 35 | resistance | Cung tiễn | Nội chính | Nông nghiệp |
| hero-158 | phat-no | Phật Nô | Đạo sĩ | 3 | 40 | 35 | maxMana | Cung tiễn | Thương nghiệp | Nội chính |
| hero-159 | phu-lau-na | Phú Lâu Na | Đạo sĩ | 3 | 40 | 35 | magic | Cung tiễn | Công nghiệp | Thương nghiệp |
| hero-160 | quang-muc | Quảng Mục | Đạo sĩ | 3 | 40 | 35 | magic | Cung tiễn | Công nghiệp | Thương nghiệp |
| hero-161 | quynh-tieu-tien-tu | Quỳnh Tiêu Tiên Tử | Giáp sĩ | 3 | 40 | 1 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-162 | sung-hac-ho | Sùng Hắc Hổ | Giáp sĩ | 3 | 40 | 43 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-163 | su-tu | Sư Tử | Đạo sĩ | 3 | 40 | 35 | resistance | Cung tiễn | Nội chính | Nông nghiệp |
| hero-164 | than-dieu | Thán Diệu | Đạo sĩ | 3 | 40 | 35 | magic | Cung tiễn | Công nghiệp | Thương nghiệp |
| hero-165 | than-my | Thán Mỹ | Đạo sĩ | 3 | 40 | 35 | resistance | Cung tiễn | Nội chính | Nông nghiệp |
| hero-166 | thien-co | Thiên Cổ | Đạo sĩ | 3 | 40 | 35 | maxMana | Cung tiễn | Thương nghiệp | Nội chính |
| hero-167 | tran-ky | Trần Kỳ | Giáp sĩ | 3 | 40 | 36 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-168 | triet-thi | Triệt Thị | Đạo sĩ | 3 | 40 | 35 | resistance | Cung tiễn | Nội chính | Nông nghiệp |
| hero-169 | triet-thinh | Triệt Thính | Đạo sĩ | 3 | 40 | 35 | magic | Cung tiễn | Công nghiệp | Thương nghiệp |
| hero-170 | trinh-luan | Trịnh Luân | Giáp sĩ | 3 | 40 | 36 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-171 | truong-thieu | Trương Thiệu | Chân nhân | 3 | 40 | 38 | defense | Đao thuẫn, Cung tiễn | Nội chính | Nông nghiệp |
| hero-172 | tu-bo-de | Tu Bồ Đề | Đạo sĩ | 3 | 40 | 35 | resistance | Cung tiễn | Nội chính | Nông nghiệp |
| hero-173 | tung-duc | Tụng Đức | Đạo sĩ | 3 | 40 | 35 | resistance | Cung tiễn | Nội chính | Nông nghiệp |
| hero-174 | ung-long | Ứng Long | Đạo sĩ | 3 | 40 | 35 | maxMana | Cung tiễn | Thương nghiệp | Nội chính |
| hero-175 | uu-ba-ly | Ưu Ba Ly | Đạo sĩ | 3 | 40 | 35 | resistance | Cung tiễn | Nội chính | Nông nghiệp |
| hero-176 | vien-giac | Viên Giác | Chân nhân | 3 | 40 | 38 | defense | Đao thuẫn, Cung tiễn | Nội chính | Nông nghiệp |
| hero-177 | vu-cat | Vũ Cát | Giáp sĩ | 3 | 40 | 1 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-178 | vu-su | Vũ Sư | Đạo sĩ | 3 | 40 | 35 | magic | Cung tiễn | Công nghiệp | Thương nghiệp |
| hero-179 | ba-ap-khao | Bá Ấp Khảo | Đạo sĩ | 2 | 39 | 40 | maxMana | Cung tiễn | Thương nghiệp | Nội chính |
| hero-180 | bach-le | Bách Lễ | Chân nhân | 2 | 39 | 38 | maxHp | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-181 | bang-hong | Bàng Hồng | Đạo sĩ | 2 | 39 | 36 | maxMana | Cung tiễn | Thương nghiệp | Nội chính |
| hero-182 | cao-ke-nang | Cao Kế Năng | Đạo sĩ | 2 | 39 | 40 | magic | Cung tiễn | Công nghiệp | Thương nghiệp |
| hero-183 | cat-lap | Cát Lập | Giáp sĩ | 2 | 39 | 36 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-184 | du-hoa-long | Dư Hóa Long | Giáp sĩ | 2 | 39 | 37 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-185 | du-khanh | Dư Khánh | Giáp sĩ | 2 | 39 | 36 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-186 | dai-le | Đái Lễ | Đạo sĩ | 2 | 39 | 45 | magic | Cung tiễn | Công nghiệp | Thương nghiệp |
| hero-187 | hoang-canh | Hoàng Canh | Giáp sĩ | 2 | 39 | 36 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-188 | kim-dai-thang | Kim Đại Thăng | Chân nhân | 2 | 39 | 40 | resistance | Trường kích, Kỵ binh | Nông nghiệp | Nội chính |
| hero-189 | kim-to | Kim Tố | Giáp sĩ | 2 | 39 | 36 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-190 | long-thanh | Long Thành | Chân nhân | 2 | 39 | 1 | resistance | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-191 | tat-cuong | Tát Cường | Chân nhân | 2 | 39 | 101 | resistance | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-192 | thoi-anh | Thôi Anh | Giáp sĩ | 2 | 39 | 40 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-193 | tuong-hung | Tưởng Hùng | Giáp sĩ | 2 | 39 | 40 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-194 | van-sinh | Văn Sính | Giáp sĩ | 2 | 39 | 40 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-195 | cao-chan | Cao Chấn | Giáp sĩ | 2 | 38 | 37 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-196 | cao-giac | Cao Giác | Đạo sĩ | 2 | 38 | 35 | magic | Cung tiễn | Công nghiệp | Thương nghiệp |
| hero-197 | cao-lan-anh | Cao Lan Anh | Giáp sĩ | 2 | 38 | 40 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-198 | cao-the-can | Cao Thể Càn | Giáp sĩ | 2 | 38 | 38 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-199 | co-tong | Cố Tông | Chân nhân | 2 | 38 | 1 | resistance | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-200 | co-thuc-khon | Cơ Thúc Khôn | Giáp sĩ | 2 | 38 | 35 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-201 | du-tri | Dư Tri | Giáp sĩ | 2 | 38 | 1 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-202 | duong-sam | Dương Sâm | Giáp sĩ | 2 | 38 | 38 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-203 | dong-trung | Đổng Trung | Giáp sĩ | 2 | 38 | 36 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-204 | khao-cach | Khảo Cách | Chân nhân | 2 | 38 | 1 | resistance | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-205 | lo-tu-duc | Lỗ Tu Đức | Giáp sĩ | 2 | 38 | 1 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-206 | luu-hoan | Lưu Hoàn | Giáp sĩ | 2 | 38 | 38 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-207 | ly-hung-ba | Lý Hưng Bá | Giáp sĩ | 2 | 38 | 38 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-208 | ly-toai | Lý Toại | Đạo sĩ | 2 | 38 | 1 | maxMana | Cung tiễn | Thương nghiệp | Nội chính |
| hero-209 | ngao-kham | Ngao Khâm | Chân nhân | 2 | 38 | 40 | maxHp | Trường kích, Kỵ binh | Nông nghiệp | Nội chính |
| hero-210 | ngao-quang | Ngao Quang | Chân nhân | 2 | 38 | 40 | resistance | Trường kích, Kỵ binh | Nông nghiệp | Nội chính |
| hero-211 | ngao-thuan | Ngao Thuận | Chân nhân | 2 | 38 | 40 | resistance | Trường kích, Kỵ binh | Nông nghiệp | Nội chính |
| hero-212 | quach-than | Quách Thần | Giáp sĩ | 2 | 38 | 36 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-213 | quan-ban | Quan Bân | Giáp sĩ | 2 | 38 | 1 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-214 | tho-hanh-ton | Thổ Hành Tôn | Đạo sĩ | 2 | 38 | 38 | resistance | Cung tiễn | Nội chính | Nông nghiệp |
| hero-215 | triet-dia-phu-nhan | Triệt Địa Phu Nhân | Đạo sĩ | 2 | 38 | 1 | resistance | Cung tiễn | Nội chính | Nông nghiệp |
| hero-216 | trieu-giang | Triệu Giang | Chân nhân | 2 | 38 | 38 | resistance | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-217 | vuong-ma | Vương Ma | Giáp sĩ | 2 | 38 | 36 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-218 | cach-cao | Cách Cao | Chân nhân | 2 | 37 | 1 | resistance | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-219 | chu-chieu | Chu Chiêu | Giáp sĩ | 2 | 37 | 38 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-220 | cung-thien | Cung Thiến | Chân nhân | 2 | 37 | 1 | defense | Đao thuẫn, Cung tiễn | Nội chính | Nông nghiệp |
| hero-221 | dong-trinh | Đồng Trinh | Giáp sĩ | 2 | 37 | 1 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-222 | ham-chi-tien | Hạm Chi Tiên | Đạo sĩ | 2 | 37 | 35 | magic | Cung tiễn | Công nghiệp | Thương nghiệp |
| hero-223 | hoang-o | Hoàng Ô | Đạo sĩ | 2 | 37 | 1 | maxMana | Cung tiễn | Thương nghiệp | Nội chính |
| hero-224 | lam-ho | Lam Hổ | Chân nhân | 2 | 37 | 1 | resistance | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-225 | ngo-tu-ngoc | Ngô Tứ Ngọc | Chân nhân | 2 | 37 | 1 | defense | Đao thuẫn, Cung tiễn | Nội chính | Nông nghiệp |
| hero-226 | phuong-quy | Phương Quý | Giáp sĩ | 2 | 37 | 37 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-227 | tat-kien | Tát Kiên | Giáp sĩ | 2 | 37 | 101 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-228 | tong-loc | Tống Lộc | Đạo sĩ | 2 | 37 | 1 | resistance | Cung tiễn | Nội chính | Nông nghiệp |
| hero-229 | truong-ky | Trương Kỳ | Giáp sĩ | 2 | 37 | 1 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-230 | vuong-giao | Vương Giao | Giáp sĩ | 2 | 37 | 37 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-231 | bich-tieu-tien-tu | Bích Tiêu Tiên Tử | Chân nhân | 2 | 36 | 1 | defense | Đao thuẫn, Cung tiễn | Nội chính | Nông nghiệp |
| hero-232 | cao-minh | Cao Minh | Đạo sĩ | 2 | 36 | 35 | resistance | Cung tiễn | Nội chính | Nông nghiệp |
| hero-233 | cau-chuong | Cẩu Chương | Đạo sĩ | 2 | 36 | 36 | maxMana | Cung tiễn | Thương nghiệp | Nội chính |
| hero-234 | khong-thien-trieu | Khổng Thiên Triệu | Chân nhân | 2 | 36 | 1 | maxHp | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-235 | khuong-ngoc | Khuông Ngọc | Đạo sĩ | 2 | 36 | 1 | magic | Cung tiễn | Công nghiệp | Thương nghiệp |
| hero-236 | luu-hanh | Lưu Hành | Đạo sĩ | 2 | 36 | 1 | resistance | Cung tiễn | Nội chính | Nông nghiệp |
| hero-237 | on-luong | Ôn Lương | Giáp sĩ | 2 | 36 | 36 | defense | Kỵ binh | Thủ thành | Quân sự |
| hero-238 | phan-hoan | Phàn Hoán | Giáp sĩ | 2 | 36 | 1 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-239 | quach-ti | Quách Tị | Giáp sĩ | 2 | 36 | 1 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-240 | tang-thanh-dao | Tang Thành Đạo | Giáp sĩ | 2 | 36 | 1 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-241 | tat-hoan | Tất Hoàn | Đạo sĩ | 2 | 36 | 36 | resistance | Cung tiễn | Nội chính | Nông nghiệp |
| hero-242 | thach-co-nuong-nuong | Thạch Cơ Nương Nương | Giáp sĩ | 2 | 36 | 1 | attack | Đao thuẫn, Trường kích | Quân sự | Thủ thành |
| hero-243 | thai-cong | Thái Công | Giáp sĩ | 2 | 36 | 1 | attack | Đao thuẫn, Trường kích | Quân sự | Thủ thành |
| hero-244 | thai-van-tien-tu | Thái Vân Tiên Tử | Đạo sĩ | 2 | 36 | 35 | resistance | Cung tiễn | Nội chính | Nông nghiệp |
| hero-245 | tran-nguyen | Trần Nguyên | Giáp sĩ | 2 | 36 | 1 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-246 | tu-cat | Từ Cát | Chân nhân | 2 | 36 | 1 | maxHp | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-247 | vuong-binh | Vương Bình | Đạo sĩ | 2 | 36 | 1 | maxMana | Cung tiễn | Thương nghiệp | Nội chính |
| hero-248 | an-pha-bai | Ân Phá Bại | Giáp sĩ | 2 | 35 | 34 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-249 | bach-huu-hoan | Bách Hữu Hoạn | Chân nhân | 2 | 35 | 1 | defense | Đao thuẫn, Cung tiễn | Nội chính | Nông nghiệp |
| hero-250 | bich-thuy-du | Bích Thủy Du | Đạo sĩ | 2 | 35 | 30 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-251 | cang-kim-long | Cang Kim Long | Đạo sĩ | 2 | 35 | 25 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-252 | chan-nhan-thien-dinh | Chân Nhân Thiên Đình | Chân nhân | 2 | 35 | 35 | defense | Đao thuẫn, Cung tiễn | Nội chính | Nông nghiệp |
| hero-253 | chan-thuy-dan | Chẩn Thủy Dẫn | Đạo sĩ | 2 | 35 | 27 | resistance | Cung tiễn, Đao thuẫn | Nội chính | Nông nghiệp |
| hero-254 | chu-ky-2 | Chu Ký | Giáp sĩ | 2 | 35 | 26 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-255 | chuy-hoa-hau | Chủy Hỏa Hầu | Đạo sĩ | 2 | 35 | 25 | resistance | Cung tiễn, Đao thuẫn | Nội chính | Nông nghiệp |
| hero-256 | co-cong-minh | Cơ Công Minh | Giáp sĩ | 2 | 35 | 33 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-257 | co-thuc-duc | Cơ Thúc Đức | Giáp sĩ | 2 | 35 | 33 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-258 | co-thuy-bao | Cơ Thủy Báo | Đạo sĩ | 2 | 35 | 25 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-259 | dieu-trung | Diêu Trung | Giáp sĩ | 2 | 35 | 25 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-260 | duc-hoa-xa | Dực Hỏa Xà | Đạo sĩ | 2 | 35 | 30 | resistance | Cung tiễn, Đao thuẫn | Nội chính | Nông nghiệp |
| hero-261 | dao-si-thien-dinh | Đạo Sĩ Thiên Đình | Đạo sĩ | 2 | 35 | 35 | maxMana | Cung tiễn | Thương nghiệp | Nội chính |
| hero-262 | dau-kim-nguu | Đẩu Kim Ngưu | Đạo sĩ | 2 | 35 | 35 | maxMana | Cung tiễn, Đao thuẫn | Thương nghiệp | Nội chính |
| hero-263 | dau-moc-giai | Đẩu Mộc Giải | Đạo sĩ | 2 | 35 | 32 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-264 | de-tho-lac | Đê Thổ Lạc | Đạo sĩ | 2 | 35 | 32 | maxMana | Cung tiễn, Đao thuẫn | Thương nghiệp | Nội chính |
| hero-265 | giac-moc-giao | Giác Mộc Giao | Đạo sĩ | 2 | 35 | 34 | maxMana | Cung tiễn, Đao thuẫn | Thương nghiệp | Nội chính |
| hero-266 | giap-si-thien-dinh | Giáp Sĩ Thiên Đình | Giáp sĩ | 2 | 35 | 35 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-267 | hac-moc-lan | Hắc Mộc Lan | Giáp sĩ | 2 | 35 | 26 | attack | Trường kích | Quân sự | Thủ thành |
| hero-268 | ho-thang | Hồ Thăng | Giáp sĩ | 2 | 35 | 33 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-269 | ho-ve-thien-dinh | Hộ Vệ Thiên Đình | Giáp sĩ | 2 | 35 | 35 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-270 | hu-nhat-thu | Hư Nhật Thử | Đạo sĩ | 2 | 35 | 28 | maxMana | Cung tiễn, Đao thuẫn | Thương nghiệp | Nội chính |
| hero-271 | khue-moc-lang | Khuê Mộc Lang | Đạo sĩ | 2 | 35 | 29 | maxMana | Cung tiễn, Đao thuẫn | Thương nghiệp | Nội chính |
| hero-272 | khuong-van-hoan | Khương Văn Hoán | Giáp sĩ | 2 | 35 | 32 | maxHp | Kỵ binh, Cung tiễn | Thủ thành | Quân sự |
| hero-273 | kieu-khon | Kiều Khôn | Đạo sĩ | 2 | 35 | 31 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-274 | lau-kim-cau | Lâu Kim Cẩu | Đạo sĩ | 2 | 35 | 33 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-275 | lieu-tho-chuong | Liễu Thổ Chương | Đạo sĩ | 2 | 35 | 28 | resistance | Cung tiễn, Đao thuẫn | Nội chính | Nông nghiệp |
| hero-276 | ma-thien | Mã Thiện | Giáp sĩ | 2 | 35 | 36 | defense | Kỵ binh | Thủ thành | Quân sự |
| hero-277 | ma-trung | Mã Trung | Giáp sĩ | 2 | 35 | 25 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-278 | mai-ba | Mai Bá | Đạo sĩ | 2 | 35 | 33 | resistance | Cung tiễn, Đao thuẫn | Nội chính | Nông nghiệp |
| hero-279 | mao-nhat-ke | Mão Nhật Kê | Đạo sĩ | 2 | 35 | 33 | resistance | Cung tiễn, Đao thuẫn | Nội chính | Nông nghiệp |
| hero-280 | ngao-binh | Ngao Bính | Giáp sĩ | 2 | 35 | 38 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-281 | ngo-khiem | Ngô Khiêm | Giáp sĩ | 2 | 35 | 35 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-282 | nguy-bi | Ngụy Bí | Giáp sĩ | 2 | 35 | 33 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-283 | nguy-nguyet-yen | Nguy Nguyệt Yến | Đạo sĩ | 2 | 35 | 32 | maxMana | Cung tiễn, Đao thuẫn | Thương nghiệp | Nội chính |
| hero-284 | ninh-tam-ich | Ninh Tam Ích | Giáp sĩ | 2 | 35 | 1 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-285 | nu-tho-buc | Nữ Thổ Bức | Đạo sĩ | 2 | 35 | 28 | maxMana | Cung tiễn, Đao thuẫn | Thương nghiệp | Nội chính |
| hero-286 | phong-nhat-tho | Phòng Nhật Thố | Đạo sĩ | 2 | 35 | 33 | maxMana | Cung tiễn, Đao thuẫn | Thương nghiệp | Nội chính |
| hero-287 | phuong-cat | Phương Cát | Giáp sĩ | 2 | 35 | 1 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-288 | quy-kim-duong | Quỷ Kim Dương | Đạo sĩ | 2 | 35 | 26 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-289 | sam-thuy-vien | Sâm Thủy Viên | Đạo sĩ | 2 | 35 | 31 | maxMana | Cung tiễn, Đao thuẫn | Thương nghiệp | Nội chính |
| hero-290 | tam-nguyet-ho | Tâm Nguyệt Hồ | Đạo sĩ | 2 | 35 | 34 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-291 | tat-nguyet-o | Tất Nguyệt Ô | Đạo sĩ | 2 | 35 | 33 | maxMana | Cung tiễn, Đao thuẫn | Thương nghiệp | Nội chính |
| hero-292 | tham-tieu | Thẩm Tiêu | Giáp sĩ | 2 | 35 | 34 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-293 | that-hoa-tru | Thất Hỏa Trư | Đạo sĩ | 2 | 35 | 28 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-294 | thuy-quan | Thủy Quan | Giáp sĩ | 2 | 35 | 1 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-295 | thuong-sinh-tinh-quan | Thượng Sinh Tinh Quân | Chân nhân | 2 | 35 | 33 | resistance | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-296 | tiet-phong | Tiết Phong | Giáp sĩ | 2 | 35 | 29 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-297 | tieu-dien | Tiêu Điện | Giáp sĩ | 2 | 35 | 1 | attack | Đao thuẫn, Trường kích | Quân sự | Thủ thành |
| hero-298 | tinh-moc-han | Tỉnh Mộc Hãn | Đạo sĩ | 2 | 35 | 25 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-299 | tinh-nhat-ma | Tinh Nhật Mã | Đạo sĩ | 2 | 35 | 35 | maxMana | Cung tiễn, Đao thuẫn | Thương nghiệp | Nội chính |
| hero-300 | ton-bao | Tôn Bảo | Giáp sĩ | 2 | 35 | 32 | maxHp | Đao thuẫn | Thủ thành | Quân sự |
| hero-301 | trac-cong | Trác Công | Giáp sĩ | 2 | 35 | 1 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-302 | tran-ngo | Trần Ngô | Giáp sĩ | 2 | 35 | 27 | attack | Đao thuẫn | Quân sự | Thủ thành |
| hero-303 | trien-tu-giang | Triển Tử Giang | Chân nhân | 2 | 35 | 26 | maxHp | Trường kích, Kỵ binh | Nông nghiệp | Nội chính |
| hero-304 | trieu-dien | Triều Điền | Giáp sĩ | 2 | 35 | 29 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-305 | trieu-thien-quan | Triệu Thiên Quân | Đạo sĩ | 2 | 35 | 33 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-306 | truong-linh-nguyet | Trương Linh Nguyệt | Chân nhân | 2 | 35 | 30 | resistance | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-307 | truong-nguyet-loc | Trương Nguyệt Lộc | Đạo sĩ | 2 | 35 | 34 | maxMana | Cung tiễn, Đao thuẫn | Thương nghiệp | Nội chính |
| hero-308 | truong-nhi-dinh-quang-tien | Trường Nhĩ Định Quang Tiên | Đạo sĩ | 2 | 35 | 27 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-309 | truong-son | Trương Sơn | Giáp sĩ | 2 | 35 | 35 | maxHp | Đao thuẫn | Thủ thành | Quân sự |
| hero-310 | tu-thanh | Tu Thành | Giáp sĩ | 2 | 35 | 1 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-311 | tu-khon | Từ Khôn | Giáp sĩ | 2 | 35 | 30 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-312 | tu-loc-tinh-quan | Tư Lộc Tinh Quân | Chân nhân | 2 | 35 | 26 | maxHp | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-313 | tu-menh-tinh-quan | Tư Mệnh Tinh Quân | Chân nhân | 2 | 35 | 30 | resistance | Trường kích, Kỵ binh | Nông nghiệp | Nội chính |
| hero-314 | uong-tuong | Uông Tường | Giáp sĩ | 2 | 35 | 1 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-315 | vi-hoa-ho | Vĩ Hỏa Hổ | Đạo sĩ | 2 | 35 | 31 | resistance | Cung tiễn, Đao thuẫn | Nội chính | Nông nghiệp |
| hero-316 | vi-tho-tri | Vị Thổ Trĩ | Đạo sĩ | 2 | 35 | 30 | resistance | Cung tiễn, Đao thuẫn | Nội chính | Nông nghiệp |
| hero-317 | vuong-ho | Vương Hổ | Giáp sĩ | 2 | 35 | 35 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-318 | au-duong-thuan | Âu Dương Thuần | Giáp sĩ | 2 | 34 | 29 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-319 | bach-ho-tinh-quan | Bạch Hổ Tinh Quân | Chân nhân | 2 | 34 | 26 | defense | Đao thuẫn, Cung tiễn | Nội chính | Nông nghiệp |
| hero-320 | bao-long | Bão Long | Giáp sĩ | 2 | 34 | 1 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-321 | bien-kim-long | Biện Kim Long | Giáp sĩ | 2 | 34 | 27 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-322 | chi-ton-ngoc | Chí Tôn Ngọc | Đạo sĩ | 2 | 34 | 27 | resistance | Cung tiễn, Đao thuẫn | Nội chính | Nông nghiệp |
| hero-323 | cong-ton-dac | Công Tôn Đạc | Giáp sĩ | 2 | 34 | 31 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-324 | cuu-mo | Cưu Mỗ | Đạo sĩ | 2 | 34 | 32 | maxMana | Cung tiễn, Đao thuẫn | Thương nghiệp | Nội chính |
| hero-325 | dieu-kim-tu | Diêu Kim Tú | Giáp sĩ | 2 | 34 | 1 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-326 | dau-vinh | Đậu Vinh | Giáp sĩ | 2 | 34 | 27 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-327 | doan-thanh | Đoàn Thanh | Giáp sĩ | 2 | 34 | 1 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-328 | do-nguyen-tien | Đỗ Nguyên Tiển | Đạo sĩ | 2 | 34 | 33 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-329 | dong-thien-quan | Đổng Thiên Quân | Đạo sĩ | 2 | 34 | 28 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-330 | hoang-binh-khanh | Hoàng Bính Khánh | Đạo sĩ | 2 | 34 | 1 | resistance | Cung tiễn | Nội chính | Nông nghiệp |
| hero-331 | ho-thien-bang | Hồ Thiên Bằng | Giáp sĩ | 2 | 34 | 25 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-332 | ho-van-truong | Hỗ Văn Trường | Giáp sĩ | 2 | 34 | 31 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-333 | ich-toan-tinh-quan | Ích Toán Tinh Quân | Chân nhân | 2 | 34 | 34 | resistance | Trường kích, Kỵ binh | Nông nghiệp | Nội chính |
| hero-334 | khong-thanh | Khổng Thành | Giáp sĩ | 2 | 34 | 1 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-335 | khuong-van-le | Khương Văn Lễ | Giáp sĩ | 2 | 34 | 30 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-336 | kim-quang-tien | Kim Quang Tiên | Chân nhân | 2 | 34 | 30 | defense | Đao thuẫn, Cung tiễn | Nội chính | Nông nghiệp |
| hero-337 | linh-bao-phap-su | Linh Bảo Pháp Sư | Đạo sĩ | 2 | 34 | 35 | maxMana | Cung tiễn, Đao thuẫn | Thương nghiệp | Nội chính |
| hero-338 | loi-bang | Lôi Bằng | Đạo sĩ | 2 | 34 | 30 | maxMana | Cung tiễn, Đao thuẫn | Thương nghiệp | Nội chính |
| hero-339 | loi-khai | Lôi Khai | Giáp sĩ | 2 | 34 | 35 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-340 | ly-xuong | Lý Xương | Đạo sĩ | 2 | 34 | 1 | maxMana | Cung tiễn | Thương nghiệp | Nội chính |
| hero-341 | minh-van-chuong | Minh Văn Chương | Chân nhân | 2 | 34 | 30 | maxHp | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-342 | moc-thien-la | Mộc Thiên La | Chân nhân | 2 | 34 | 26 | maxHp | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-343 | ngac-sung-vu | Ngạc Sùng Vũ | Đạo sĩ | 2 | 34 | 33 | maxMana | Cung tiễn, Đao thuẫn | Thương nghiệp | Nội chính |
| hero-344 | phuong-nghia-chan | Phương Nghĩa Chân | Giáp sĩ | 2 | 34 | 31 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-345 | thach-thuc-thong | Thạch Thục Thông | Chân nhân | 2 | 34 | 35 | defense | Trường kích, Kỵ binh | Nội chính | Nông nghiệp |
| hero-346 | than-le | Thân Lễ | Giáp sĩ | 2 | 34 | 32 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-347 | thoi-cu-khanh | Thôi Cự Khanh | Chân nhân | 2 | 34 | 34 | maxHp | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-348 | tien-bao | Tiền Bảo | Đạo sĩ | 2 | 34 | 27 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-349 | tran-canh | Trần Canh | Chân nhân | 2 | 34 | 29 | maxHp | Trường kích, Kỵ binh | Nông nghiệp | Nội chính |
| hero-350 | tran-ke-chan | Trần Kế Chân | Giáp sĩ | 2 | 34 | 1 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-351 | tran-quy-trinh | Trần Quý Trinh | Giáp sĩ | 2 | 34 | 25 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-352 | trieu-khai | Triệu Khải | Đạo sĩ | 2 | 34 | 31 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-353 | trinh-xuan | Trịnh Xuân | Đạo sĩ | 2 | 34 | 34 | resistance | Cung tiễn, Đao thuẫn | Nội chính | Nông nghiệp |
| hero-354 | truong-thien-quan | Trương Thiên Quân | Đạo sĩ | 2 | 34 | 33 | resistance | Cung tiễn, Đao thuẫn | Nội chính | Nông nghiệp |
| hero-355 | truong-tiet | Trương Tiết | Giáp sĩ | 2 | 34 | 33 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-356 | tu-cai | Từ Cái | Giáp sĩ | 2 | 34 | 34 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-357 | ba-di | Bá Di | Đạo sĩ | 2 | 33 | 29 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-358 | ba-dat | Bá Đạt | Đạo sĩ | 2 | 33 | 29 | resistance | Cung tiễn, Đao thuẫn | Nội chính | Nông nghiệp |
| hero-359 | cau-thu-tien | Cầu Thủ Tiên | Chân nhân | 2 | 33 | 28 | maxHp | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-360 | cu-mon-tinh-quan | Cự Môn Tinh Quân | Chân nhân | 2 | 33 | 26 | resistance | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-361 | diep-trung | Diệp Trung | Giáp sĩ | 2 | 33 | 1 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-362 | du-thanh | Dư Thành | Giáp sĩ | 2 | 33 | 33 | attack | Đao thuẫn | Quân sự | Thủ thành |
| hero-363 | dia-quan | Địa Quan | Đạo sĩ | 2 | 33 | 1 | resistance | Cung tiễn | Nội chính | Nông nghiệp |
| hero-364 | hoang-canh-nguyen | Hoàng Cảnh Nguyên | Giáp sĩ | 2 | 33 | 1 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-365 | hoang-nguyen-te | Hoàng Nguyên Tế | Giáp sĩ | 2 | 33 | 31 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-366 | hoac-chi-nguyen | Hoắc Chi Nguyên | Giáp sĩ | 2 | 33 | 1 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-367 | ho-loi | Hồ Lôi | Giáp sĩ | 2 | 33 | 25 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-368 | kim-thai | Kim Thái | Giáp sĩ | 2 | 33 | 28 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-369 | lo-chi | Lỗ Chi | Giáp sĩ | 2 | 33 | 1 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-370 | loc-ton-tinh-quan | Lộc Tồn Tinh Quân | Chân nhân | 2 | 33 | 27 | maxHp | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-371 | ly-can | Lý Cấn | Giáp sĩ | 2 | 33 | 27 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-372 | ma-phuong | Mã Phương | Giáp sĩ | 2 | 33 | 27 | defense | Đao thuẫn | Thủ thành | Quân sự |
| hero-373 | manh-phi-khanh | Mạnh Phi Khanh | Chân nhân | 2 | 33 | 28 | maxHp | Trường kích, Kỵ binh | Nông nghiệp | Nội chính |
| hero-374 | pha-quan-tinh-quan | Phá Quân Tinh Quân | Chân nhân | 2 | 33 | 31 | defense | Đao thuẫn, Cung tiễn | Nội chính | Nông nghiệp |
| hero-375 | phuong-thanh | Phương Thanh | Đạo sĩ | 2 | 33 | 30 | resistance | Cung tiễn, Đao thuẫn | Nội chính | Nông nghiệp |
| hero-376 | sung-hau-ho | Sùng Hầu Hổ | Giáp sĩ | 2 | 33 | 35 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-377 | tham-khiem | Thẩm Khiêm | Đạo sĩ | 2 | 33 | 27 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-378 | thieu-cong | Thiệu Công | Đạo sĩ | 2 | 33 | 34 | resistance | Cung tiễn, Đao thuẫn | Nội chính | Nông nghiệp |
| hero-379 | thuc-te | Thúc Tề | Đạo sĩ | 2 | 33 | 35 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-380 | tieu-ngan | Tiêu Ngân | Giáp sĩ | 2 | 33 | 29 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-381 | to-lam | Tổ Lâm | Giáp sĩ | 2 | 33 | 1 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-382 | ton-tuong | Tôn Tường | Chân nhân | 2 | 33 | 1 | maxHp | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-383 | trieu-thang | Triệu Thăng | Đạo sĩ | 2 | 33 | 26 | maxMana | Cung tiễn, Đao thuẫn | Thương nghiệp | Nội chính |
| hero-384 | trong-dot | Trọng Đột | Đạo sĩ | 2 | 33 | 33 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-385 | tuyet-linh-lung | Tuyết Linh Lung | Chân nhân | 2 | 33 | 34 | maxHp | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-386 | tu-ma-khanh | Tư Mã Khanh | Chân nhân | 2 | 33 | 34 | defense | Trường kích, Kỵ binh | Nội chính | Nông nghiệp |
| hero-387 | tu-phuong | Từ Phương | Giáp sĩ | 2 | 33 | 26 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-388 | tu-trung | Từ Trung | Giáp sĩ | 2 | 33 | 27 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-389 | ve-ngoc-khanh | Vệ Ngọc Khanh | Chân nhân | 2 | 33 | 29 | resistance | Trường kích, Kỵ binh | Nông nghiệp | Nội chính |
| hero-390 | vien-thien-quan | Viên Thiên Quân | Đạo sĩ | 2 | 33 | 33 | maxMana | Cung tiễn, Đao thuẫn | Thương nghiệp | Nội chính |
| hero-391 | vu-vinh | Vũ Vinh | Giáp sĩ | 2 | 33 | 28 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-392 | vuong-van-khanh | Vương Văn Khanh | Giáp sĩ | 2 | 33 | 31 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-393 | ba-quat | Bá Quát | Đạo sĩ | 2 | 32 | 33 | resistance | Cung tiễn, Đao thuẫn | Nội chính | Nông nghiệp |
| hero-394 | bach-hien-trung | Bách Hiển Trung | Đạo sĩ | 2 | 32 | 33 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-395 | bach-van-thai | Bạch Văn Thái | Đạo sĩ | 2 | 32 | 26 | maxMana | Cung tiễn, Đao thuẫn | Thương nghiệp | Nội chính |
| hero-396 | canh-nhan | Cảnh Nhan | Giáp sĩ | 2 | 32 | 1 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-397 | cam-xao-van | Cầm Xảo Vân | Đạo sĩ | 2 | 32 | 30 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-398 | chu-canh | Chu Canh | Đạo sĩ | 2 | 32 | 1 | resistance | Cung tiễn | Nội chính | Nông nghiệp |
| hero-399 | chu-ky | Chu Kỷ | Giáp sĩ | 2 | 32 | 25 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-400 | co-thuc-thang | Cơ Thúc Thăng | Đạo sĩ | 2 | 32 | 34 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-401 | dieu-thu-luong | Diêu Thứ Lương | Giáp sĩ | 2 | 32 | 25 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-402 | gia-thanh | Giả Thành | Giáp sĩ | 2 | 32 | 1 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-403 | ha-tuong | Hạ Tường | Chân nhân | 2 | 32 | 1 | maxHp | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-404 | khuong-trung | Khương Trung | Giáp sĩ | 2 | 32 | 1 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-405 | kim-co-tien | Kim Cô Tiên | Đạo sĩ | 2 | 32 | 34 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-406 | kim-thanh | Kim Thành | Giáp sĩ | 2 | 32 | 28 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-407 | liem-trinh-tinh-quan | Liêm Trinh Tinh Quân | Chân nhân | 2 | 32 | 25 | maxHp | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-408 | long-tu-ho | Long Tu Hổ | Đạo sĩ | 2 | 32 | 34 | resistance | Cung tiễn, Đao thuẫn | Nội chính | Nông nghiệp |
| hero-409 | mao-cong-toai | Mao Công Toại | Đạo sĩ | 2 | 32 | 26 | resistance | Cung tiễn, Đao thuẫn | Nội chính | Nông nghiệp |
| hero-410 | ngac-thuan | Ngạc Thuận | Đạo sĩ | 2 | 32 | 31 | resistance | Cung tiễn, Đao thuẫn | Nội chính | Nông nghiệp |
| hero-411 | phuong-bat | Phương Bật | Giáp sĩ | 2 | 32 | 28 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-412 | tan-phi | Tần Phi | Giáp sĩ | 2 | 32 | 26 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-413 | thai-van-dong-tu | Thái Vân Đồng Tử | Đạo sĩ | 2 | 32 | 29 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-414 | thuy-hoa-dong-nhi | Thủy Hỏa Đồng Nhi | Đạo sĩ | 2 | 32 | 25 | resistance | Cung tiễn, Đao thuẫn | Nội chính | Nông nghiệp |
| hero-415 | thuong-le | Thường Lễ | Đạo sĩ | 2 | 32 | 30 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-416 | ton-diem-hong | Tôn Diễm Hồng | Chân nhân | 2 | 32 | 32 | resistance | Trường kích, Kỵ binh | Nông nghiệp | Nội chính |
| hero-417 | ton-hop | Tôn Hợp | Giáp sĩ | 2 | 32 | 30 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-418 | tong-di-nhan | Tống Dị Nhân | Đạo sĩ | 2 | 32 | 31 | maxMana | Cung tiễn, Đao thuẫn | Thương nghiệp | Nội chính |
| hero-419 | tran-canh-2 | Trần Canh | Đạo sĩ | 2 | 32 | 26 | maxMana | Cung tiễn, Đao thuẫn | Thương nghiệp | Nội chính |
| hero-420 | tran-cuu-cong | Trần Cửu Công | Đạo sĩ | 2 | 32 | 30 | resistance | Cung tiễn, Đao thuẫn | Nội chính | Nông nghiệp |
| hero-421 | trong-hot | Trọng Hốt | Đạo sĩ | 2 | 32 | 32 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-422 | truong-phuong | Trương Phượng | Giáp sĩ | 2 | 32 | 30 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-423 | tu-hanh | Từ Hành | Giáp sĩ | 2 | 32 | 31 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-424 | vien-dinh-tuong | Viên Đỉnh Tương | Giáp sĩ | 2 | 32 | 1 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-425 | vuong-ta | Vương Tá | Đạo sĩ | 2 | 32 | 34 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-426 | xa-khon | Xa Khôn | Giáp sĩ | 2 | 32 | 1 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-427 | xich-van-dong-tu | Xích Vân Đồng Tử | Đạo sĩ | 2 | 32 | 30 | maxMana | Cung tiễn, Đao thuẫn | Thương nghiệp | Nội chính |
| hero-428 | ba-cam | Bá Cầm | Đạo sĩ | 2 | 31 | 29 | resistance | Cung tiễn, Đao thuẫn | Nội chính | Nông nghiệp |
| hero-429 | chu-thang | Chu Thăng | Đạo sĩ | 2 | 31 | 25 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-430 | cuu-dau-tri-ke-tinh | Cửu Đầu Trĩ Kê Tinh | Chân nhân | 2 | 31 | 26 | maxHp | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-431 | dieu-thieu-ty | Diêu Thiếu Ty | Chân nhân | 2 | 31 | 27 | maxHp | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-432 | du-hue | Dư Huệ | Đạo sĩ | 2 | 31 | 1 | maxMana | Cung tiễn | Thương nghiệp | Nội chính |
| hero-433 | du-tien | Dư Tiên | Giáp sĩ | 2 | 31 | 31 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-434 | hinh-tam-loan | Hình Tam Loan | Giáp sĩ | 2 | 31 | 1 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-435 | ho-bach-nhan | Hô Bách Nhan | Chân nhân | 2 | 31 | 1 | maxHp | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-436 | kim-nam-dao | Kim Nam Đạo | Giáp sĩ | 2 | 31 | 1 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-437 | lam-thien | Lâm Thiện | Giáp sĩ | 2 | 31 | 28 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-438 | ly-binh | Lý Bình | Chân nhân | 2 | 31 | 26 | defense | Đao thuẫn, Cung tiễn | Nội chính | Nông nghiệp |
| hero-439 | ly-duoc | Lý Dược | Giáp sĩ | 2 | 31 | 1 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-440 | mai-duc | Mai Đức | Giáp sĩ | 2 | 31 | 34 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-441 | minh-nguyet-dong-tu | Minh Nguyệt Đồng Tử | Đạo sĩ | 2 | 31 | 27 | maxMana | Cung tiễn, Đao thuẫn | Thương nghiệp | Nội chính |
| hero-442 | mon-dao-chinh | Môn Đạo Chính | Giáp sĩ | 2 | 31 | 1 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-443 | nam-cung-quat | Nam Cung Quát | Giáp sĩ | 2 | 31 | 34 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-444 | nhat-khi-tien-ma-nguyen | Nhất Khí Tiên Mã Nguyên | Chân nhân | 2 | 31 | 34 | resistance | Trường kích, Kỵ binh | Nông nghiệp | Nội chính |
| hero-445 | phuong-tuong | Phương Tướng | Giáp sĩ | 2 | 31 | 26 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-446 | tan-nghi-sinh | Tán Nghi Sinh | Đạo sĩ | 2 | 31 | 29 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-447 | te-cong | Tề Công | Đạo sĩ | 2 | 31 | 1 | magic | Cung tiễn | Công nghiệp | Thương nghiệp |
| hero-448 | thien-quan | Thiên Quan | Chân nhân | 2 | 31 | 1 | maxHp | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-449 | thu-ly | Thu Ly | Đạo sĩ | 2 | 31 | 25 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-450 | ti-ba-tinh | Tì Bà Tinh | Chân nhân | 2 | 31 | 25 | defense | Đao thuẫn, Cung tiễn | Nội chính | Nông nghiệp |
| hero-451 | tiet-ac-ho | Tiết Ác Hổ | Đạo sĩ | 2 | 31 | 27 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-452 | vuong-bao | Vương Báo | Giáp sĩ | 2 | 31 | 25 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-453 | ac-lai | Ác Lai | Đạo sĩ | 2 | 30 | 31 | maxMana | Cung tiễn, Đao thuẫn | Thương nghiệp | Nội chính |
| hero-454 | an-thanh-tu | Ân Thành Tú | Đạo sĩ | 2 | 30 | 25 | resistance | Cung tiễn, Đao thuẫn | Nội chính | Nông nghiệp |
| hero-455 | bach-tuoc-dong-tu | Bạch Tước Đồng Tử | Chân nhân | 2 | 30 | 1 | maxHp | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-456 | chan-nhan-nha-chu | Chân Nhân Nhà Chu | Chân nhân | 2 | 30 | 38 | defense | Đao thuẫn, Cung tiễn | Nội chính | Nông nghiệp |
| hero-457 | chan-nhan-nha-thuong | Chân Nhân Nhà Thương | Chân nhân | 2 | 30 | 38 | resistance | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-458 | chan-nhan-yeu-toc | Chân Nhân Yêu Tộc | Chân nhân | 2 | 30 | 30 | resistance | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-459 | cuu-le | Cửu Lê | Đạo sĩ | 2 | 30 | 29 | resistance | Cung tiễn, Đao thuẫn | Nội chính | Nông nghiệp |
| hero-460 | dao-si-nha-chu | Đạo Sĩ Nhà Chu | Đạo sĩ | 2 | 30 | 38 | maxMana | Cung tiễn | Thương nghiệp | Nội chính |
| hero-461 | dao-si-nha-thuong | Đạo Sĩ Nhà Thương | Đạo sĩ | 2 | 30 | 38 | maxMana | Cung tiễn | Thương nghiệp | Nội chính |
| hero-462 | dao-si-yeu-toc | Đạo Sĩ Yêu Tộc | Đạo sĩ | 2 | 30 | 30 | maxMana | Cung tiễn, Đao thuẫn | Thương nghiệp | Nội chính |
| hero-463 | giap-si-nha-chu | Giáp Sĩ Nhà Chu | Giáp sĩ | 2 | 30 | 38 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-464 | giap-si-nha-thuong | Giáp Sĩ Nhà Thương | Giáp sĩ | 2 | 30 | 38 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-465 | giap-si-yeu-toc | Giáp Sĩ Yêu Tộc | Giáp sĩ | 2 | 30 | 30 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-466 | ha-chieu | Hạ Chiêu | Đạo sĩ | 2 | 30 | 32 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-467 | ho-ve-yeu-toc | Hộ Vệ Yêu Tộc | Giáp sĩ | 2 | 30 | 30 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-468 | kim-giac-dong-tu | Kim Giác Đồng Tử | Đạo sĩ | 2 | 30 | 28 | resistance | Cung tiễn, Đao thuẫn | Nội chính | Nông nghiệp |
| hero-469 | kim-ha-dong-nhi | Kim Hà Đồng Nhi | Đạo sĩ | 2 | 30 | 25 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-470 | kim-tuoc-dong-tu | Kim Tước Đồng Tử | Giáp sĩ | 2 | 30 | 1 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-471 | linh-tuoc-dong-tu | Linh Tước Đồng Tử | Đạo sĩ | 2 | 30 | 1 | resistance | Cung tiễn | Nội chính | Nông nghiệp |
| hero-472 | ly-cam | Lý Cẩm | Đạo sĩ | 2 | 30 | 34 | resistance | Cung tiễn, Đao thuẫn | Nội chính | Nông nghiệp |
| hero-473 | man-hoang-chan-nhan | Man Hoang Chân Nhân | Chân nhân | 2 | 30 | 35 | defense | Đao thuẫn, Cung tiễn | Nội chính | Nông nghiệp |
| hero-474 | man-hoang-dao-si | Man Hoang Đạo Sĩ | Đạo sĩ | 2 | 30 | 35 | maxMana | Cung tiễn | Thương nghiệp | Nội chính |
| hero-475 | man-hoang-giap-si | Man Hoang Giáp Sĩ | Giáp sĩ | 2 | 30 | 35 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-476 | man-toc-chan-nhan | Man Tộc Chân Nhân | Chân nhân | 2 | 30 | 30 | resistance | Đao thuẫn, Cung tiễn | Nông nghiệp | Nội chính |
| hero-477 | man-toc-dao-si | Man Tộc Đạo Sĩ | Đạo sĩ | 2 | 30 | 30 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-478 | man-toc-giap-si | Man Tộc Giáp Sĩ | Giáp sĩ | 2 | 30 | 30 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-479 | man-toc-ho-ve | Man Tộc Hộ Vệ | Giáp sĩ | 2 | 30 | 30 | maxHp | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-480 | man-toc-tuong-quan | Man Tộc Tướng Quân | Giáp sĩ | 2 | 30 | 38 | attack | Trường kích, Kỵ binh | Quân sự | Thủ thành |
| hero-481 | ngan-giac-dong-tu | Ngân Giác Đồng Tử | Đạo sĩ | 2 | 30 | 26 | maxMana | Cung tiễn, Đao thuẫn | Thương nghiệp | Nội chính |
| hero-482 | phi-liem | Phi Liêm | Đạo sĩ | 2 | 30 | 32 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-483 | phi-trong | Phí Trọng | Đạo sĩ | 2 | 30 | 32 | resistance | Cung tiễn, Đao thuẫn | Nội chính | Nông nghiệp |
| hero-484 | tieu-tai-than | Tiểu Tài Thần | Chân nhân | 2 | 30 | 101 | defense | Đao thuẫn, Cung tiễn | Nội chính | Nông nghiệp |
| hero-485 | tuong-quan-nha-chu | Tướng Quân Nhà Chu | Giáp sĩ | 2 | 30 | 40 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-486 | tuong-quan-nha-thuong | Tướng Quân Nhà Thương | Giáp sĩ | 2 | 30 | 40 | defense | Trường kích, Kỵ binh | Thủ thành | Quân sự |
| hero-487 | vuu-hon | Vưu Hồn | Đạo sĩ | 2 | 30 | 33 | magic | Cung tiễn, Đao thuẫn | Công nghiệp | Thương nghiệp |
| hero-488 | ly-tinh | Lý Tịnh | Giáp sĩ | 1 | 20 | 45 | attack | Đao thuẫn, Trường kích | Quân sự | Thủ thành |

Excluded unsourced runtime IDs (58): hero-08, hero-10, hero-12, hero-15, hero-17, hero-18, hero-489, hero-490, hero-491, hero-492, hero-493, hero-494, hero-495, hero-496, hero-497, hero-498, hero-499, hero-500, hero-501, hero-502, hero-503, hero-504, hero-505, hero-506, hero-507, hero-508, hero-509, hero-510, hero-511, hero-512, hero-513, hero-514, hero-515, hero-516, hero-517, hero-518, hero-519, hero-520, hero-521, hero-522, hero-523, hero-524, hero-525, hero-526, hero-527, hero-528, hero-529, hero-530, hero-531, hero-532, hero-533, hero-534, hero-535, hero-536, hero-537, hero-538, hero-539, hero-540.
