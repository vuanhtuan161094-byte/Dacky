# Boss & Bất Chu Sơn redesign R1 — DESIGN CANDIDATE
2026-12-25 | Base 7b3d05a29d5c8a70465e837ec517be5ad7fd1a85. Design only, not implementation or LOCK override. No gameplay, numeric retune, Save v4, Engine, master, UI Density, test, workflow or main changes.

## 1. Verified source and receipt
Pinned MySQL source 13d969fc88c141553535c70943aaa98cf9f86616: 5 areas, 25 boss rows, five repeated identities. All 25 carry same source spell IDs 8909,8906,5043,5101. Fields 3–5 repeat the same five troop/gear/spell templates; field 2 uses same templates with swapped initial order. Boss 10/15/20/25 Lý Thượng Tiên uses 830000 of 1073 and 7240–7243 +10. Field1 Ma Quân troops have high raw stats; cannot assume monotonic difficulty. Runtime nominal level and fifth-field growth are local adapters, not original server formulas.
Mobile descriptions: 8909 Thiên Mệnh Ngũ Hành absorbs spell effect and reduces troops; 8906 Cối Xay Số Mệnh seals Nghịch Thiên Thuật, prior R5 HOLD discrepancy and current local 250 MP override vs Mobile 1000; 5043 Kiếm Diệt Sát Thiên Địa lvl70; 5101 Thương Bá Vương Hoàng Long lvl90. Current nominal bosses 40–80; do not bypass eligibility or HOLD. 5101 cannot be assumed castable. Proposed pairs below require exact mapped/level/MP/ownership and other admission checks; no forced casting.
Legacy Buzhou: floors1–3 source level 60–80/80–90/100, general counts 10/20/30; no named formation rows. Current 1+1+1 LOCAL_R2 waves are local, not original. Floors4/5 have 40/50 named rows, 3.45m/10.7m troops; 7/9 waves are local source-preserving partitions. d06BuzhouWave currently substitutes generated keys; planNpcSquads groups unresolved by troop ID, so distinct named rows may be compressed. CI485 first gate5 wave 6 rows -> 3 groups. Need restore source identities before balance changes, not assign fabricated stats.
CI483 run 51738205156 artifact17830120899: six prepared lvl300, gear caps, 141 gems, no spells, 1.8m spears; 6 boss milestone wins, 19 Buzhou wins. Boss25 dead89945 wounded359777 (24.98% unavailable). All Buzhou dead22507 wounded89996 (6.25% initial reserve), no inter-wave grant, 14,327,520 nominal enemies. Not earned progression. CI484 run51741457704: invalid weighted command mix, no artifact. CI485 run51741710819 artifact17831960222: 1.02m mixed troops (600k+300k+120k), six homogeneous squads, selected 8958/8769, but browser timed out before combat at new-game form both cases. Native trial first-round inputs only, no completed mixed battle or comparative video. CI480 earned route lvl57/720 days and no cultivation is strategy-limited, not proof of impossible progression.
Raw NPC ATK/DEF/HP/pop: 1073=50/115/90/5; 1050=30/8/40/1; 1052=150/10/30/2;1053=72/50/90/5. Boss25 weighted population4.15m vs gate5 wave1 2.75m. Raw stats, commander, spells and compression confound result. Compare equal weighted command budget, not headcount; never infer damage formula from raw stats.

## 2. Product design
Boss: targeted tactical battle, equipment acquisition and counterplay. Buzhou: finite campaign with cumulative real losses, regrouping and cultivation unlock. Keep 25 IDs, five independent chains and existing prerequisites, first-clear receipts and existing female hero artwork. Endgame optional to ordinary campaign completion. Max build should ultimately win consistently; intermediate builds should have counterplay and not require gear only obtainable from the target. One named boss one troop; support squads only if separately approved. No new immunity, phase damage gates, elemental system, arena puzzles, hidden multipliers or forced cast. Existing manual/auto turns and artifact choices are sufficient.

## 3. Boss matrix — all 25 proposals
Area themes: Thiên Đình read enemy; Bắc defense/recovery; Nam attack/tempo; Tây spell counterplay; Đông integrated mastery. Candidate two priority spell IDs (NOT final legal loadout); verify four slots with mapped legal alternatives, exact effects and affordability. 5003 defense, 5009/5031/5036 reduce attack, 5040 defense, 5052/5062 absorb+defense, 5102 defense/debuff, 5110 attack/defense debuff are Mobile descriptions, not certification of current consumers. 8906 excluded from design dependency. 5043 only if level70+, 5101 reference until level90 eligibility. Preserve raw roster below as baseline, not approve modifications. If field1 is too difficult, propose revised admission/order or roster only after comparison and owner approval.
|ID|Area|Source name|Source troop/count|Tactical identity variant|Priority spell candidates|
|---|---|---|---|---|---|
|1|Thiên Đình Đại Trận|Điền Tiểu Tiên|1103/300000|Kỵ tiên phong, đọc tốc độ|5040,5009|
|2|Thiên Đình|Thái Tiểu Tiên|1102/480000|Cung áp chế, giữ quân đầu trận|5009,5003|
|3|Thiên Đình|Biện Đại Tiên|1102/600000|Xạ kích, khắc chế hỏa lực|5031,5003|
|4|Thiên Đình|Tiễn Đại Tiên|1102/600000|Cường công, thay chỉ huy|5031,5040|
|5|Thiên Đình|Lý Thượng Tiên|1103/630000|Trấn trận, phản pháp|8909,5040|
|6|Bắc Phương Bảo Tháp|Thái Tiểu Tiên|1042/550000|Cung phòng hộ|5003,5009|
|7|Bắc|Điền Tiểu Tiên|1043/450000|Kỵ phòng thủ|5040,5003|
|8|Bắc|Biện Đại Tiên|1072/600000|Cung giảm công|5031,5040|
|9|Bắc|Tiễn Đại Tiên|1072/800000|Hỏa lực bền|5036,5003|
|10|Bắc|Lý Thượng Tiên|1073/830000|Thành lũy phản pháp|5062,5040|
|11|Nam Phương Bảo Tháp|Điền Tiểu Tiên|1043/450000|Kỵ đánh nhanh|5040,5036|
|12|Nam|Thái Tiểu Tiên|1042/550000|Cung áp chế|5036,5009|
|13|Nam|Biện Đại Tiên|1072/600000|Hiên Viên công phá|5110,5036|
|14|Nam|Tiễn Đại Tiên|1072/800000|Hỏa lực phá giáp|5110,5040|
|15|Nam|Lý Thượng Tiên|1073/830000|Kỵ phản công bền|5102,5110|
|16|Tây Phương Bảo Tháp|Điền Tiểu Tiên|1043/450000|Kỵ phản pháp|8909,5003|
|17|Tây|Thái Tiểu Tiên|1042/550000|Cung giảm công|5036,5052|
|18|Tây|Biện Đại Tiên|1072/600000|Hấp thu, phá thủ|8909,5110|
|19|Tây|Tiễn Đại Tiên|1072/800000|Cung khống chế|5052,5043|
|20|Tây|Lý Thượng Tiên|1073/830000|Trấn ải phản pháp|5062,8909|
|21|Đông Phương Bảo Tháp|Điền Tiểu Tiên|1043/450000|Kỵ hợp chiến|5110,5040|
|22|Đông|Thái Tiểu Tiên|1042/550000|Cung công/thủ phối hợp|5043,5102|
|23|Đông|Biện Đại Tiên|1072/600000|Hiên Viên phá giáp phản pháp|5110,8909|
|24|Đông|Tiễn Đại Tiên|1072/800000|Cung chiến bền|5043,5062|
|25|Đông|Lý Thượng Tiên|1073/830000|Tổng hợp khắc chế, MP, phòng hộ|8909,5102|

## 4. Buzhou campaign: all 19 waves
Preserve source order and total. Floors1–3 learning with locally designed formations; floor4 Thiên Đình campaign; floor5 Biến Dị campaign. Rebind exact sourceRowIndex and GeneralName for floors4–5; preserve separate named squads where existing engine permits, one hero one troop. Unmatched names remain source labels with existing baseline adapter, not invented profiles/stats. No arbitrary new 90 heroes. Reassess legal spells and per-squad presentation after identity mapping.
|Gate.wave|Provenance|Troops|Proposed tactical emphasis|
|---|---|---:|---|
|1.1|LOCAL_R2|32620|Đọc đội hình hỗn hợp|
|2.1|LOCAL_R2|61800|Phối quân khắc chế|
|3.1|LOCAL_R2|83100|Đổi chỉ huy, quản MP|
|4.1|SOURCE rows|675000|Tiền quân hỗn hợp|
|4.2|SOURCE rows|500000|Áp lực cung|
|4.3|SOURCE rows|500000|Cung-kỵ|
|4.4|SOURCE rows|500000|Cung đổi hướng|
|4.5|SOURCE rows|500000|Kỵ tiên phong|
|4.6|SOURCE rows|450000|Kỵ tập trung|
|4.7|SOURCE rows|325000|Trận chốt giữ cửa|
|5.1|SOURCE rows|1400000|Hỏa lực biến dị|
|5.2|SOURCE rows|1240000|Thương giữ tuyến|
|5.3|SOURCE rows|1450000|Cung tập trung|
|5.4|SOURCE rows|1200000|Kỵ xung phong|
|5.5|SOURCE rows|1160000|Cung-kỵ hỗn hợp|
|5.6|SOURCE rows|1340000|Cung áp chế|
|5.7|SOURCE rows|1290000|Cung dồn hỏa lực|
|5.8|SOURCE rows|1170000|Hỗn hợp tổng hợp|
|5.9|SOURCE rows|450000|Hai đội kỵ trấn cửa|
Total 14,327,520. No new troops, count or multiplier proposal yet. Current 30/20-second action window after animation, manual/auto, two artifact choices, switch hero, retreat. Win advances one wave, loss/retreat no progression. Real dead, wounded and MP/HP recovery; no free refill. Between waves permit normal return, actual treatment/production and lawful squad rotation, no compulsory continuous 19 fights. Existing entry minimums/resume preserved. Only last wave settles floor reward; no duplicate claims. Compact next-wave preview: identities, units, counts/weighted command, actual previous losses, available force, MP/HP, food, travel and one dispatch action. No global UI overhaul.

## 5. Rewards and replay value
Keep G01 owner-approved local rules: boss daily2, node daily lock, first clear, bound/owned exclusion, escrow/pending and actual participant. E01 target groups physical/defense/Vũ lực/Đạo pháp/Thể lực; E03 repeat bands boss16–19=81–90 after10 wins,20–22=91–100 after15,23–25=101–108 after20. No changed rates or guarantees. Preview current eligible loot focus. Gate bonuses 4713 (2/3/4/5/6) and 95601/95602/95603 preserved, exact existing quantities.
Source book IDs cross-check Mobile name/effect and current R2 consumer: 8902 500k;8903 1m;8904 5m;6316 10m;8905 50m XP. Source frequency unknown. Current R2 after cleared gate: finished 12h cultivation, one active per gate, cooldown2/2/5/4/30 days. KEEP cadence; no additional book directly on battle win. Gate clear highlights unlocked cultivation, idle hero selection, exact quote and next book time. Max-level hero cannot cultivate; develop reserve heroes. Legacy27 equipment rules reference only, no automatic loot joins. Boss builds -> Buzhou clear -> cultivation books -> new commanders -> stronger Boss/gear. Replay Boss per existing cap, actual report best turns/loss as display only; cleared Buzhou remains cleared, replay reports; optional later challenge with no entitlement only if approved. No new currency, no reset/regrant.

## 6. Balance and implementation boundary
Compare equal weighted command budget and lawful actual gear/spell conditions, same seeds. Use existing CI483 reference and intermediate legal samples; no fabricated earned state. Read actual per-round incoming/outgoing, casts/MP, counter, dead/wounded, turns, win/cost. Qualitative goal: eligible developing builds learn counterplay; specialization reduces losses; max reliably wins, gate5 cumulative attrition meaningful but not compulsory excessive grind. No numerical target/retune accepted. First correct source identity/eligibility mapping, then test encounter config; separate owner approval for changes to counts, levels, economic rewards or formulas.
B01 source contract exact 25/19 and 90 rows, legal spells and HOLD. B02 pilot one region five bosses using existing config/strategy. B03 pilot gate5 source identities and cultivation UX. B04 complete 25+19 once accepted. No extra QA/harness, no main merge. This pass docs only, no runtime design applied. 127/138 unchanged; 24.02 and 17.04 remain open.

## Sources
[Legacy Boss](../src/legacy-endgame-catalog.js), [Legacy Buzhou](../src/legacy-buzhou-catalog.js), [NPC troops](../src/legacy-pve-troops.js), [D06 waves](../src/d06-encounter-data.js), [PvE](../src/pve-campaign.js), [Combat V13](../src/combat/product-v13.js), [Engine](../src/engine.js), [Mobile snapshot](../src/mobile-source-catalog.js), [R2 cultivation](../src/hero-progression-r2.js), [G01](../src/g01-pve-reward-data.js), [E01](E01_EQUIPMENT_BOSS_ENDGAME_20261209.md), [E03](E03_ENDGAME_SPECIALIZATION_20261209.md), [Progression package](FINAL_PROGRESSION_ENDGAME_DESIGN_PACKAGE.md).
CI483 https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/51738205156 ; CI484 https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/51741457704 ; CI485 https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/51741710819 .
