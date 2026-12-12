# DACKY — FINAL PROGRESSION & ENDGAME DESIGN PACKAGE
Ngày phê duyệt: 2026-12-12 ICT.
**DESIGN APPROVED / HANDOFF COMPLETE — IMPLEMENTATION NOT AUTHORIZED.**
Repository: `vuanhtuan161094-byte/Dacky`; branch: `review/dacky-premium-visual-rebuild`; exact base: `7633e5e7b770d36352a58548d57b3eda9acee383`. Runtime release không đổi: R10 `bdd72935ed4e070e9b64f2af0060d89e9cbb79c0`, CI146 PASS (lịch sử). Tài liệu này là bản tích hợp PROG-R1–R5, không phải bản release, runtime test hoặc chứng nhận 365 ngày.

## 0. Authority và phạm vi
- Owner đã chọn A FINAL PROGRESSION & ENDGAME DESIGN PACKAGE, xác nhận tất cả PROG-D01–D10=B, PR-R01–R08=B, MC-D01–D10=B, EG-D01–D10=B (38/38).
- B được duyệt là **hướng thiết kế và yêu cầu bàn giao**; các hồ sơ tham chiếu vẫn nguyên trạng. Mọi giá trị thử nghiệm, mục tiêu ngày, mô hình, lựa chọn roster/gear, ngưỡng dự phòng là kế hoạch có điều kiện, không trở thành LOCK mới, không cấp quyền sửa consumer.
- Thứ tự áp dụng: [DECISIONS](../DECISIONS.md), [CURRENT_RELEASE](CURRENT_RELEASE.md), quyết định owner còn hiệu lực, [FINAL_MILITARY_DESIGN_PACKAGE](FINAL_MILITARY_DESIGN_PACKAGE.md); package này làm rõ hướng progression, không ghi đè các LOCK. Khi mâu thuẫn source/runtime, giữ consumer hiện hành, ghi discrepancy; chỉ thay đổi sau quyết định riêng của owner. R5 làm rõ ngân sách chiến dịch R4/R3, R3–R5 thu hẹp mục tiêu R2 chứ không đổi unlock.
- Giữ ONE GAME, Web Desktop/offline HTML, Save v4, production ×5, training ×10, march ×20, mở đầu 3 slot xây dựng, strong-v2/restore-v1, hp-v1, .24 sequential, R6 city art, 151 VFX, 8906 HOLD, 18 set milestones HOLD và 5056 Guard 3 nodes HOLD; các Guard/AI design đã duyệt quân sự chưa được xem là live. Không sửa runtime, Save, asset, LOCK, giá, reward, nguồn ID, NPC, rate, CI, main; không merge/force push, Codex Cloud, render hay QA lan man.
- R1 standalone không tìm được trong audit R2 và truy vấn commit PROG-R1 không trả kết quả; phần R1 được kế thừa từ recap có ghi rõ trong R2: 48 story, 33 mandatory/15 optional; 56/56 functional routes lịch sử, 1.890 story vouchers, 80/200/360 daily, 180 weekly, tower 9.999, sáu R2 phase rates. Không nâng recap thành test mới hoặc tuyên bố đọc độc lập báo cáo R1.
- Nguồn được đóng mốc: [R2 fb0177bd](https://github.com/vuanhtuan161094-byte/Dacky/blob/fb0177bd9935a62d73a9a11eb684abc8e2e0340e/DackyMobile/docs/PROG_R2_TOTAL_PROGRESSION_DESIGN.md), [R3 3f7b519](https://github.com/vuanhtuan161094-byte/Dacky/blob/3f7b5190b530f03bc2fea3cd3d21321ade932c17/DackyMobile/docs/PROG_R3_RESOURCE_CLOSURE.md), [R4 677d5e41](https://github.com/vuanhtuan161094-byte/Dacky/blob/677d5e41f0c8b1dbc459692b1034089b79893c30/DackyMobile/docs/PROG_R4_MULTI_CITY_ECONOMY_DESIGN.md), [R5 7633e5e](https://github.com/vuanhtuan161094-byte/Dacky/blob/7633e5e7b770d36352a58548d57b3eda9acee383/DackyMobile/docs/PROG_R5_TOTAL_ENDGAME_CAMPAIGN_DESIGN.md). Bảng trích dẫn bên dưới giữ nguyên số liệu thiết kế nguồn; mọi diễn giải là phạm vi handoff, không có test native mới.

## 1. Tuyến sản phẩm thống nhất
| Track | Hoàn thành | Tách biệt / không được thay |
|---|---|---|
| P1 Đế nghiệp | 33 mandatory / 48 nhiệm vụ, 15 optional báo riêng, 8 chương | Chapter = max(legacy storyStage chapter, D07 open chapter); nhận thưởng không thay cho hoàn thành; preserve high-water |
| P2 Thiên hạ | lãnh thổ, thành hợp lệ, 25 Boss theo 5 chain, Bất Chu Sơn 5 tầng / 19 waves | giữ current control và historical first-win độc lập, không cấp quyền qua raid |
| P3 Thần đạo | 6 commander đủ năng lực, focal ascension, pháp bảo per-copy, skill/gear, hồi phục | highest-ever khác current; không yêu cầu max 100 hero /151 artifacts /9999 floors |
| Bá chủ thiên hạ | 33/33 mandatory, 25 distinct Boss, Buzhou5, capital30, 6 lawful squads, stable army, ≥3 named cities, ≥50 connected garrisoned land within cap, ≥18 eligible T3 copies, tower≥250, phục hồi có chứng từ | mục tiêu hiển thị tự nguyện dài hạn; không entitlement, reward, gate, persisted flag, ngày bắt buộc |
| Toàn tập | 48/48, collection đủ điều kiện, tower 9999 | tự nguyện sau năm đầu; không tính HOLD là thứ bắt buộc |
Hành trình: D1/7/30/60/90/120/180/270/365 là checkpoint đánh giá thực tế, không phải thời gian mở khóa. D30–90: xây nền, 4→6 role candidates, quote thẻ và gear, chapter thật; D90–180: focal ascension, city A/B nếu capture thật; D180–270: chapter VIII nếu đủ điều kiện, hoàn thiện mạng và chuyên môn; D270–365: capital30, tối đa 4 named cities, 6 build hợp lệ, **100k ready có điều kiện, 10–20 distinct Boss và Buzhou3–4 có điều kiện**, tower250/512 stretch. 300k ready tham vọng, 500k và 25 Boss/Buzhou5/lv300/24 T3 là stretch dài hạn, không gắn hạn cứng. Không buộc đủ tất cả các band đồng thời. Tham chiếu bảng checkpoint gốc R2 trong phụ lục A; ưu tiên narrowing R3–R5 ở đây.

## 2. Resource closure / thiết kế định lượng
- Thẻ đổi: regular 261 active days, 3 daily và 3 weekly, rank tiến triển giả định; D365 68.790 recurring trước chi, limited 27.940, intensive 130.320. Chỉ cộng 1.890 story/1.690 achievement khi receipt thật. Quota flex 4 daily (20/50/90 mỗi task), 4 weekly (45 mỗi task); UTC day/ISO week, bridge legacy một lần. Không dùng dự báo D05 cũ 193.710 như tiền hiện có; 6281 và XP Xu SKU không có live quote xác minh thì credit 0. Thẻ/Xu riêng, từng loại chỉ một shared ledger.
- Portfolio vốn: 3 storehouse20 +3 granary20, tech06 theo bảng R3, exact quotes / plot / population / rank / blueprint 4906. Kinh đô phát triển neutral D365 khoảng 25.024m food/25.536m wood/17.686m stone/10.697m iron/16.939m gold gồm bridge foundry15, không bao gồm quân/gear/chi phí thường kỳ. Cap không phải số dư. Production×5 đúng một lần; mỗi advance gap tối đa 8h credit production/pop, salary riêng đến24h, queue/cultivation/treatment theo actual elapsed. 1×8h/261 ngày =2088h, gross gold component ~42.546m trước overflow/chi phí, không phải spendable. Từng thành: opening + credit production + lawful tax/trade/receipts/imports − overflow − construction/research/training/upkeep/treatment/salary/gear/growth/exports/transport.
- EXP local 100+34L²; five ascensions + final Lv300 from Lv1 =641.613.390 EXP và 4.628,621 base room-hours có điều kiện. Phi thăng 5×4724 +1.5m gold; 5 rebirths thêm600k, divinity20+deify thêm5.85m (tổng 7.95m một hero). Không duplicate XP; idle và 2/6/12h, max18h/hero/UTC day, manor1/5/10/15/20 →1/2/3/4/6 rooms. Phase min(ascension,earned content), giữ legacy storyStage input; sách Buzhou chỉ sau đúng tầng, không dùng sách tương lai. Focal highest160–250 có điều kiện, six current combat builds. 2 role skills ≥20, một focal gần hiệu lực cap; không buộc max 36 skills.
- Gear: 12 exact chests (Bá Vương/Hoan Hi,150 thẻ/piece, 6 qualifying ISO weeks mỗi bộ, 2 distinct Boss/3 mountain respectively); 24 G01 candidate gear IDs không phải loot bảo đảm. 109 Cam exchange rows là Cổ Khí/Cấm Khí, không phải 6 core slots. 36 core pieces benchmark +10/6★ expected gold 7.476m/483 stones4713; +15/9★ 15.702m/1374; +20/10★ 27.211m/3143 (pity max65.982m/9576). Ưu tiên +10/6★, +15 phần trọng yếu, chỉ max nếu đủ quote. 4713 Xu pack20/24, 3/day if hasDemand; regular repeat ceiling15.660 Xu, 50% →6520 stones có điều kiện; trừ gear, troops, các khoản khác đúng một ví. 1040–1043 cần field1 Boss1–4 và city/barracks22–25; 1050/51 sau Buzhou4 city/barracks26–27, 1052/53 sau Buzhou5 city/barracks28–29. 2/20 và 4/20 stones tương ứng; 1063 cần Tây Kì250002 và city/barracks20. Không sử dụng tier chưa mở.
- Tower: capital5/highest20, tối đa 10 starts/UTC day, failure consume, chỉ +1 floor khi thắng, no cap compression. 250 target, 512 regular stretch, 9999 long term. Không biến 50% planning yield thành win probability.
- Artifact mastery: account days30/90/180 AND copy receipts30/90/180, exact costs; current per-copy per-battle dedup, canceled no mastery, historical per UTC day rule khác; HOLD discrepancy riêng, không sửa. R5 6 recruits Lý Tịnh/Dương Tiễn/Na Tra/Lôi Chấn Tử/Khương Tử Nha/Triệu Công Minh 1840 vouchers (trừ already owned, actual quote), 18 copies 95901/03/05 +6 copies 5054/57/60 =1842 vouchers, one T3 branch per copy 6900, total10582 trước gear/sinks. Copy uniqueness, quota/day và ownership, no free inventory. 18/24 T3 stretch, không assume 44 trận cung cấp180 valid casts cho từng copy.

## 3. Multi-city / quân số / hậu cần
- Mạng K + A nông nghiệp, B công nghiệp, C quân sự, D thương mại. Named city cap min(5,1+floor(capital/8)) =4 ở level30; đây là số named cities ngoài capital. Không cộng thêm satelliteSlots để vượt cap. Capture hợp lệ, starts level1/pop0/stock0/no buildings; recapture không cấp lại; city mất ownership không sản xuất. Không xác định tọa độ/capture time khi chưa scout. City15 satellites, 6 housing15 mỗi city, capital housing25 +4 housing15, caps 219666/city và 229920 capital (network 1108584 capacity, không phải quân hay dân hiện có). Dưỡng dân khi tăng dân, logistics10→20; 30 optional có bottleneck.
- Cap địa bàn max83 tại capital30/tech19=30, land connected/owned/garrisoned/supplied, dampening 1/(1+.04max(0,N−10)), reach23 traversable cells. Không biến raid thành capture. Resource conversion không phải tạo thêm thu nhập. Troop reserve, assigned, moving, garrison, wounded, dead, ready có ledger riêng; local population debited at training order, no civilian teleport.
- Ordinary mix probe 50% spear,20% shield,20% bow,10% cav =1.8 pop/head, 43/37/27/14.8 food/wood/iron/gold per head. 100k/300k/500k gross training đòi 180k/540k/900k civilians và ≥200/600/1000 orders size≤500; chi phí và thời gian trong phụ lục B. Không nhầm total train với ready hoặc weighted commander slots. Static model R4 ở D365 30.509 / 240.971 / 565.064 gross trained với 1/2/3 check-ins 8h ở 261 active days; no actual captures/wars, optimistic whole-gap and no salaries. 3 check-ins ≠ 24h active screen; không bắt buộc đăng nhập. Net ready = actual remaining + completions + legal healed and inbound − assigned/transport/garrison/unavailable/loss; không double count.
- Transport tech07/16 lv20, 3 concurrent convoy slots, 1000 spear escort capacity168k cargo/order, route-dependent ETA/food; resource cargo returns excess/HELD, actual arrival, version and ownership. Troop convoy one ID/order and waiting-wound only transfer (original deadline); admitted cohort không teleport. Nguồn quân qua actual local quote, no fixed 10k transfer rule. 24h food + next recovery + actual route reserve là planning heuristic, không hard gate.
- Clinic capital20 200k weighted beds + 4×clinic15 150k =800k theoretical network; no shared instant bed pool. Duration .3*baseSeconds*count/productivity; training×10 không áp dụng. Real physical overflow 24h; admitted có thể hoàn thành sau hạn; funding và capacity independent. Optional storage bridge khi quote cần, no free revival. R4 75% wounded/25% dead là sensitivity; normal non-retreat non-eliminated attacking victory native 80/20 in R5, actual per-ID floor, defeat/elimination/retreat modifiers. Không áp 80/20 cho mọi trường hợp hoặc assumption all recover.

## 4. Endgame encounter design
- 25 advanced IDs theo 5 independent chains, 19 Buzhou waves (floors1/2/3 mỗi tầng1; floor4=7; floor5=9). Gate4/5 first entry 25k/100k ready, chapter8, valid resume only mid-siege, victory advances one wave, failure/retreat no progress, no partial enemy attrition, only last wave settles floor/G01; no fabricated reward. Boss nominal level gate and actual artifact sequence; 8906 HOLD, 5101 lvl90 unavailable nominal for all 25; 5043 lvl70 only IDs19–25, 8909 control/loss must actually fire. Tiễn/Tiền exact identity mismatch five fallback rows remains open; legacy troop IDs != mobileSourceId; no assumed D02 match by number. Buzhou fallback synthetic commander and exact source stack ordering, no inherited Boss gear/spells. 
- Role-specific P20/50/100/300/500 profiles only test sizes, no required win threshold. 6 lawful homogeneous squads by actual origin/hero current Lv, strategy, tech13, ascension, specialty; cap300000 weighted per hero, not pooled across slots. Raw HP/ATK not damage prediction; sequential speed, .24, max50 rounds, actual spells MP, cancel/absorb, specialty live, no new AI or automatic victory. Use CUNG/KY/THUONG/THUAN as candidate counter routes, not guaranteed source matchup. R5 detailed exact matrices in phụ lục C; all 44 per-ID plan and recovery budgets preserved.
- At uniform mix, 30% loss in P500 normal win =150k losses, 120k wounded, 30k dead, 216k weighted beds, 54k civilians, 2.838m/2.442m/1.782m/.9768m food/wood/iron/gold treatment+replacement. Single capital clinic cannot fit; only waiting wounds transfer and funded clinics. Historical prepared Boss20/25 losses418311–477016 from CI106, not an earned win or expected loss rate.
- Across all proposed 44 profiles, sum16.27m *repeated deployments*, not unique trained troops. 10%/30% loss sensitivity gross required to finish with500k =825400/1476200, more than optimistic R4 565064 by260336/911136. For that same profile list, gross required 500000+3254000*f (normal win 80/20 and all wounds recovered), maximum f≈2% before other commitments with 565064 gross; this is incompatibility probe, not allowable casualty cap. Annual route must be conditional/staggered, use actually viable low-loss build, no nerf/grants.
- Accept actual earned outcome and explicit blockers per stage. 25/25 Boss and 5/5 Buzhou remains long-term optional completion; no promise 365d, no simulated victory and no repeat of expensive QA without authorization.

## 5. Owner decision register — 38/38 approved
| Decision | Owner | B contract (source wording) | Source | Acceptance |
|---|---|---|---|---|
| PROG-D01 | B | three parallel completion tracks, optional composite title | R2 | PE-01 |
| PROG-D02 | B | target bands at 1/7/30/60/90/120/180/270/365; no hard day locks | R2 | PE-02 |
| PROG-D03 | B | 25 distinct bosses + Buzhou5 separate from Chapter VIII | R2 | PE-01, PE-13, PE-14 |
| PROG-D04 | B | current title + connected/garrisoned counts + historical first wins | R2 | PE-05 |
| PROG-D05 | B | tower independent; 250 floor target / 512 regular stretch | R2 | PE-04 |
| PROG-D06 | B | focal ascension, six viable builds, optional max hero | R2 | PE-06, PE-07 |
| PROG-D07 | B | track one shared budget and per-copy goals | R2 | PE-03, PE-08 |
| PROG-D08 | B | exact route-specific Boss/sets/artifact goals, optional post365 | R2 | PE-09, PE-13, PE-14 |
| PROG-D09 | B | quote-backed unlock matrix and blocker navigation | R2 | PE-02, PE-16 |
| PROG-D10 | B | earned-account evidence gates, no new runtime work now; note mastery per-battle vs historic day conflict for separate owner review | R2 | PE-17, PE-18 |
| PR-R01 | B | lean 3 store20+3 granary20 with tech06 and exact quote precheck | R3 | PE-10 |
| PR-R02 | B | budget actual 8h-per-gap credit and log overflow; separate salary/cultivation | R3 | PE-10 |
| PR-R03 | B | population ledger + legitimate alternate supply; distinguish headcount/command | R3 | PE-11 |
| PR-R04 | B | one focal ascension, actual 4724/books and other viable roles | R3 | PE-06 |
| PR-R05 | B | only live typed quote/actual receipts; conditional G01/4713 budget | R3 | PE-03, PE-08 |
| PR-R06 | B | prioritize +10/6★ and +15 for key pieces; use exact quote and actual source IDs | R3 | PE-08 |
| PR-R07 | B | actual bed capacity, death/recovery/transport; loss sensitivity and liquidity reserve | R3 | PE-12, PE-15 |
| PR-R08 | B | conditional 10–20 Boss/3–4 Buzhou bands, actual stretch based on recovery | R3 | PE-02, PE-17 |
| MC-D01 | B | five-city network, role specialized and local balances | R4 | PE-05, PE-10 |
| MC-D02 | B | 6 houses15/city, capital4 extra15, stay<250k | R4 | PE-11 |
| MC-D03 | B | bootstrapped own production and actual growth; no free imports | R4 | PE-11 |
| MC-D04 | B | Dưỡng dân during growth, choose real role effect/gate | R4 | PE-10, PE-11 |
| MC-D05 | B | tech07/16 10→20, optional30 on real need | R4 | PE-12 |
| MC-D06 | B | network clinic15+capital20, funded waiting-wound transport | R4 | PE-15 |
| MC-D07 | B | 100k conditional, 300k/500k stretch, track real losses and active hours | R4 | PE-11, PE-17 |
| MC-D08 | B | local stock/cap/overflow, true convoy/trade receipts, separate reserved army and civilian ledgers | R4 | PE-03, PE-10, PE-12 |
| MC-D09 | B | budget role-specialized commanders, actual weighted capacity and recovery before each sortie | R4 | PE-09, PE-12, PE-15 |
| MC-D10 | B | preserve model assumptions and require future actual earned evidence, no runtime work now | R4 | PE-17, PE-18 |
| EG-D01 | B | 5 legal chains + distinct win milestones | R5 | PE-13 |
| EG-D02 | B | legacy stat/namespace boundary, actual observed modifiers | R5 | PE-13, PE-14 |
| EG-D03 | B | six exact recruit candidates and lawful role-specific P20–P500 screening | R5 | PE-09 |
| EG-D04 | B | level/MP/HOLD/sequence aware, 8906 excluded | R5 | PE-09, PE-13 |
| EG-D05 | B | legal 24-copy portfolio, conditional other sources | R5 | PE-03, PE-07 |
| EG-D06 | B | two role skills, priority upgrade and actual resource cap | R5 | PE-07, PE-08 |
| EG-D07 | B | exact 19 waves and settlement, real regroup | R5 | PE-14 |
| EG-D08 | B | native casualty ratio and per-ID liquidity/sensitivity, network treatment | R5 | PE-15 |
| EG-D09 | B | conditional earned route, 25/5 stretch, no date gates | R5 | PE-02, PE-17 |
| EG-D10 | B | future targeted earned evidence with real snapshot and receipts; no runtime now | R5 | PE-17, PE-18 |

## 6. Final implementation and acceptance matrix
All rows: **DESIGN APPROVED / future implementation pending separate owner authorization**. “PASS” requires actual evidence, not this document. Rows grouped by dependency; existing correct functionality is verified rather than rewritten. No implementation can introduce Save schema changes or alter LOCK without separate approval.
| Req | Priority / dependency | Requirement and implementation scope | Minimum acceptance evidence / rejection criterion |
|---|---|---|---|
| PE-01 | P0 / baseline | Derive P1–P3 and optional composite from current receipts only; 48 story IDs, mandatory/optional, high-water bridge | 48 unique/33 mandatory/15 optional exact, chapter=max legacy/D07; fresh + legitimate prior Save; no new state, payout or false complete |
| PE-02 | P0 / PE-01 | Milestone guidance D1–365 and actual blocked prerequisite navigation | actual quote reasons; no date gate; regular/limited/intensive label; actual elapsed separate from model; no forced 365 deadline |
| PE-03 | P0 / PE-01 | Canonical shared thẻ, Xu, materials, earned offers, per-period caps | reconciliation of beginning+receipts−debits=ending; UTC/ISO boundary, 4 daily/weekly flex, legacy bridge once, live typed quote; no 6281/XP SKU credit without evidence |
| PE-04 | P1 / PE-01 | Tower independent, actual entry/start/clear/attempts | capital5/highest20; starts≤10 per UTC day; defeat/retreat consumes no floor; one victory→one floor, no replay payouts; 9999 ceiling |
| PE-05 | P0 / PE-01 | World legality and city/land control from actual occupation | exact target/source ID, chapter, scout, reach, cap, connected supply, ownerVersion, garrison, elapsed settlement; raid no title, loss stops service, recapture no free grant; 4 named city cap and 83 land at stated levels |
| PE-06 | P1 / PE-03 | Hero progression R2, separate current/highest, focal pathway | EXP exact 100+34L²; actual 4724/gold, room phase/slots/18h, reset/current/highest and idle gate; book IDs only earned; no duplicate receipt |
| PE-07 | P1 / PE-03, PE-06 | Artifact/copy/skill role build maturity | per-copy ID, eligible occupation/level/slot, quota/MP, valid cast dedup and exact tier cost/gate; role skill points, effective cap; no held effect or semantic change to mastery |
| PE-08 | P1 / PE-03, PE-06 | Gear and rare troop source, cost and ownership | 12 target chests + candidate G01 source filters; exact slot/copy, forge/stars/pity/cost, durability; 4713 shared between gear and troops, correct prior-win gates; no future drops used for own prerequisite |
| PE-09 | P0 / PE-05–08, PE-11 | Lawful composition / command quote / encounter tactic | 6 distinct heroes and homogeneous squads, real current level/strategy/cap, actual troops by origin, speed/skill/MP/cast order; reject overweight/duplicate/unowned/held; probes P20–P500 not unlocks |
| PE-10 | P0 / PE-03, PE-05 | Capital/satellite development, local stock/queues/production | actual prequote costs, plot/level/rank/pop/4906; 8h gap production/pop, salary separately, multiplier once, overflow, real trade, local/ownership boundaries; no gross as cash |
| PE-11 | P0 / PE-10 | Population and training, local troop states | local growth and housing capacity vs workers, upfront pop debit and ≤500 per job, queue/cancel receipt, ×10 once; trained/ready/garrison/assigned/transport/wound ledger reconciled, no free troops |
| PE-12 | P0 / PE-05, PE-10, PE-11 | Resource, troop, wounded logistics, lawful routes | real origin/destination/version, actual cargo/escort/cost/times, 2/3/4 slots tech07, no duplicate import/export; HELD/return/loss, waiting wounds deadline preserved, no civilian migration |
| PE-13 | P0 / PE-09, PE-12 | Boss25 exact IDs and five chains; source boundary | 25 unique, actual ordered stack/loadout, chapter/predecessor, NPC identity join recorded, legacy namespace not inferred; lvl/MP/HOLD/cast evidence; first vs repeat/G01 high-tier exact band, no double settlement |
| PE-14 | P0 / PE-09, PE-12, PE-13 | Buzhou19 ordered waves and real floor progress | 19 exact floor/wave pairs, source order, gates/resume, one-index win, no advance on loss/retreat, final-only floor receipt, later rare gates; no partial attrition bank |
| PE-15 | P0 / PE-09, PE-11, PE-12 | Casualty/recovery, clinic funding and sustained next sortie | by-ID initial=remaining+wounded+dead before lawful recovery; outcome-specific native split, no expiry reset, bed weight and quote, admitted/overflow/funded recovery/expiry/ready; source/current result logged and no invented healing |
| PE-16 | P1 / PE-01–15 | Navigation and blocker UX, read-only derived state | existing direct route to actual required panel, reason for unlock/quote failure, current/held/earned separate; no new persisted achievement, rewards or power gate |
| PE-17 | P0 release gate / PE-01–16 | Earned account pacing and campaign ledger | actual D1/7/30/60/90/120/180/270/365 receipts and elapsed, limited/regular/intensive budget label; all 44 exact IDs tracked and unresolved targets explicit, not prepared fixture. No fabricated victory, 365d PASS, win probability, or skipped economic gates |
| PE-18 | P0 regression gate / all | Protect baseline and HOLDs, exact scope | git diff approved files only, runtime Save v4 replay existing and prior receipts, no duplicate reward/rollback regression; exact R10 LOCK, 8906, 18 sets, 5056 Guard unchanged. Future targeted verification only; no new test required for this docs-only commit |

### Implementation order (proposal, not execution approval)
I0 preserve source IDs/receipt contracts, baseline, HOLDs (PE-18). I1 derived progression and quote-backed navigation (PE-01/02/03/04/05/16); I2 economy/population/hero/resources (PE-06/07/08/10/11); I3 actual route, dispatch and recovery contract (PE-09/12/15); I4 exact Boss and Buzhou evidence (PE-13/14); I5 earned timeline and regression closure (PE-17/18). Reuse existing runtime, avoid rewrite of verified behavior. Each issue cites decision IDs, existing consumer and relevant exact source table, records current behavior and delta before implementation. Gate any unresolved source identity, LOCK conflict, change to rate/Save/reward or outcome before implementation.

### Evidence record for each of 44 encounters (future authorized checks)
account/run and elapsed, exact targetId/floor/wave, predecessor/chapter, source ordered squads+namespace, origin/route/rations, six hero IDs+instance copies, current/highest Lv and actual weighted quotes, effective stats/skill/gear/artifact/MP, action mode/seed, initiative/cast/absorb/normal/recovery events, winner/rounds/timeout, troop per-ID initial/remaining/wounded/dead, clinic bed/expiry/funding/transport, actual return/replacements, G01 receipt and next gate, blocker. Prepared seed17/27/177 comparisons diagnostic only; not earned pass or rerolling. Track first receipt and repeat loot independently.

## Phụ lục A — checkpoint và nguồn nhiệm vụ
Nguồn: [PROG-R2](PROG_R2_TOTAL_PROGRESSION_DESIGN.md). Trích nguyên phần theo ID/điều kiện nguồn; từ candidate/proposed trong văn bản gốc là lịch sử, áp dụng trạng thái approved-design và giới hạn tại §0–4, không phải LOCK hoặc kết quả đo.

### 2. 365-day milestone contract (B candidate; not measured gameplay)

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

### 5. Unlock matrix — existing gates vs proposed navigation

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

### 6. All 48 story tasks and exact requirements (source projection)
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

## Phụ lục B1 — ngân sách tiến trình, gear, quân
Nguồn: [PROG-R3](PROG_R3_RESOURCE_CLOSURE.md). Bảng định lượng trích nguyên văn từ các phần ghi tên bên dưới; phương pháp/assumptions tại tài liệu nguồn.

### 2. Minimal practical capital portfolio — baseline quote arithmetic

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

| Cumulative target | Completed rows | Food | Timber | Stone | Iron | Gold | Base build hours | Base research hours | 4906 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| D30 |145|222588|249753|187733|140508|153918|28|17|0|
| D90 |292|2023586|1935186|1374466|874219|1385522|154|80|0|
| D180 |464|12444033|13198215|8404592|4889558|7335068|702|238|5|
| D365 |559|24989361|25483335|17654968|10632122|16917734|1382|699|10|

| Snapshot | Food cap | Each other resource cap | Civilian cap (one housing) |
|---|---:|---:|---:|
| D30 |97229|37944|20688|
| D90 |507169|239128|49382|
| D180 |2014518|1388692|69041|
| D365 |2467964|1702791|90596|

### 3. Production, offline credit and population

| D | Food | Timber | Stone | Iron | Gold excluding tax |
|---|---:|---:|---:|---:|---:|
|30|146964|123168|115272|136296|66000|
|90|455184|382655|358512|381480|211680|
|180|841104|707664|663360|686328|420600|
|365|1301328|1095168|1026528|1049496|685080|

| D | Credited h | Gross food | Timber | Stone | Iron | Gold excl tax |
|---|---:|---:|---:|---:|---:|---:|
|30|176|1077736|903232|845328|999504|484000|
|90|520|7602040|6387953|5984000|6467384|3518080|
|180|1040|25825960|21720673|20356800|21337824|12631080|
|365|2088|82650616|69543009|65181856|67165816|42546240|

### 4. Hero growth, actual materials and XP closure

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

| Profile | Ascension days 1–5 | D365 current/highest | Status |
|---|---|---|---|
|6h/active day, no books|134,263,–,–,–|139/139|2 ascensions|
|12h, no books|66,131,208,297,–|217/217|4 ascensions|
|18h, no books|44,87,138,198,267|300/300|conditional D361 Lv300, leaves little time for combat|
|12h + ordinary field books|59,121,197,283,–|232/232|4 ascensions|
|12h + field+Buzhou book schedule|59,114,180,253,316|288/288|5 ascensions; 267m booked book XP, conditional clears|

### 5. Gear sources, exact 36-piece cost benchmark and shared rare budget

| Target 36 pieces | Gold min | Gold expected | Gold pity max | 4713 min/expected/max | 4712 | 95601/95602/95603 |
|---|---:|---:|---:|---|---:|---|
|+5 /3★|2577020|2577020|2577020|36/36/36|144|108/0/0|
|+10 /6★|6902160|7476445|11687860|396/483/1116|144|108/216/0|
|+15 /9★|12975560|15701930|31013020|936/1374/3816|144|108/216/324|
|+20 /10★|18312730|27210928|65981540|1656/3143/9576|144|108/216/468|

### 6. Troop, sustain and replacement budget

| Headcount | Food | Timber | Iron | Gold | Pop | Base training h after ×10 only | Food/day city healthy, neutral |
|---|---:|---:|---:|---:|---:|---:|---:|
|10k|430000|370000|270000|148000|18000|6.528|4000|
|100k|4300000|3700000|2700000|1480000|180000|65.278|40000|
|300k|12900000|11100000|8100000|4440000|540000|195.833|120000|
|500k|21500000|18500000|13500000|7400000|900000|326.389|200000|

| Per encounter | Total casualties | New training incl100k | Civilian demand | Orders | Food | Wood | Iron | Gold |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
|10k|440k|210k|378k|420|13287000|11433000|8343000|4573200|
|50k|2200k|650k|1170k|1300|49235000|42365000|30915000|16946000|
|150k|6600k|1750k|3150k|3500|139105000|119695000|87345000|47878000|

### 7. Exact boss and Buzhou progress resource gates

| Field | Boss rows (ID: enemy headcount, chapter) | Total source headcount |
|---|---|---:|
|1|1:300k/C4;2:480k/C5;3:600k/C5;4:600k/C5;5:630k/C5|2610000|
|2|6:550k/C5;7:450k/C5;8:600k/C6;9:800k/C6;10:830k/C6|3230000|
|3|11:450k/C6;12:550k/C6;13:600k/C6;14:800k/C7;15:830k/C7|3230000|
|4|16:450k/C7;17:550k/C7;18:600k/C7;19:800k/C7;20:830k/C8|3230000|
|5|21:450k/C8;22:550k/C8;23:600k/C8;24:800k/C8;25:830k/C8|3230000|

| Buzhou floor | Wave headcounts | Total |
|---|---|---:|
|1|32620|32620|
|2|61800|61800|
|3|83100|83100|
|4|675k,500k,500k,500k,500k,450k,325k|3450000|
|5|1400k,1240k,1450k,1200k,1160k,1340k,1290k,1170k,450k|10700000|

## Phụ lục B2 — đa thành, logistics, hồi phục
Nguồn: [PROG-R4](PROG_R4_MULTI_CITY_ECONOMY_DESIGN.md). Bảng định lượng trích nguyên văn từ các phần ghi tên bên dưới; phương pháp/assumptions tại tài liệu nguồn.

### 2. Five-city architecture (portfolio B candidate)

| Role | Farm15 | Grove15 | Mine15 | Ironfield15 | Barracks15 | Market | Inner/18 | Outer/22 |
|---|---:|---:|---:|---:|---:|---|---:|---:|
| A |3|1|1|1|1|5|16|6|
| B |1|2|2|2|1|5|16|7|
| C |2|1|1|2|2|5|17|6|
| D |1|1|1|1|1|10, stable1/caravan5|18|4|

| Satellite | Level jobs | Base job h (rounded) | Food | Timber | Stone | Iron | Gold |
|---|---:|---:|---:|---:|---:|---:|---:|
|A|298|262|2082628|2189387|1380203|812720|806812|
|B|313|276|2147306|2241593|1435636|848512|806812|
|C|313|287|2182600|2323845|1522339|892373|806812|
|D|279|~245|2075494|2149357|1375399|789041|806812|
|Total|1203|~1070|8488028|8904182|5713577|3342646|3227248|

| Scope | Food | Timber | Stone | Iron | Gold |
|---|---:|---:|---:|---:|---:|
|Capital expanded|25692179|26513637|18454605|11323209|17750946|
|Four satellite portfolios|8488028|8904182|5713577|3342646|3227248|
|Total|34180207|35417819|24168182|14665855|20978194|

### 3. Mature city production and treasury

| City | Food | Timber | Stone | Iron | Gold |
|---|---:|---:|---:|---:|---:|
|A|857114|218932|205222|212318|127964|
|B|247257|437465|451105|458923|127964|
|C|519746|218932|205222|417220|127964|
|D|260233|218932|205222|212318|173028|

### 4. Civilian growth and 100k–500k reinforcement

| Credited hours per active day | Civilians/day | Standard mixed army/day (1.8 pop/head) | Active days to replace100k permanently lost |
|---:|---:|---:|---:|
|8|~4537|2520|40|
|16|~9074|5041|20|
|24|~13611|7561|14|

| Day | 8h | 16h | 24h |
|---:|---:|---:|---:|
|180|0|12000|36500|
|270|0|89500|229500|
|365|41500|310500|610000|

| Day | 1 check-in (8h) trained | 2 (16h) | 3 (24h) |
|---:|---:|---:|---:|
|30|0|0|0|
|90|0|0|4533|
|180|0|21862|61303|
|270|0|80545|220084|
|365|30509|240971|565064|

| City | 8h level / pop / trained | 16h level / pop / trained | 24h level / pop / trained |
|---|---|---|---|
|K|29 /71891 /30509|30 /84586 /141642|30 /101985 /246829|
|A|10 /30018 /0|15 /67356 /72687|15 /72604 /170687|
|B|6 /14277 /0|15 /66288 /26642|15 /68526 /103642|
|C|5 /6621 /0|15 /46390 /0|15 /65901 /43906|
|D|3 /2446 /0|7 /12938 /0|15 /44530 /0|

| End ready target (ignoring garrison/escort) | Gross train | Civilian | Min full500 orders | Food incl .3 treatment | Wood | Iron | Gold |
|---|---:|---:|---:|---:|---:|---:|---:|
|100k|210k|378k|420|13287000|11433000|8343000|4573200|
|300k|410k|738k|820|21887000|18833000|13743000|7533200|
|500k|610k|1098000|1220|30487000|26233000|19143000|10493200|

### 5. Logistics and territorial support

| Levels | Food | Timber | Stone | Iron | Gold | Total base hours |
|---:|---:|---:|---:|---:|---:|---:|
|10|85008|121099|98001|81130|96052|30|
|20|625338|890983|718761|597466|812112|226|
|30|2738530|3897438|3329936|2562099|2917172|859|

| tech07/16 | Slots | Capacity/order | Example weighted edges150, one-way seconds | Roundtrip food (ceil) |
|---|---:|---:|---:|---:|
|10|2|144000|375|4|
|20|3|168000|322|3|
|30|4|192000|282|3|

### 6. Recovery network — bed, money and time



## Phụ lục C — 44 encounter, build và ngân sách chi tiết
Nguồn: [PROG-R5](PROG_R5_TOTAL_ENDGAME_CAMPAIGN_DESIGN.md). Trích nguyên phần theo ID/điều kiện nguồn; từ candidate/proposed trong văn bản gốc là lịch sử, áp dụng trạng thái approved-design và giới hạn tại §0–4, không phải LOCK hoặc kết quả đo.

### 1. Critical evidence
- 25 Bosses are 5 independent predecessor chains (advanced:1→5,6→10,11→15,16→20,21→25), not one global ID gate. Nominal level formula 32+8*field+2*index; chapter ceil(level/10) capped8. Source roster one stack/Boss, exact gear IDs/forge and four spells. All use 8909,8906,5043,5101. 8909 (lvl1,MP200) first eligible later opposing artifact absorbed, consumes enemy MP, reduces enemy active living troops12%; recovery absorption capped missing both squads. 8906 held, never legal; 5043 (lvl70,MP150) direct loss16%, eligible only advanced:19,20,21,22,23,24,25 by nominal level; check exact current nominal values (19=70,20=72,21=72,22=74,23=76,24=78,25=80). 5101 (lvl90,MP400) 14% initial deployed restore +20% attack, unavailable to ALL 25 Bosses by nominal level, even exact named source base100 or fifth-field +8 stat growth. All four Mọi nghề, so no occupation block here; MP/status/cast order still matters. No assertion each listed cast fires. 
- Four exact name profiles Điền/Thái/Biện/Lý have source base100, so no negative source growth when nominal lower. Fifth field exact-name rows21,22,23,25 receive +8 stat-growth input only (nominal unchanged). Legacy Tiễn Đại Tiên does not exactly match Mobile Tiền Đại Tiên; advanced:4/9/14/19/24 fallback profile depends on n (recorded below), unresolved identity remains. Exact equipment adapter matches Mobile item source ID and vat-pham provenance, local forge scale +5% per rank, not original legacy stat formula. Gear columns below are raw listed loadout not proof every gear ID joins.
- Legacy NPC IDs prefixed legacy-npc-, PVE_TROOPS retains legacy fields (not mobileSourceId). exactCounter uses attacker and defender mobileSourceId; NPC rows in this projection don't provide that field, no automatic D02 625 matrix or specialty applied to NPC by numeric coincidence. Fallback counterPair requires actual compatible class/role fields; legacy rows lack them. Therefore use raw legacy stats and actual logged modifiers, not +126% or +216% against NPC by assumed identity. E.g. player Mobile1052 attack70 vs legacy1052 attack150, 1043 player attack45 vs legacy1043 attack36, 1041 player18 vs legacy16. This is material to campaign. Do not add joins or change damage under research scope. Roster raw HP/attack sums below exclude command, artifacts, skills, defense, morale, tactics; not combatPower or damage prediction.
- Buzhou floors1–3 LOCAL_R2 rosters, floors4–5 SOURCE partition, 7+9 late waves, total19. Each source wave roster preserves individual stack order and sourceRow when present. Runtime assigns synthetic commander keys d06-buzhou:floor:wave:index, fallback profile; original legacy names NOT automatically used. Main commander derives n=floor and node initial formation name, reserve fallback floor*10+i+1, no bossLoadout => no inherited Boss spell list or gear. Actual profile/command/fatigue still significant; don't invent named boss effects for these waves. Floors1/2/3 level80/90/100 commander70/85/100, floor4/5 fallback115/150; chapter8 for all. First gate4 25k ready; gate5 100k ready; valid mid-siege resume except first-entry ready check. Victory advances exactly one index, failed/retreated battle does not; only final wave awards final floor and G01 bonus; no partial enemy attrition bank or intermediate first-clear reward. Actual losses persist, no free restoration. Source 3D world faction/strongpoint, no new wall on Boss/Buzhou.
- Core uses max50 rounds, sequential speed of active stacks, tie seeded random, .24 HP damage, defender timeout, stop cast after elimination. Speed comparison from raw troop speed×eligible living commander specialty; all player squads are homogeneous; per-hero specialty only correct family+alive. A slower shield can be wiped before action; initiative of reserve not whole army. A 130-speed cavalry can move before90-speed archers, but population weight5 reduces usable count. Against130-speed cavalry, ordinary spear100 is slower; fast cavalry with real specialty may act first (130×1.05=136.5), not unconditional if exhausted/modified. Exact normal-strike damage, command growth and stance unchanged. Guard stance .84 attack/1.22 defense, assault1.18/.86; auto chooses guard below .65 own/enemy or counter<-.12, assault above1.4 or counter>.12, else balanced. Deplete mode used for sourceOwned; explicit manual is preferable to validate choices, no approved-design AI behavior assumed live.
- Native casualty split for attacking side from runtime-v7: victory .8 wounded (non-retreat non-eliminated), ordinary defeat .5, elimination subtract .2, retreat subtract .1; defender +.1, clamp .95; per-ID floor, breach subgroup −.1 (no wall here). Victorious attacker typical20% permanent dead, plus actual later wound expiry/other losses; replaces R4 sensitivity75/25 only for this normal outcome calculation, not an edit to R4 or LOCK. Commander recover current HP/MP per minute5% max ceiling, actual time and idle legality; no refill at sortie start. In-battle restore caps own initial deployment and missing own casualties; separate from post-battle wounded. 
- Historical E05 CI106 prepared fixture six wins: Boss20 losses418311/422383/451383, Boss25 445864/453349/477016 at seeds17/27/177. Six pre81 gear sets +20/full stars, legal dispatch, no earned progression. Cannot extrapolate win probability or exact force from these rows alone. Do not treat PROG-R4 565064 gross training as net ready or repeated restoration.

### 2. Source troop threat matrix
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

### 3. Six obtainable commander build candidate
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

### 4. Exact weighted dispatch screening, not new unlocks
Portfolio P20/P50/P100/P300/P500 refers to 20k/50k/100k/300k/500k headcount test sizes. Allocation order §3 (spear25%,spear25%,cav10%,shield20%,bow10%,bow10%), weight1/1/5/2/2/2 gives total1.8N. Each hero quote must individually satisfy the required weighted points. Formula cap=min(300000,floor((1000+300L+30S)*(1+.02T)*(1+.10A+.05R)*(1+lead)*(1+capacityBonus))); solve S>=ceil((required/factor−1000−300L)/30) clipped>=0. The following inverse thresholds assume same current level/tech13/asc for all, R=0, no capacity buffs, lead when asc .05 Giáp/Chân and .10 Đạo, otherwise0. No assertion those stats have been earned. 
| Profile | Total heads | Test current Lv/tech13/asc | Weighted slots 1/2/3/4/5/6 | Minimum commandStrategy 1/2/3/4/5/6 |
|---|---:|---|---|---|
| P20 | 20,000 | 50/10/0 | 5,000 / 5,000 / 10,000 / 8,000 / 4,000 / 4,000 | 0 / 0 / 0 / 0 / 0 / 0 |
| P50 | 50,000 | 65/10/0 | 12,500 / 12,500 / 25,000 / 20,000 / 10,000 / 10,000 | 0 / 0 / 12 / 0 / 0 / 0 |
| P100 | 100,000 | 80/10/0 | 25,000 / 25,000 / 50,000 / 40,000 / 20,000 / 20,000 | 0 / 0 / 556 / 278 / 0 / 0 |
| P300 | 300,000 | 150/20/2 | 75,000 / 75,000 / 150,000 / 120,000 / 60,000 / 60,000 | 0 / 0 / 1,302 / 735 / 0 / 0 |
| P500 | 500,000 | 200/30/3 | 125,000 / 125,000 / 250,000 / 200,000 / 100,000 / 100,000 | 0 / 0 / 1,783 / 1,020 / 0 / 0 |
P500 max250k weighted cavalry,200k shield,125k each spear,100k each bow; all under theoretical per-hero300k cap, but actual strategy/level may block; no cap bypass. If hero fails, reduce its squad, change lawful role or grow hero/gear, not borrow cap from another squad. Actual six commander levels likely heterogeneous, use individual quote. P20–P500 are planned test sizes, not recommended guaranteed winning forces, not minimum entry requirements, not required date locks. Buzhou first gate ready count and actual dispatch weighted cap separate; account total ≠ origin reserve/assigned ≠ deployable.

### 5. Exact 25 Boss campaign matrix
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

### 6. Exact 19 Buzhou waves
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

### 7. Per-encounter campaign budget — outcome conditional, NOT measured
Reference allocation §4. Stress losses fixed 30% of deployed player headcount, normal attacker win, 80% wounded/20% dead, assume all wounded actually admitted/recovered (verify not guaranteed). Mixed standard cost43/37/27/14.8 food/wood/iron/gold per head; training population1.8/head, treatment .3 of unit cost. Weighted wounds=1.8W, replacement civilians=1.8D. Actual per-ID floor and rounding/casualty skew not represented, budget approximate totals and actual receipt prevails. Costs below replacement+healing only, not initial force, salary, march, upkeep, gear, loss after expiry or failed/repeat fights. All rows in unit amounts.
| Encounter | Planned heads | Losses | Wounded | Dead | Weighted beds | Civilians | Food/wood/iron/gold |
|---|---:|---:|---:|---:|---:|---:|---|
| advanced:1 | 100,000 | 30,000 | 24,000 | 6,000 | 43,200 | 10,800 | 567,600/488,400/356,400/195,360 |
| advanced:2 | 300,000 | 90,000 | 72,000 | 18,000 | 129,600 | 32,400 | 1,702,800/1,465,200/1,069,200/586,080 |
| advanced:3 | 300,000 | 90,000 | 72,000 | 18,000 | 129,600 | 32,400 | 1,702,800/1,465,200/1,069,200/586,080 |
| advanced:4 | 300,000 | 90,000 | 72,000 | 18,000 | 129,600 | 32,400 | 1,702,800/1,465,200/1,069,200/586,080 |
| advanced:5 | 300,000 | 90,000 | 72,000 | 18,000 | 129,600 | 32,400 | 1,702,800/1,465,200/1,069,200/586,080 |
| advanced:6 | 300,000 | 90,000 | 72,000 | 18,000 | 129,600 | 32,400 | 1,702,800/1,465,200/1,069,200/586,080 |
| advanced:7 | 300,000 | 90,000 | 72,000 | 18,000 | 129,600 | 32,400 | 1,702,800/1,465,200/1,069,200/586,080 |
| advanced:8 | 300,000 | 90,000 | 72,000 | 18,000 | 129,600 | 32,400 | 1,702,800/1,465,200/1,069,200/586,080 |
| advanced:9 | 500,000 | 150,000 | 120,000 | 30,000 | 216,000 | 54,000 | 2,838,000/2,442,000/1,782,000/976,800 |
| advanced:10 | 500,000 | 150,000 | 120,000 | 30,000 | 216,000 | 54,000 | 2,838,000/2,442,000/1,782,000/976,800 |
| advanced:11 | 300,000 | 90,000 | 72,000 | 18,000 | 129,600 | 32,400 | 1,702,800/1,465,200/1,069,200/586,080 |
| advanced:12 | 300,000 | 90,000 | 72,000 | 18,000 | 129,600 | 32,400 | 1,702,800/1,465,200/1,069,200/586,080 |
| advanced:13 | 300,000 | 90,000 | 72,000 | 18,000 | 129,600 | 32,400 | 1,702,800/1,465,200/1,069,200/586,080 |
| advanced:14 | 500,000 | 150,000 | 120,000 | 30,000 | 216,000 | 54,000 | 2,838,000/2,442,000/1,782,000/976,800 |
| advanced:15 | 500,000 | 150,000 | 120,000 | 30,000 | 216,000 | 54,000 | 2,838,000/2,442,000/1,782,000/976,800 |
| advanced:16 | 300,000 | 90,000 | 72,000 | 18,000 | 129,600 | 32,400 | 1,702,800/1,465,200/1,069,200/586,080 |
| advanced:17 | 300,000 | 90,000 | 72,000 | 18,000 | 129,600 | 32,400 | 1,702,800/1,465,200/1,069,200/586,080 |
| advanced:18 | 300,000 | 90,000 | 72,000 | 18,000 | 129,600 | 32,400 | 1,702,800/1,465,200/1,069,200/586,080 |
| advanced:19 | 500,000 | 150,000 | 120,000 | 30,000 | 216,000 | 54,000 | 2,838,000/2,442,000/1,782,000/976,800 |
| advanced:20 | 500,000 | 150,000 | 120,000 | 30,000 | 216,000 | 54,000 | 2,838,000/2,442,000/1,782,000/976,800 |
| advanced:21 | 500,000 | 150,000 | 120,000 | 30,000 | 216,000 | 54,000 | 2,838,000/2,442,000/1,782,000/976,800 |
| advanced:22 | 500,000 | 150,000 | 120,000 | 30,000 | 216,000 | 54,000 | 2,838,000/2,442,000/1,782,000/976,800 |
| advanced:23 | 500,000 | 150,000 | 120,000 | 30,000 | 216,000 | 54,000 | 2,838,000/2,442,000/1,782,000/976,800 |
| advanced:24 | 500,000 | 150,000 | 120,000 | 30,000 | 216,000 | 54,000 | 2,838,000/2,442,000/1,782,000/976,800 |
| advanced:25 | 500,000 | 150,000 | 120,000 | 30,000 | 216,000 | 54,000 | 2,838,000/2,442,000/1,782,000/976,800 |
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
### Annual replacement ceiling versus R4
The full proposed test profile list sums 16,270,000 deployed player heads across 44 fights (repeated use of the same living troops, not 16.27m unique training). With all wins, uniform loss fraction f and 20% permanent death, gross new training to retain 500k =500000+3254000*f. R4 intensive model 565064 gives a budget of only65064 permanent losses before garrison/escort/failed battles: maximum weighted average f≈2.00% if trying to finish with500k ready, even assuming all wounds recover and all model troops legal and present. At 10% loss, gross training825400 >565064 by260336; at30%,1476200 >565064 by911136. A 300k end-ready target at the same proposed 44 deployment profile would still need625400 gross at10% (300000+325400) >565064. This is a useful incompatibility test between the *proposed* test profile list and *conditional* R4 budget, not a new loss cap or assertion that smaller stronger squads cannot win. Therefore plan actual learned low-loss specialization and stagger campaigns over a longer horizon, not guarantee every gate by365.
### Recovery allocation and liquidity contract
Use 5-city PROG-R4 network, capital clinic20=200k weighted, 4 satellite clinic15=150k each, total800k; not instantly shared or automatically full. Example P500 loss30%=150k, wounds120k/dead30k, weighted216k, replacement54k civilian, treatment+replacement food2.838m wood2.442m iron1.782m gold.9768m. Cannot fit all 216k beds in single capital20; split only actual eligible waiting cohorts via convoy, no move of admitted cohorts without lawful cancel/refund/expiry. Actual treatment charges per admitted cohort and duration .3*baseSeconds*count/productivity (no ×10). Capital has ~2.468m food/1.703m each other stock cap; satellite baseline ~525564 food/374673 other at tech06=30. Need funding split and staged treatment before expiration; optional storage upgrades from R4 only when real need. Resource convoy at tech07/16=20, three slots, 1000 spear escort168k cargo/order, actual route and capacity. Troop/wound transfer distinct physical ledger, no civilian transfer. 
Historical Boss25 loss477016 example normal won, illustrative uniform mix: ~381612 wounds (per-ID exact may differ),95404 dead,686902 weighted beds,171727 civilians; full network fits on paper but actual arrival/admission/liquidity may fail. Costs at 80/20 approximate 9.025m food,7.766m wood,5.668m iron,3.106m gold including new replacements and treatment; calculate by actual type, no guarantee. Defeat can yield only50% wounded, eliminated30%, retreat40% without elimination, more deaths than budget. Keep at least 24h source troop food + real route costs + funded next recovery and actual replenishment buffer; suggested planning, not hard game gate. If predicted loss >available recovery, don't automatically attack; display missing cap, MP, gear, reserve, food, beds, transport. Actual pre-attack retreat and retry existing behavior, no fake receipt; user can choose legal risk.

## 7. Open gates và giới hạn
| ID | Điều chưa chứng minh | Disposition |
|---|---|---|
| OPEN-01 | R1 standalone không có bằng chứng phục hồi độc lập; 56/56 chỉ recap | giữ recap R2; không tạo báo cáo giả |
| OPEN-02 | No natural full earned 365d play; capture schedule, ranks, XP, economy and losses are conditional | PE-17 future only, không gắn cứng timeline |
| OPEN-03 | Artifact mastery per-battle current vs historical per-day | owner decision riêng nếu đổi; preserve actual consumer |
| OPEN-04 | Legacy Tiễn/Tiền five fallback identities, exact Boss gear join coverage; NPC namespace | no auto alias / stat or counter injection; use actual log |
| OPEN-05 | Full 44 native wins / probabilities, exact effective build/copy/gear acquisition, lawful convoy/clinic liquidity | record actual results; never claim arithmetic win |
| OPEN-06 | Old 6281 / XP shop rows not demonstrated, 4713 demand/access, G01 loot not deterministic | credit only actual typed quote and actual receipt |
| OPEN-07 | Military 8906, 18 set HOLD, 5056 Guard 3 nodes; other approved Guard/AI not live; rare upkeep discrepancy | preserve existing military package, no activation/normalization |
| OPEN-08 | R3/R4 static gross curves omit salary, capture combat and other costs; R4 75/25 sensitivity differs from R5 native 80/20 win | budget native actual outcome; preserve sensitivity separately; reconcile per-ID, do not certify 500k |
| OPEN-09 | Actual standalone HTML hash and complete earned route not independently reverified here | R10/CI146 baseline remains; no new CI or release claim |
**Disposition:** Design decision register and implementation requirements are closed for this scope; open gates above are explicit evidence/authorization boundaries, not unresolved A/B/C design choices. No runtime acceptance claimed. Source documents remain immutable and canonical for exact consumer references and detailed assumptions. No implementation started.

