# DACKY — FINAL MILITARY DESIGN PACKAGE (MIL-R1–R5 / DB-R5)

Ngày duyệt: 2026-12-12 ICT. Phạm vi: **DESIGN APPROVED — IMPLEMENTATION NOT AUTHORIZED BY THIS DOCUMENT**.
Repository: `vuanhtuan161094-byte/Dacky`; review branch: `review/dacky-premium-visual-rebuild`; exact source audited: `26a7701cbab4e754be0b363416d67d76c6f0eaf0`.
Runtime chính thức vẫn là R10 `bdd72935ed4e070e9b64f2af0060d89e9cbb79c0`, CI146 run 48917140823, artifact 16591184779. Đây là tài liệu thiết kế, không phải bản phát hành mới, không tạo CI hoặc artifact mới.

## 0. Authority / phạm vi
- Owner phê duyệt MIL-D01–D08=B tại MIL-R2; phê duyệt DB-D01–D10=B trong yêu cầu FINAL MILITARY DESIGN PACKAGE ngày 2026-12-12. Các nội dung dưới đây hợp nhất quyết định và evidence; không suy diễn các đề xuất lịch sử thành LOCK.
- Đọc [CURRENT_RELEASE](CURRENT_RELEASE.md), [DECISIONS](../DECISIONS.md), [TOTAL_GAME_DESIGN_LOCK](TOTAL_GAME_DESIGN_LOCK.md), [PRODUCT_REFINEMENT_MASTER](PRODUCT_REFINEMENT_MASTER.md). Latest explicit owner decision overrides conflicting historical text only in its approved scope.
- EQ-R1 và HERO DEEP DESIGN R1 được kế thừa ở phạm vi đã xác lập trong MIL-R1–R5 và các LOCK/consumer thực tế. Không tìm được bản độc lập mang đúng hai tên này tại HEAD hoặc trong ngữ cảnh truy hồi; không tuyên bố đã đọc đầy đủ hai báo cáo riêng. Căn cứ hiện có: E01/E02/E03 equipment, D04, R2 Hero Progression, restore-v1, strong-v2. Không nhập dữ liệu từ Ngọa Long hay Tông Môn Bá Đạo.
- ONE GAME, Web Desktop/offline HTML, Save v4, production ×5, training ×10, march ×20, opening construction capacity 3, R6 city assets, 151 artifact VFX, existing rights/provenance, no merge main, no force push, no Codex Cloud, no broad QA/render/paid work. Không sửa runtime/asset/Save/LOCK ngoài các quyết định thiết kế mới đã được duyệt. Mọi triển khai cần lệnh owner riêng.
- Giữ quyền sở hữu vật phẩm, bản sao, quân, tài nguyên, point/cấp kỹ năng, receipts, idempotent settlement và replay lịch sử. Không reset, không thưởng bù tùy tiện, không kích hoạt HOLD giả.
- Status labels: APPROVED-DESIGN = thiết kế owner đã duyệt, chưa chạy; VERIFIED-CORE = tái hiện trên hàm nguồn bằng fixture; STATIC = đọc consumer; SENSITIVITY = mô hình độc lập; HOLD = chưa được kích hoạt; RESEARCH-ONLY = không triển khai; OPEN = phải kiểm chứng trước khi đổi. Không đánh đồng các nhãn.

## 1. Baseline quân sự / MIL-R1–R2
D02: 25 loại quân, 4 họ, không có cấp độ từng lính, tương khắc theo ID giữ toàn bộ hệ số nguồn kể cả >100%. 625 cặp định hướng: 408 SOURCE_EXPLICIT, 217 UNLISTED_NEUTRAL_CANDIDATE trong baseline tài liệu; không tự coi 217 cặp là nguồn gốc đã xác thực. Chuyên tinh cố định theo thần tiên, 5 mốc XP 0/500/1500/3500/7500, bonus 5/7.5/10/12.5/15%; kiểm tra điều kiện sống/đúng họ tại consumer. Một thần tiên một loại quân; tối đa 6 tiểu đội, không spill sang dự bị. Quân hỗn hợp legacy/NPC bảo toàn ID, số lượng và replay; không dùng mixed squad mới để vượt LOCK.
Thống suất = floor((1000+300*level+30*finalStrategy)*(1+.02*tech13)*(1+.10*asc+.05*reb)*(1+commandLeadBonus)*(1+commandCapacityBonus)), cap 300000; áp dụng trọng số dân trước số lượng quân. 300k điểm tương đương 300k thương / 150k đao thuẫn hoặc cung / 60k kỵ với hệ số dân 1/2/5. Đúng source-v4.js và gates hiện hành; không tạo cap mới.

### 1.1. Đủ 25 chỉ số D08 (local owner baseline, không tuyên bố source parity)
| ID | Binh chủng | Họ | Máu | Công | Thủ | Tốc | Tải | Lương | Dân | Giây gốc / lượt |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1001 | Đao Thuẫn Binh | Đao thuẫn | 25 | 12 | 15 | 70 | 30 | 2 | 2 | 25 |
| 1000 | Trường Kích Binh | Trường kích | 15 | 10 | 5 | 100 | 120 | 1 | 1 | 10 |
| 1002 | Cung Tiễn Binh | Cung tiễn | 10 | 35 | 5 | 90 | 40 | 2 | 2 | 30 |
| 1003 | Kỵ Binh | Kỵ binh | 35 | 30 | 25 | 130 | 80 | 3 | 5 | 75 |
| 1011 | Yêu Tộc Đao Thuẫn Binh | Đao thuẫn | 27 | 14 | 20 | 70 | 30 | 3 | 2 | 35 |
| 1051 | Âm Dương Đao | Đao thuẫn | 75 | 32 | 100 | 70 | 30 | 3 | 2 | 88 |
| 1010 | Yêu Tộc Trường Kích Binh | Trường kích | 17 | 10 | 8 | 100 | 120 | 1 | 1 | 15 |
| 1050 | Âm Dương Thương | Trường kích | 40 | 30 | 8 | 100 | 120 | 1.5 | 1 | 30 |
| 1012 | Yêu Tộc Cung Tiễn Binh | Cung tiễn | 12 | 35 | 8 | 90 | 40 | 3 | 2 | 38 |
| 1052 | Âm Dương Cung | Cung tiễn | 30 | 70 | 10 | 90 | 40 | 3 | 2 | 80 |
| 1013 | Yêu Tộc Kỵ Binh | Kỵ binh | 37 | 33 | 32 | 130 | 80 | 5 | 5 | 94 |
| 1053 | Âm Dương Kỵ | Kỵ binh | 90 | 72 | 50 | 130 | 80 | 4.5 | 5 | 150 |
| 1063 | Cấm Vệ Quân | Kỵ binh | 63 | 45 | 66 | 130 | 80 | 4.5 | 5 | 150 |
| 1031 | Tiên Tộc Đao Thuẫn Binh | Đao thuẫn | 27 | 14 | 20 | 70 | 30 | 3 | 2 | 32 |
| 1030 | Tiên Tộc Trường Kích Binh | Trường kích | 17 | 12 | 8 | 100 | 120 | 1 | 1 | 15 |
| 1032 | Tiên Tộc Cung Tiễn Binh | Cung tiễn | 15 | 40 | 8 | 90 | 40 | 3 | 2 | 40 |
| 1033 | Tiên Tộc Kỵ Binh | Kỵ binh | 37 | 36 | 32 | 130 | 80 | 5 | 5 | 94 |
| 1021 | Man Tộc Đao Thuẫn Binh | Đao thuẫn | 27 | 14 | 15 | 70 | 30 | 3 | 2 | 32 |
| 1020 | Man Tộc Trường Kích Binh | Trường kích | 17 | 12 | 5 | 100 | 120 | 1 | 1 | 15 |
| 1022 | Man Tộc Cung Tiễn Binh | Cung tiễn | 12 | 38 | 5 | 90 | 40 | 3 | 2 | 38 |
| 1023 | Man Tộc Kỵ Binh | Kỵ binh | 37 | 33 | 25 | 130 | 80 | 5 | 5 | 94 |
| 1041 | Thiên Đình Đao | Đao thuẫn | 75 | 18 | 100 | 70 | 30 | 3 | 2 | 50 |
| 1040 | Thiên Đình Thương | Trường kích | 40 | 15 | 8 | 100 | 120 | 1.5 | 1 | 30 |
| 1042 | Thiên Đình Cung | Cung tiễn | 30 | 65 | 8 | 90 | 40 | 3 | 2 | 80 |
| 1043 | Thiên Đình Kỵ | Kỵ binh | 90 | 45 | 100 | 130 | 80 | 4.5 | 5 | 150 |

Bảng chỉ là projection từ src/d08-runtime-data.js tại exact HEAD; cost, batch, gates đầy đủ tiếp tục dùng canonical data/quoteTraining. Giữ 4 đặc tính: thuẫn giảm incoming ranged 10%; thương giảm đòn kỵ đầu 10%; cung +10% đòn đầu; kỵ +10% truy kích. Không nhân trùng tương khắc hoặc ngọc. Rare batch 20 quân: Thiên Đình 2 viên 4713, Âm Dương 4 viên, Cấm Vệ không 4713; giữ gate thành/công trình/công nghệ/Boss/Bất Chu Sơn/địa điểm. Cần kiểm tra từng quote thực chứ không suy diễn từ cấp tài khoản. 100 quân mỗi loại trong 8 loại tiêu 120 viên; 1000 mỗi loại tiêu 1200 viên. MIL-R2 30,000 mẫu độc lập không phải native runtime; timeout từng bị quy về một bên trong tổng thắng, không dùng tỷ lệ thắng MIL-R2 làm gate.

### 1.2. MIL-D01–D08=B (phạm vi phê duyệt)
| ID | Quyết định | Không cho phép |
|---|---|---|
| MIL-D01 | Giữ stats, định lượng nguồn lực/4713 | Không tăng nguồn hoặc đổi giá |
| MIL-D02 | Homogeneous mới, legacy mixed lossless | Không reset quân |
| MIL-D03 | Nghiên cứu tiên thủ ngang cấp | Không nerf PvE/strong-v2 |
| MIL-D04 | Hình phạt thiếu lương, hậu cần đúng consumer | Không tăng mức phạt |
| MIL-D05 | Kiểm chứng ngọc, Chiến Kỹ, pháp bảo | Không tự đổi hiệu ứng nguồn |
| MIL-D06 | AI chiến thuật sâu hơn | Không phá manual/ownership |
| MIL-D07 | Công/thủ thành phân phạm vi | Không thêm loại quân thứ 26 |
| MIL-D08 | 18 set HOLD cho tới có căn cứ | Không thay effect giả |

## 2. Ma trận phát hiện MIL-F01–F09 / hợp đồng MIL-C01–C09
| Finding | Contract | Evidence | Thiết kế / giới hạn |
|---|---|---|---|
| F01 4713 cạnh tranh luyện quân/trang bị | C04 | STATIC | Nghiên cứu mở gate nhu cầu mua khi quote luyện quân đủ mọi gate khác và thiếu 4713. Không đổi quota, giá, nguồn, loot. Chưa chốt mở gate trong runtime. |
| F02 mixed stack thứ tự ảnh hưởng DMG | C01 | VERIFIED-CORE | Tính trait theo đóng góp công của từng họ; thứ tự chịu đòn deterministic; canonical thứ tự hoặc phân bổ xác định cần đặc tả trước implementation. Bảo toàn replay cũ. |
| F03 tiên thủ | C08 | VERIFIED-CORE + SENSITIVITY | Giữ 0.24, sequential. 70% research-only; DB-D10. |
| F04 negative defense bị clamp | C02 | VERIFIED-CORE | Debuff thiếu lương đi đúng một lần, không bị clamp dương triệt tiêu; không đổi mức phạt, chỉ sửa phạm vi khi được phép. |
| F05 hậu cần | C03 | STATIC / OPEN | Đồng nhất canonical D08 nếu xác minh projection capital khác; đối chiếu wounded miễn lương theo LOCK với consumer thực trước sửa. Không quyết định phí wounded mới. Recompute route theo đúng bonus, giữ snapshot đang chạy. |
| F06 artifact/gem/skill interaction | C05 | VERIFIED isolated + STATIC | DB-D01–D07 dưới đây. |
| F07 AI shallow | C07 | VERIFIED isolated | DB-D08/D09; score chi tiết phải fixture, không nhìn RNG. |
| F08 wallDefense scope | C06 | STATIC / OPEN | 4555 mô tả dịch có thể giảm độ bền tường mục tiêu 5% trong 4h, adapter +5% own wallDefense, marchInput lại cộng thủ quân tấn công. Xác minh nghĩa nguồn trước đổi, không tự đảo chiều; giữ hp-v1. |
| F09 18 HOLD | C09 | STATIC | Danh mục exact ở phụ lục; không kích hoạt. |

### 2.1. Quantitative logistics
4713: SKU 20 viên/24 Xu, tối đa 3 giao dịch/ngày, 60 viên/day; trần Xu lặp lại 60/ngày nên tối đa bình quân 50 viên/day từ toàn bộ Xu lặp lại (không phải nguồn đảm bảo). Xu shop còn gate level, hasDemand, bag, 10 giao dịch/300 Xu global/day; hasXuDemand hiện thiên về trang bị/forge. Không giả định mọi ngày đủ Xu hoặc mọi chest route hoạt động. Historical 4713 budget/chest studies chỉ là sensitivity. Nếu dùng 50% Xu lặp lại trong 365 ngày, floor(365*60*.5/24)*20=9120 viên, tối đa 91200 Thiên Đình hoặc 45600 Âm Dương nếu dành riêng toàn bộ 4713 đó; chưa trừ gear/training losses. Giữ shared wallet.
Training duration theo quote hiện hành: max(4000, baseSeconds*1000/speed)/10; gate và chi phí batch không đổi. March ×20; field route cần đối chiếu initial dispatch vs return/reroute (base speed, specialty, mount, nghề, city effects, tech16), không sửa hành trình đang chạy.
Lương D08 1040/1050 =1.5 so với source 1; 1043/1053/1063 =4.5 so với source 5. Với 10k quân, sai lệch tiềm năng 1250 lương/day nếu capital vẫn dùng source value. Base consumption coefficient .25/24; moving 1.5, waiting 2. Wounded exemption theo owner LOCK cần phân biệt wounded treatment vs field logistics actual rate; không tự hợp thức hóa chênh lệch.
Shortage nominal penalty .3*min(1,hours/12), max speed reduction 40%; attack and defense group -30%. Không nhân thẳng DMG cuối, không áp dụng hai lần. Fixture native defense 0/-0.1/-0.3 đều 57025.70 DMG, +.2 ->51841.55, +.5 ->45620.56. Giữ modifier group semantics; riêng negative attrition cần consumer rõ. Casualty conservation: remaining+wounded+dead=initial theo ledger, không phục hồi vượt initial/ownership; xử lý idempotent.

### 2.2. Exact evidence and scope
MIL-R3: 675 mirror calls of actual resolveArmyBattle loaded from audited source; fixture dependencies and synthetic commanders, no artifact/duel/gear/Save integration. 25 troops ×3 seeds ×3 profiles ×3 scales. Base/mid/high with .24: first mover wins 69/72/75 of 75; first hit wipe 0/15/18; 50-round timeouts 6/3/0; mean 17.35/10.20/4.00. Mixed 5000 spear+5000 bow vs 20000 spear, identical seed, array order changes DMG 55541.90 vs 24147.96, casualties 3702 vs 1609. Not representative of all battle modes.
MIL-R4: 3600 independent sensitivity trials, 25 troops ×16 seeds ×3 profiles ×3 methods. High profile 400/method: sequential first wins378, second21, timeout1, doubleKO0; peerGuard70 first298, second101, timeout1, doubleKO0; simultaneous first147, second157, doubleKO96, timeout0. Mean 4.41/4.55/5.34 rounds. Wipe 96/0/96 (simultaneous still resolves both precommitted strikes). No gear/artifacts/reserves/revival/wounded, not native candidate acceptance. Keep existing policies and no global rebalance.
R10 official CI146 PASS only for tested scope; earned full account 30/90/180/365-day progression remains OPEN; no new HTML/hash verification by this document.

## 3. DB-D01–D10 = B — owner-approved design
| ID | Approved scope | Implementation status / boundary |
|---|---|---|
| DB-D01 | 36 Guard nodes in 12 branches: exact successful original component, current 2/4/6% | APPROVED-DESIGN, not live |
| DB-D02 | 5056 3 Guard nodes HOLD until actual target loyalty decrement proven | HOLD |
| DB-D03 | 5057 3 Guard nodes: next-round Hộ Trận | APPROVED-DESIGN, preserve lethal reflect |
| DB-D04 | 5060 3 Guard nodes: next-round Bất Động | APPROVED-DESIGN, preserve block/skip |
| DB-D05 | 61 gems scope and accurate UI; retain present indirect command stats | APPROVED-DESIGN, no rebalancing |
| DB-D06 | Retain existing proc/priority/caps, expose effective probability and saturation | APPROVED-DESIGN |
| DB-D07 | Preserve 6 skills and effects, show marginal gain/cap; advanced evidence boundary | APPROVED-DESIGN |
| DB-D08 | AI artifact evaluation by actual state/benefit | APPROVED-DESIGN, calibration gate |
| DB-D09 | Improve Adaptive only; preserve Ordered and Deplete, manual/ownership | APPROVED-DESIGN, calibration gate |
| DB-D10 | Preserve production sequential/.24; 70% experiment only | RESEARCH-ONLY, no runtime authorization |

## 4. Artifact design — 151 definitions, 906 evolution nodes
Compiler evidence: 151/151 MAPPED, 0 partial/unknown; 62/62 exclusive rules resolve in fixture; 151/151 mana-cost checks incl restore-v1 half ceil. 151 trees × 2 branches × 3 nodes=906; 855 compatible via commanderEvolution, 45 missing Guard mapping, 6 held for 8906. 855 compatible is not 855 full-battle proofs. 60 base artifact test situations (15×4) normal, no mana, cancellation, edge fixture; edge no-change coverage incomplete; 5054 with max MP before cast may regain MP after cost, not true zero-change. No all-combination proof. 8906 excluded in native choose/cast, keep HOLD; exact named passive suppression only when canonical identity proven. No reinterpretation as blanket suppression.
Mana overrides 8825=200, 8827=150, 8838=150; restore-v1 factor .5 with ceil only when eligible. Retain two casts/round, first-cast discounts, source component replacement, exclusive and evolution same op stronger magnitude not multiplicative, distinct copy receipt. One valid cast receipt per copy per battle per existing eligible logic; no extra receipt for repeated casts; canceled cast no mastery. Review evidence quality before changing receipt behavior. Preserve expanded variants 95901/95903/95905 and their precedence.

### 4.1. All 45 Guard nodes (15 branches ×3)
| ID | Pháp bảo | Nhánh | Chi phí I/II/III (thẻ) | Điều kiện thành công / quyết định |
| --- | --- | --- | --- | --- |
| 5051 | Bánh Xe Phong Hỏa | Trấn Thủ | 40/80/150 | New effective switch lock; not already locked |
| 5053 | Quạt Ngũ Hỏa Thất Cầm | Dưỡng Nguyên | 45/90/165 | Actual positive MP-to-HP transfer after cast cost |
| 5054 | Phan Lục Hồn | Dưỡng Mệnh | 45/90/165 | Actual positive HP-to-MP transfer after cast cost; HP floor 1 |
| 5056 | Phướn Phát Táo | Tĩnh Tâm | 45/90/165 | HOLD: prove actual loyalty decrease for exact target instance and settlement before enabling |
| 5057 | Bát Vu Tử Kim | Hộ Trận | 55/110/195 | Next-round Hộ Trận if same living squad took actual normal-hit damage; preserve original lethal reflection |
| 5059 | Quân Vạn Nhận | Hộ Mệnh | 40/80/150 | At least one living hero HP actually changes |
| 5060 | Áo Tiên Tử Thụ | Bất Động | 40/80/150 | Next-round Bất Động only if an otherwise legal normal hit actually blocked |
| 5105 | Nhẫn Dũng Giả | Hộ Mệnh | 40/80/150 | At least one living hero HP actually changes |
| 5117 | Áo Tiên Tử Thụ | Giải Ách | 40/80/150 | New effective spell suppression |
| 8824 | Ngũ Quang Thạch | Giải Ách | 40/80/150 | New effective spell suppression |
| 8825 | Dây Khổn Tiên | Thanh Tâm | 40/80/150 | Actual removal of at least one eligible negative own or positive enemy effect |
| 8827 | Roi Vàng Thư Hùng | Bảo Quân | 40/80/150 | New valid survival floor with active troops >1 |
| 8832 | Trạc Mục Châu | Giải Ách | 40/80/150 | New effective spell suppression |
| 8837 | Khiếu Thiên Khuyển | Giải Ách | 40/80/150 | New effective spell suppression |
| 8838 | Thương Phi Lôi | Bảo Quân | 40/80/150 | New valid survival floor with active troops >1 |

I/II/III gates day 30/90/180, receipts 30/90/180; guardPct 2/4/6, costs total 4230 vouchers for 15 full Guard branches, keep all existing costs and mutually exclusive branch/instance progression. 36 same-round nodes +6 next-round nodes +3 HOLD =45. Never enable all 45 just to improve coverage.
DB-D01: recognize exact op type/identity; compare actual before/after, not mere emitted intent. Own active squad alive at application, real cast resolved, no cancel/immunity/zero result. Normal hit only, strongest eligible guard in existing group, duration ends same round. No direct troop loss protection, no extra stack; resolve dispel in actual merged phase (raw dispel event does not prove removed effect), switch lock and spell seal only transition if not already effective, floorOne only if >1 troops and newly effective. Existing guard-disposal and cancellation rules apply. Scope: no target reserve transfer.
DB-D02: 5056 loyalty -5 original rule preserved; settlement targetSide/instance mapping must resolve exact identity, clamp 0–100, idempotent one effect; no speculative Guard in battle based on future intent. Three nodes remain HOLD unless later owner approval after proof.
DB-D03: 5057 Bát Vu (500 MP base). Original skip attack and lethal reflection unchanged; no evolution reduction to the current incoming damage before lethal trigger. If survives with same active squad after actual normal-hit damage in round N, grant 2/4/6% normal-hit guard round N+1 only. No reward for zero damage, canceled cast, dead squad, direct artifact-only loss, no transfer to reserve/new commander, no accumulation or renewal beyond explicit new valid cast. If eliminated, original reflect uses actual casualties, no recursion. New guard shares strongest group and removal policy; expiry after N+1 or earlier invalid identity. Exact behavior if same squad leaves/reenters must not extend duration.
DB-D04: 5060 Áo Tiên (200 MP base), original block + skip unchanged. Grant 2/4/6% normal-hit reduction in round N+1 only if an otherwise legal normal hit was actually blocked during N. Must prove enemy had live troops and eligible action, not skip, no already-eliminated target; no counterfactual RNG advance. Record block evidence at point normal-hit path is bypassed, not pretend positive actual damage. No extension of full immunity; same identity/expiry/strongest group semantics as D03. If no next round or dead, no benefit. 5117 has same display name but different source ID and silence, never merge.
HOLD 8906 6 nodes: no fake replacement and no changes to existing runtime exclusion.

## 5. Equipment & 61 gems — EQ-R1 inheritance
Authoritative: D04 and E03/E05 current consumers; 43 sets/129 milestones, 111 ACTIVE /18 HOLD at current source (historical E03 counts superseded). Preserve exact source IDs, per-copy enhancement/star/gem/slot, eligible level/occupation, durability, rare acquisition gates/odds, no generic +3% set multiplier, source-v1 on new snapshots only, old snapshot semantics unchanged. E03 repeat boss tier policy remains reference at exact source: 16–19 gear81–90, 20–22 gear91–100, 23–25 gear101–108, prior G01/10/15/20 distinct boss win gates; no change to rewards in this design.
DB-D05/06: 25 army, 23 duel (12 direct stats, 11 reaction/lifesteal), 8 equipment item stats, 3 hero attrs, 2 mount. Retain 61/61 isolated consumer pass in MIL-R4, not legal full-build coverage. Keep current indirect stat bridge into commandAttack/Defense and profession armyLife; do not split gemPercent automatically. Percent of equipped item stats only, no recursive scaling; broken/ineligible gear excluded. Mount gem is +25% relative bonus, strongest per mount; not +25 percentage points total speed.
Army gem Vô Song: independent eligible socket rolls 10%; +100% or +50% damage; additive proc group cap ×2. With s strong and n normal gems, p0=.9^(s+n), p1.5=.9^s*n*.1*.9^(n-1) (0 if n=0), p2=1-p0-p1.5, expected multiplier=p0+1.5*p1.5+2*p2; hypothetical count not proof legal socket capacity. Counter crit ×1.5, cap probability 1, counter damage values retained, weight actual contributing family and defender family; no first-stack spill. Shield block round1 only, mitigation .10; 25% chance = 2.5% expected mitigation in isolation, not 25% full block. Cung opening and Kỵ effects match family/round. No extra proc per reserve; preserve one eligible global proc group per hit and one per pair per existing gem consumer (test RNG stability).
Duel reactions: existing exclusive order dodge -> guardCounter -> guard -> counter; each nominal p clamped [0,1], effective p_i=max(0,min(p_i,1-sum prior nominal clamped)); single roll. Preserve priority, display actual effective probability and saturation, no normalization or extra roll. Life steal actual normal hit damage, floor, missing HP cap, no recursive reaction. E.g. nominal .4/.2/.2/.4 yields .4/.2/.2/.2 actual. Strong-v2 commandGrowth raw attack=(atk+.3*magic)*.0005; knee1 slope10; defense raw=def*.0005 knee.3 slope4; command multiplier uses 1+growth. At atk2000, magic0, +10% attack yields command factor 2 ->3. Preserve strength rather than silently nerf. restore-v1 profession: Giáp sĩ ascension +.10 armyLife, capstone +.10 armyDefense; all armyLife magic contribution min(1.5,max(0,magic-1000)*.0002); Chân nhân ascension +.10 armyAttack, capstone +.10 marchSpeed; Đạo sĩ capstone mana factor .5. No new restriction of troop families by occupation.

### 5.1. Exact 61 gem definitions (projection from audited source)
| ID | Consumer target/scope | Giá trị định nghĩa |
| --- | --- | --- |
| 7642 | army_damage_proc | {"chance":10,"bonusPct":100,"maxProcMultiplier":2} |
| 7638 | equipped_item_base_stat | {"stats":["dungVu"],"value":50,"unit":"percent_of_item_stat"} |
| 7639 | equipped_item_base_stat | {"stats":["daoPhap"],"value":50,"unit":"percent_of_item_stat"} |
| 7640 | equipped_item_base_stat | {"stats":["muuLuoc"],"value":50,"unit":"percent_of_item_stat"} |
| 7641 | equipped_item_base_stat | {"stats":["dungVu","daoPhap","muuLuoc"],"value":15,"unit":"percent_of_item_stat"} |
| 7643 | mount_march_bonus | {"value":25,"unit":"relative_percent_of_mount_bonus"} |
| 7648 | army_damage_proc | {"chance":10,"bonusPct":50,"maxProcMultiplier":2} |
| 7631 | shield_block_probability | {"value":10,"unit":"percentage_points","round":1,"cap":100} |
| 7633 | archer_attack | {"value":10,"unit":"percent","round":1} |
| 7634 | cavalry_attack | {"value":5,"unit":"percent"} |
| 7635 | cavalry_attack | {"value":10,"unit":"percent"} |
| 7636 | shield_block_probability | {"value":25,"unit":"percentage_points","round":1,"cap":100} |
| 7649 | mount_march_bonus | {"value":25,"unit":"relative_percent_of_mount_bonus"} |
| 7614 | counter_damage | {"attacker":"spear","defender":"cavalry","value":5,"unit":"percent","critMultiplier":1.5,"cap":null} |
| 7615 | counter_damage | {"attacker":"archer","defender":"spear","value":5,"unit":"percent","critMultiplier":1.5,"cap":null} |
| 7616 | counter_damage | {"attacker":"shield","defender":"archer","value":5,"unit":"percent","critMultiplier":1.5,"cap":null} |
| 7617 | counter_damage | {"attacker":"cavalry","defender":"shield","value":5,"unit":"percent","critMultiplier":1.5,"cap":null} |
| 7618 | counter_damage | {"attacker":"spear","defender":"cavalry","value":10,"unit":"percent","critMultiplier":1.5,"cap":null} |
| 7619 | counter_damage | {"attacker":"archer","defender":"spear","value":10,"unit":"percent","critMultiplier":1.5,"cap":null} |
| 7620 | counter_damage | {"attacker":"shield","defender":"archer","value":10,"unit":"percent","critMultiplier":1.5,"cap":null} |
| 7621 | counter_damage | {"attacker":"cavalry","defender":"shield","value":10,"unit":"percent","critMultiplier":1.5,"cap":null} |
| 7622 | counter_crit_chance | {"attacker":"spear","defender":"cavalry","value":5,"unit":"percentage_points","critMultiplier":1.5,"cap":100} |
| 7623 | counter_crit_chance | {"attacker":"archer","defender":"spear","value":5,"unit":"percentage_points","critMultiplier":1.5,"cap":100} |
| 7624 | counter_crit_chance | {"attacker":"shield","defender":"archer","value":5,"unit":"percentage_points","critMultiplier":1.5,"cap":100} |
| 7625 | counter_crit_chance | {"attacker":"cavalry","defender":"shield","value":5,"unit":"percentage_points","critMultiplier":1.5,"cap":100} |
| 7626 | counter_crit_chance | {"attacker":"spear","defender":"cavalry","value":10,"unit":"percentage_points","critMultiplier":1.5,"cap":100} |
| 7627 | counter_crit_chance | {"attacker":"archer","defender":"spear","value":10,"unit":"percentage_points","critMultiplier":1.5,"cap":100} |
| 7628 | counter_crit_chance | {"attacker":"shield","defender":"archer","value":10,"unit":"percentage_points","critMultiplier":1.5,"cap":100} |
| 7629 | counter_crit_chance | {"attacker":"cavalry","defender":"shield","value":10,"unit":"percentage_points","critMultiplier":1.5,"cap":100} |
| 7630 | shield_block_probability | {"value":5,"unit":"percentage_points","round":1,"cap":100} |
| 7632 | archer_attack | {"value":5,"unit":"percent","round":1} |
| 7644 | equipped_item_base_stat | {"stats":["dungVu"],"value":10,"unit":"percent_of_item_stat"} |
| 7645 | equipped_item_base_stat | {"stats":["daoPhap"],"value":10,"unit":"percent_of_item_stat"} |
| 7646 | equipped_item_base_stat | {"stats":["muuLuoc"],"value":10,"unit":"percent_of_item_stat"} |
| 7647 | equipped_item_base_stat | {"stats":["dungVu","daoPhap","muuLuoc"],"value":3,"unit":"percent_of_item_stat"} |
| 7650 | physicalDefense / own_hero_duel | {"value":3,"unit":"percent","cap":null} |
| 7651 | physicalDefense / own_hero_duel | {"value":9,"unit":"percent","cap":null} |
| 7652 | physicalDefense / own_hero_duel | {"value":20,"unit":"percent","cap":null} |
| 7653 | doubleStrikeChance / own_hero_duel | {"value":1,"unit":"percentage_points","cap":100} |
| 7654 | doubleStrikeChance / own_hero_duel | {"value":3,"unit":"percentage_points","cap":100} |
| 7655 | doubleStrikeChance / own_hero_duel | {"value":5,"unit":"percentage_points","cap":100} |
| 7656 | counterChance / own_hero_duel | {"value":1,"unit":"percentage_points","cap":100} |
| 7657 | counterChance / own_hero_duel | {"value":3,"unit":"percentage_points","cap":100} |
| 7658 | counterChance / own_hero_duel | {"value":5,"unit":"percentage_points","cap":100} |
| 7659 | dodgeChance / own_hero_duel | {"value":1,"unit":"percentage_points","cap":100} |
| 7660 | dodgeChance / own_hero_duel | {"value":3,"unit":"percentage_points","cap":100} |
| 7661 | dodgeChance / own_hero_duel | {"value":5,"unit":"percentage_points","cap":100} |
| 7662 | magicResistance / own_hero_duel | {"value":3,"unit":"percent","cap":null} |
| 7663 | magicResistance / own_hero_duel | {"value":9,"unit":"percent","cap":null} |
| 7664 | magicResistance / own_hero_duel | {"value":20,"unit":"percent","cap":null} |
| 7665 | physicalAttack / own_hero_duel | {"value":3,"unit":"percent","cap":null} |
| 7666 | physicalAttack / own_hero_duel | {"value":5,"unit":"percent","cap":null} |
| 7667 | physicalAttack / own_hero_duel | {"value":10,"unit":"percent","cap":null} |
| 7668 | magicAttack / own_hero_duel | {"value":3,"unit":"percent","cap":null} |
| 7669 | magicAttack / own_hero_duel | {"value":5,"unit":"percent","cap":null} |
| 7670 | magicAttack / own_hero_duel | {"value":10,"unit":"percent","cap":null} |
| 7671 | own_hero_only | {"flat":{"dungVu":100},"percent":{"physicalAttack":8}} |
| 7672 | own_hero_only | {"flat":{"muuLuoc":100},"percent":{"physicalDefense":10}} |
| 7673 | own_hero_only | {"flat":{"daoPhap":100},"percent":{"magicAttack":8}} |
| 7674 | normal_attack_lifesteal / own_hero_duel | {"value":8,"unit":"percent_actual_damage","cap":"missing_HP"} |
| 7675 | normal_attack_lifesteal / own_hero_duel | {"value":18,"unit":"percent_actual_damage","cap":"missing_HP"} |

### 5.2. All 18 set milestones HOLD
| Bộ | Mốc | Mô tả nguồn (không kích hoạt) |
| --- | --- | --- |
| Bộ Tử Kim | 4 | 4 món: Quân xe diệt thêm +20% |
| Bộ Tử Kim | 6 | 6 món: Quân xe diệt thêm +10% |
| Bộ Trang Bị Nhục Thu | 4 | 4 món: Quân xe diệt thêm +20% |
| Bộ Trang Bị Nhục Thu | 6 | 6 món: Quân xe diệt thêm +10% |
| Bộ Câu Mang | 2 | 2 món: Tỷ lệ thạch hóa đao thuẫn +50% |
| Bộ Anh Chiêu | 4 | 4 món: Nội chính thủ thành +20% |
| Bộ Anh Chiêu | 6 | 6 món: Nội chính thủ thành +10% |
| Bộ Vân Ty | 4 | 4 món: Nội chính thủ thành +10% |
| Bộ Vân Ty | 6 | 6 món: Nội chính thủ thành +5% |
| Bộ Ngũ Sắc | 4 | 4 món: Nội chính thủ thành +25% |
| Bộ Ngũ Sắc | 6 | 6 món: Nội chính thủ thành +12% |
| Bộ Viêm Đế | 4 | 4 món: Tỷ lệ thạch hóa đao thuẫn +25% |
| Bộ Viêm Đế | 6 | 6 món: Tỷ lệ thạch hóa đao thuẫn +12% |
| Bộ Trang Bị Lông Ưng | 2 | 2 món: Nội chính thủ thành +25% |
| Bộ Trang Bị Lông Ưng | 4 | 4 món: Tỷ lệ thạch hóa đao thuẫn +25% |
| Bộ Trang Bị Lông Ưng | 6 | 6 món: Tỷ lệ thạch hóa đao thuẫn +12% |
| Bộ Trang Bị Chu Tước | 4 | 4 món: Tỷ lệ thạch hóa đao thuẫn +25% |
| Bộ Trang Bị Chu Tước | 6 | 6 món: Tỷ lệ thạch hóa đao thuẫn +12% |

No substitution of Strategy for source internal governance, no generic petrify or invented siege-troop damage. Keep HOLD independent of 6 nodes 8906 and 3 nodes 5056.

## 6. Hero progression and Chiến Kỹ — HERO DEEP DESIGN R1 inheritance
Use actual owner-approved [HERO_PROGRESSION_IMPLEMENTATION_R2](HERO_PROGRESSION_IMPLEMENTATION_R2_20261210.md), not obsolete paid-food/gold training: separate cultivation 2/6/12h, UTC18h/day, manor slots1/2/3/4/6, actual elapsed once, no automatic skill/affinity grant, source XP routes, R2 earned gates, no duplicate rewards, eligible participants, no retreat farming, retain ascension/rebirth/deify/divine caps. Exact source-linked materials, Tiên căn/refinement rules and governor/dispatch exclusions retained; no new growth curve or reward pacing. Earned calendar route unproven.
DB-D07 preserves all six learned skills active in existing battle logic. activeCombatSkill remains compatibility/UI selection, not restriction that disables others. Level max50. Advanced Truy kích suppression .30 only advanced level>=17; no invented effects for five others. Show current/next marginal effect and saturation before spending; preserve old investment. Do not auto-refund or alter skill economy.
| Skill | Exact current base formula, Lv L | Cap reached | Post-cap points to 50 |
|---|---|---:|---:|
| Truy kích | enemy<75% initial: +min(.40,.04+.008L) atk |45|216000|
| Tử chiến | own<35% initial: +min(.50,.06+.012L) atk |37|514800|
| Mưu lược | atk +.004L; incoming ×(1-.003L) |50|0|
| Né chiêu | min(.30,.04+.006L) probability, incoming ×.35 |44|256500|
| Ban phúc | live squad recovery floor(initial*min(.035,.005+.0006L)) |50|0|
| Trùng sinh | eliminated, once/hero: floor(initial*min(.18,.04+.003L)) |47|132300|
Keep attack group cap1.8 and damage taken group floor.25; 1.4*1.5*1.2=2.52 before cap. Recovery min missing initial after suppression and rounding. Divine Hộ Thần lv5 round1 incoming .88 Giáp/.92 others; Thần Uy lv10 round1 atk1.12 Đạo/1.08 others; Hồi Nguyên lv15 round3 MP8% Đạo/5% others missing cap; Phong Thần lv20 own<35% atk1.12 Giáp/1.08 others. Keep existing native/duel scopes, no extra effect. Learn15000, upgrade target n:900*n, advanced25500; lv50 total1187100, six7122600, win/loss rate600/300 only where eligible. 1119600 sum post-base-cap costs, not claim advanced effects worthless. No actual timeline guaranteed.

## 7. AI / DB-D08–D09
Artifact selection approved direction: candidate eligibility by own exact copy, level, occupation, equipped, MP after exclusive/evolution/profession, cast slot, status, 8906/other HOLD exclusion. Explicit manual commands continue to override where legal. Evaluate effective incremental utility vs no cast, using normalized components [-1,+1]: .35 actual useful damage/recovery, .25 control/counter, .15 HP/MP resource, .15 squad preservation, .10 tactical objective; subtract .30*(effective MP cost/max(1,maxMP)), require net> .02. No lookahead RNG, no additional attacks, evaluate again after first cast with actual updated state, deterministic tie by stable ID. Weights/threshold owner-approved direction but component normalization, overlap avoidance, loss-of-action evaluation require fixture acceptance before runtime; do not assert calibration established. Score actual useful effect capped at remaining HP/missing resources, not overkill display. Avoid repeated control already active, empty dispel, conversion zero, heal full, floorOne on one troop; evaluate lethal reflect by probability of eligible incoming loss without looking at actual RNG. Do not remove manual ability to cast a legal but low-value artifact.
Actual isolated chooseArmyArtifact cases: 5053 HP1 MPfull not selected; 5054 HPfull/low MP not selected; 8827 one troop selected; 8825 empty-state fixture selected. These justify targeted utility checks, not a whole-engine rewrite.
Commander modes: deplete stays until legal squad replacement; ordered existing reserve order; adaptive alone adds comparison of army contribution/counter, usable artifact benefit, survival/resources and objective, same score scale, explicit cost of lost action. Retain +.30 switch advantage threshold proposal on calibrated normalized scale; no switch merely due MP, no cross-owner stack reassignment, no ignoring lock/forced exhaustion rules. In sample adaptive switched from strong empty-MP commander to weaker full-MP one, deplete held, ordered switched. Keep manual and replay state immutable.

## 8. Implementation acceptance matrix (future owner authorization only)
No execution is authorized by this design package. Each row must retain exact source IDs and Save v4, deterministic receipts. Targeted checks only; do not reopen broad QA or rendering. Gate failure = do not activate requirement; preserve old behavior or HOLD.

| Req | Approved basis | Consumer / target | Targeted acceptance evidence | State |
|---|---|---|---|---|
| MIL-REQ01 | C01/MIL-D02 | army-battle, specialty, gemMixedHitProfile, squad ownership | Same legal legacy mixed fixture permutation gives same result under documented canonical ordering; weighted traits; no reserve spill; all 25 IDs conserved; old snapshots unchanged | SPEC/OPEN canonical allocation rule |
| MIL-REQ02 | C02/MIL-D04 | g03-armies, army-battle, product-v13, NPC defense | 0h/6h/12h/24h nominal 0/15/30/30%, speed0/20/40/40%; signed penalty actually applied once with/without positive buffs; no change to healthy combat | VERIFIED defect / candidate fix |
| MIL-REQ03 | C03/MIL-D04 | engine foodUpkeep, d06-city-services, g03-armies, routeDuration | Quote/capital/satellite/field use authorized data, 5 changed source values explicit; wounded scope agrees LOCK; route modifiers at outbound/return/reroute; existing journey snapshot stable | OPEN gate |
| MIL-REQ04 | C04/MIL-D01 | engine hasXuDemand, d04-runtime xuQuote, quoteTraining | Valid rare troop gate unmet only by 4713 vs locked/affordable/full bag, shared ledger/quota 3 SKU/day, no fake source or double spend | candidate only; exact rule authorization needed |
| MIL-REQ05 | DB-D01 | artifact-evolution + army-artifacts + army-battle | All 36 nodes exact eligible ID/tier; success 2/4/6%; canceled/zero/repeat/immune no Guard; dispel proves actual removal; same-round expiry; normal only; no duplicate receipt | APPROVED-DESIGN |
| MIL-REQ06 | DB-D02 | product-v13 settlement | 5056 HOLD; prove target instance, -5 actual/clamp and once receipt, then later owner decision | HOLD3 |
| MIL-REQ07 | DB-D03 | 5057 normal hit/reflect/guard lifecycle | Lethal reflect unchanged; survive actual hit then same squad N+1 2/4/6%; no benefit if zero hit, dead, canceled; no transfer; no direct-loss shield | APPROVED-DESIGN |
| MIL-REQ08 | DB-D04 | 5060 block/skip/guard lifecycle | Legal blocked hit recorded without RNG advance; N immunity unchanged; N+1 only 2/4/6% guard; no enemy action/no successful block => no Guard | APPROVED-DESIGN |
| MIL-REQ09 | DB-D05/D06 | gem-d04, product-v13, legacy-duel, army-battle, UI | All 61 isolated definitions, exact legal slot/gear instance, mixed correct pair; Vô Song cap2, actual reaction priority; broken/ineligible excluded; accurate marginal display; preserve stats and command factors | APPROVED-DESIGN |
| MIL-REQ10 | DB-D07 | live-source-p1, army-battle, product-v13, skill UI | levels 1/cap-1/cap/50, strict thresholds, 1.8/.25 caps, suppression and recovery actual, no fake advanced benefits, warn zero marginal gain, no lost investment | APPROVED-DESIGN |
| MIL-REQ11 | DB-D08 | chooseArmyArtifact, actual cast path | 10 prior scenarios plus negative controls; 5053/54 useful transfers evaluated, 8827 one troop and empty 8825 rejected by auto, no extra casts, re-score after cast1; legal manual not rejected for low utility; deterministic | APPROVED direction / calibration OPEN |
| MIL-REQ12 | DB-D09 | commanderChoice, squad ownership | Adaptive evaluates own army and cost of switching; deplete/ordered/manual baseline unchanged; locked/exhausted cases; no reserve sharing; stable replay | APPROVED direction / calibration OPEN |
| MIL-REQ13 | DB-D10 | PRODUCT_POLICY and research | Production .24/strong-v2/native sequential unchanged; no 70% in product; research only after owner authorizes exact peer definition, artifact/revive/reflect/timeout/settlement sensitivity | RESEARCH-ONLY |
| MIL-REQ14 | C06/MIL-D07 | strategic-v6, gameplay-p15, product-v13, hitWall | 4555 source interpretation and owner scope confirmed before edit; wall-specific effect only correct wall/side; preserve hp-v1, armor, no new troop | OPEN/HOLD change |
| MIL-REQ15 | C09/MIL-D08 | e02-equipment-plan, artifact 8906 | 18 set and 6 node 8906 remain HOLD; no fake consumer; 5056 3 additional HOLD independent | HOLD |
| MIL-REQ16 | all | Save/replay/ownership & R10 packaging | Conservation, stable IDs/copies, idempotent receipts, old snapshot version semantics, save/load no reset, existing R6/151 VFX unaffected; exact-head focused acceptance only after implementation | future gate, no new QA this turn |

Priority suggestion for future authorized implementation: (1) proved consumer defects MIL-REQ01/02 only after exact allocation/attrition contract; (2) DB-D01/03/04, preserve HOLD; (3) scope/UI DB-D05/06/07; (4) AI DB-D08/09 fixture calibration; (5) logistics/supply and siege only once source semantics and exact rules confirmed. DB-D10 excluded. No implicit authorization to implement from this ordering.

## 9. Source references at audited exact HEAD
All code refs below refer to source snapshot 26a7701cbab4e754be0b363416d67d76c6f0eaf0, not future edits:
- [src/d08-runtime-data.js](https://github.com/vuanhtuan161094-byte/Dacky/blob/26a7701cbab4e754be0b363416d67d76c6f0eaf0/DackyMobile/src/d08-runtime-data.js)
- [src/source-v4.js](https://github.com/vuanhtuan161094-byte/Dacky/blob/26a7701cbab4e754be0b363416d67d76c6f0eaf0/DackyMobile/src/source-v4.js)
- [src/engine.js](https://github.com/vuanhtuan161094-byte/Dacky/blob/26a7701cbab4e754be0b363416d67d76c6f0eaf0/DackyMobile/src/engine.js)
- [src/g03-armies.js](https://github.com/vuanhtuan161094-byte/Dacky/blob/26a7701cbab4e754be0b363416d67d76c6f0eaf0/DackyMobile/src/g03-armies.js)
- [src/d06-city-services.js](https://github.com/vuanhtuan161094-byte/Dacky/blob/26a7701cbab4e754be0b363416d67d76c6f0eaf0/DackyMobile/src/d06-city-services.js)
- [src/d04-runtime.js](https://github.com/vuanhtuan161094-byte/Dacky/blob/26a7701cbab4e754be0b363416d67d76c6f0eaf0/DackyMobile/src/d04-runtime.js)
- [src/combat/product-v13.js](https://github.com/vuanhtuan161094-byte/Dacky/blob/26a7701cbab4e754be0b363416d67d76c6f0eaf0/DackyMobile/src/combat/product-v13.js)
- [src/combat/army-battle.js](https://github.com/vuanhtuan161094-byte/Dacky/blob/26a7701cbab4e754be0b363416d67d76c6f0eaf0/DackyMobile/src/combat/army-battle.js)
- [src/combat/army-artifacts.js](https://github.com/vuanhtuan161094-byte/Dacky/blob/26a7701cbab4e754be0b363416d67d76c6f0eaf0/DackyMobile/src/combat/army-artifacts.js)
- [src/combat/artifact-evolution.js](https://github.com/vuanhtuan161094-byte/Dacky/blob/26a7701cbab4e754be0b363416d67d76c6f0eaf0/DackyMobile/src/combat/artifact-evolution.js)
- [src/combat/artifact-evolution-data.js](https://github.com/vuanhtuan161094-byte/Dacky/blob/26a7701cbab4e754be0b363416d67d76c6f0eaf0/DackyMobile/src/combat/artifact-evolution-data.js)
- [src/combat/artifact-exclusive.js](https://github.com/vuanhtuan161094-byte/Dacky/blob/26a7701cbab4e754be0b363416d67d76c6f0eaf0/DackyMobile/src/combat/artifact-exclusive.js)
- [src/combat/source-rules.js](https://github.com/vuanhtuan161094-byte/Dacky/blob/26a7701cbab4e754be0b363416d67d76c6f0eaf0/DackyMobile/src/combat/source-rules.js)
- [src/combat/gem-d04.js](https://github.com/vuanhtuan161094-byte/Dacky/blob/26a7701cbab4e754be0b363416d67d76c6f0eaf0/DackyMobile/src/combat/gem-d04.js)
- [src/combat/gem-d04-data.js](https://github.com/vuanhtuan161094-byte/Dacky/blob/26a7701cbab4e754be0b363416d67d76c6f0eaf0/DackyMobile/src/combat/gem-d04-data.js)
- [src/combat/legacy-duel.js](https://github.com/vuanhtuan161094-byte/Dacky/blob/26a7701cbab4e754be0b363416d67d76c6f0eaf0/DackyMobile/src/combat/legacy-duel.js)
- [src/combat/command-v8.js](https://github.com/vuanhtuan161094-byte/Dacky/blob/26a7701cbab4e754be0b363416d67d76c6f0eaf0/DackyMobile/src/combat/command-v8.js)
- [src/combat/specialty-d02.js](https://github.com/vuanhtuan161094-byte/Dacky/blob/26a7701cbab4e754be0b363416d67d76c6f0eaf0/DackyMobile/src/combat/specialty-d02.js)
- [src/combat/strategic-v6.js](https://github.com/vuanhtuan161094-byte/Dacky/blob/26a7701cbab4e754be0b363416d67d76c6f0eaf0/DackyMobile/src/combat/strategic-v6.js)
- [src/gameplay-p15.js](https://github.com/vuanhtuan161094-byte/Dacky/blob/26a7701cbab4e754be0b363416d67d76c6f0eaf0/DackyMobile/src/gameplay-p15.js)
- [src/live-source-p1.js](https://github.com/vuanhtuan161094-byte/Dacky/blob/26a7701cbab4e754be0b363416d67d76c6f0eaf0/DackyMobile/src/live-source-p1.js)
- [src/e02-equipment-plan.js](https://github.com/vuanhtuan161094-byte/Dacky/blob/26a7701cbab4e754be0b363416d67d76c6f0eaf0/DackyMobile/src/e02-equipment-plan.js)
- [docs/D02_TROOP_DESIGN_BASELINE.json](https://github.com/vuanhtuan161094-byte/Dacky/blob/26a7701cbab4e754be0b363416d67d76c6f0eaf0/DackyMobile/docs/D02_TROOP_DESIGN_BASELINE.json)
- [docs/E03_ENDGAME_SPECIALIZATION_20261209.md](https://github.com/vuanhtuan161094-byte/Dacky/blob/26a7701cbab4e754be0b363416d67d76c6f0eaf0/DackyMobile/docs/E03_ENDGAME_SPECIALIZATION_20261209.md)
- [docs/E05_FINAL_PRODUCT_CLOSURE_20261210.md](https://github.com/vuanhtuan161094-byte/Dacky/blob/26a7701cbab4e754be0b363416d67d76c6f0eaf0/DackyMobile/docs/E05_FINAL_PRODUCT_CLOSURE_20261210.md)
- [docs/HERO_PROGRESSION_IMPLEMENTATION_R2_20261210.md](https://github.com/vuanhtuan161094-byte/Dacky/blob/26a7701cbab4e754be0b363416d67d76c6f0eaf0/DackyMobile/docs/HERO_PROGRESSION_IMPLEMENTATION_R2_20261210.md)
Evidence limits: prior chat fixture/sensitivity results summarized, not rerun for doc commit. Do not claim end-to-end acceptance, original server parity, full earned 365-day route, or that every candidate is fully specified/validated. Exact prior EQ-R1/HERO DEEP DESIGN R1 standalone reports not recovered; reference actual verified authority without inventing content. New design closure is complete in scope of owner-approved decisions, implementation and listed open source/calibration gates remain pending. Keep R10 release and existing authoritative indexes unchanged; this file records the later explicit owner approval and traceability, not a new runtime release.
