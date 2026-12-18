# DACKY — PLAYER ACCEPTANCE CHECKLIST (RESET 2026-12-16)

Canonical branch: review/dacky-premium-visual-rebuild. Baseline source: 33ce2be184a0b2b276ed406a96ebd6e06dfc13c8 (CI239 in progress at inspection). **138 rows reopened; 32/138 accepted (00.01–05.03).** This supersedes old FINAL status for player acceptance, not approved gameplay design or Save v4 rights. Previous CI results remain technical evidence only.

## Execution rule
One row at a time, in order. Inspect the existing source game evidence and latest explicit owner decision; reproduce the actual click on a real offline build; capture BEFORE; correct only the defect; capture AFTER (video for animation, countdown and battle); compare actual engine/save deltas. A fixture is allowed for isolated late-game reachability only and must be identified; not a substitute for a fresh account journey. No new design phase, no parallel UI, no Codex Cloud, no main merge. Keep one canonical DB, one automatic CI, Save v4 and Web only. Do not open a new screen until the previous screen's rows are accepted or the owner explicitly permits a dependency skip. Use the existing workflow, no new test infrastructure or repeated CI just for screenshots. No status inflation.

Visual rule: image/icon first, short label and real number/timer, details on click/hover, no prose blocks/provenance/technical jargon in ordinary play. Readable Vietnamese. Each row is PENDING until real evidence exists; record BLOCKED/FAIL/FIXED/ACCEPTED explicitly; FIXED is not ACCEPTED. Owner visual approval needed for subjective art. Evidence format per row: source reference | exact HEAD | actual interaction/result | before/after screenshot or video | blocker/decision. No new report per row; append the evidence here. Current pointer: **05.04** (05.02–05.03 accepted from CI296; 05.04 functional policy/NPC/trade PASS, offline legacy action decision pending; 05.05/05.06 open).

Source entrypoints: DackyMobile/DECISIONS.md; docs/TOTAL_GAME_DESIGN_LOCK.md; docs/FINAL_MILITARY_DESIGN_PACKAGE.md; docs/CITY01_FINAL_LOCK.md; research/live-client; assets/mobile-source; src/mobile-source-catalog.js; src/approved-source-data.js; src/legacy-*-catalog.js; actual D01–D08 consumers. Historical decisions are evidence only where not superseded. The complete original playable source has NOT been independently verified in this turn; missing source evidence is a blocker, not permission to invent parity.

## 00 — Khởi động / Save
Source entry: `renderStartup, main.js, store.js`.

- [x] 00.01 — Mở HTML offline bằng trình duyệt, ngắt mạng; không tải asset ngoài.
- [x] 00.02 — Màn bắt đầu: hình, tên game, nút bắt đầu/nhập save; không có chữ kỹ thuật.
- [x] 00.03 — Tạo game mới: nhập tên, xác nhận; đúng tài nguyên, tướng, quân, thành ban đầu.
- [x] 00.04 — Tắt mở HTML: tiếp tục đúng tài khoản và tiến trình.
- [x] 00.05 — Xuất, nhập Save v4, nhập file lỗi; không mất tài sản.
- [x] 00.06 — Tạo game mới/reset: xác nhận rõ, không xóa nhầm save.

## 01 — HUD / Điều hướng chung
Source entry: `renderShell, renderScreen, native-runtime.js`.

- [x] 01.01 — 13 nút điều hướng: icon đúng, tên ngắn, trạng thái chọn rõ; đi và quay lại.
- [x] 01.02 — Tài nguyên 5 loại, dân số, sức chứa, thu chi; số đúng với engine, tooltip số đầy đủ.
- [x] 01.03 — Thông báo hoàn thành xây/luyện quân/đến nơi; bấm vào đúng việc.
- [x] 01.04 — Quân lệnh: nhìn số đạo quân, đếm ngược, đang chờ đánh, hồi quân từ mọi màn.
- [x] 01.05 — Modal, đóng/quay lại, cuộn, tooltip, không che nút; bàn phím và chuột.
- [x] 01.06 — Font Việt, icon, hình, màu, kích thước thống nhất; bỏ nội dung source/provenance khỏi UI chơi.

## 02 — Thành trì — Nội thành I
Source entry: `cityScreen, cityPlotChoices, quoteCityPlot`.

- [x] 02.01 — Kinh đô, tường thành, hình nền; chọn từng ô, kéo/zoom và trở về vị trí.
- [x] 02.02 — Đối chiếu danh sách công trình gốc và danh sách 27 ID hiện tại; loại trùng chức năng có bằng chứng.
- [x] 02.03 — Ô đất trống/đã xây/khóa/đang xây: phân biệt bằng hình.
- [x] 02.04 — Chọn từng loại công trình đủ điều kiện; đúng tên, hình, cấp, chi phí, thời gian.
- [x] 02.05 — Xây mới, nâng cấp, hàng đợi, đủ/thiếu tài nguyên, điều kiện mở khóa, đạt max.
- [x] 02.06 — Hủy hoặc phá dỡ theo cơ chế có sẵn; đúng hoàn trả/ảnh hưởng, không mất nhầm tài sản.
- [x] 02.07 — Mỗi công trình: bấm đúng màn chức năng, không hiển thị một mô tả dài thay chức năng.

## 03 — Thành trì — Nội thành II
Source entry: `cityPlotZone, cityInnerRequiredLevel, cityPlotRecord`.

- [x] 03.01 — Chuyển trang, 28 ô trang II, điều kiện mở từng ô.
- [x] 03.02 — Công trình trùng loại chỉ khi được phép xây nhiều; kiểm tra từng ô và mức nâng cấp.
- [x] 03.03 — Hàng đợi chung hai trang; tiến độ trên đúng ô, nhảy tới công trình đang xây.
- [x] 03.04 — Quay về trang I và reload: không đổi vị trí, cấp, loại công trình.

## 04 — Thành trì — Ngoại thành
Source entry: `CITY_PLOT_TYPES, CITY_REPEATABLE, productionPerHour`.

- [x] 04.01 — Đối chiếu 6 ID hiện hữu: lumber, quarry, farm, grove, mine, foundryfield với game gốc; xác minh 2 cặp trùng gỗ/đá.
- [x] 04.02 — Chốt 4 loại sản xuất hiệu lực (lương, gỗ, đá, đồng) theo source và quyết định chủ game; loại lựa chọn thừa, không tạo thêm ID.
- [x] 04.03 — Bảo toàn giá trị công trình cũ, sản lượng, tài nguyên và hàng đợi khi thống nhất ID; kiểm tra Save v4 cũ trước khi xóa.
- [x] 04.04 — Ô ngoại thành mở theo cấp Tử Vi Thành; kiểm tra đầu/cuối tiến trình và tổng 37 ô đang khai báo.
- [x] 04.05 — Chọn xây, nâng cấp, phá dỡ từng loại sản xuất; đúng icon tài nguyên và +/giờ.
- [x] 04.06 — Sản lượng thực tế, lao động, sức chứa kho, offline; không đếm hai lần.

## 05 — Thành trì — Nội chính / thành phụ
Source entry: `governancePanel, capitalEconomyPanel, satelliteManagementPanel`.

- [x] 05.01 — Dân số, lao động, thuế, dân tâm, bổng lộc; đổi chính sách và đối chiếu thu chi thực tế.
- [x] 05.02 — Quản thành: chọn/thu hồi thần tiên, hiệu ứng công trình; trạng thái tướng ở thành khác.
- [x] 05.03 — Xây/nâng thành phụ, công trình từng thành, tài nguyên/quân riêng; chuyển thành.
- [ ] 05.04 — Quốc sách, chức năng bang hội/NPC, thị trường; bỏ tính năng online đã ngừng.
- [ ] 05.05 — Tiên thuật chiến lược: 19 ID, điều kiện, hiệu ứng, MP/thời gian; không mở khóa giả.
- [ ] 05.06 — Kiểm tra mỗi nút/phím tắt trong màn quản thành, chỉ để thông tin người chơi cần.

## 06 — Nhiệm vụ / tân thủ
Source entry: `newPlayerGuide, questScreen, D07`.

- [ ] 06.01 — Tài khoản mới: theo từng nhiệm vụ từ xây đến xuất chinh, không dùng fixture cấp sẵn.
- [ ] 06.02 — Mỗi nhiệm vụ: điều kiện, dẫn đường đến đúng thao tác, tiến độ, nhận thưởng.
- [ ] 06.03 — Đủ/thiếu điều kiện, nhận lại lần hai, thưởng vượt túi/kho; không mất hoặc nhân bản.
- [ ] 06.04 — Chính tuyến, ngày/tuần, tiến trình chương II trở đi; loại nhiệm vụ legacy trùng/online đã bỏ.
- [ ] 06.05 — Thăng quan: 18 bậc, danh vọng/vàng/cấp thành, nguyên liệu và 10 thay thế, đổi nguyên liệu, thưởng, Save rank19.

## 07 — Thần tiên — danh sách / chiêu mộ
Source entry: `heroScreen, recruitment, hero-rules-d01.js`.

- [ ] 07.01 — Danh sách 482 ID: ảnh, phẩm chất, nghề, tên Việt; tìm, lọc, cuộn, chọn.
- [ ] 07.02 — Thần tiên sở hữu/không sở hữu: phân biệt rõ; không chiêu mộ trùng ngoài luật.
- [ ] 07.03 — Chiêu mộ thường/đổi thẻ/nguồn nhiệm vụ, làm mới, sức chứa; trừ đúng chi phí.
- [ ] 07.04 — Chi tiết một tướng: chân dung, cấp, HP/MP/HL, chỉ số và thống suất; tối giản chữ.
- [ ] 07.05 — Phân công, quản thành, tu luyện, xuất quân, hồi quân: trạng thái loại trừ đúng.

## 08 — Thần tiên — phát triển / trang bị
Source entry: `hero-progression-r2.js, heroCombatDetails, ui.js`.

- [ ] 08.01 — Kinh nghiệm/lên cấp, cấp tối đa, tăng tiềm năng, thiên phú và hoàn nguyên hợp lệ.
- [ ] 08.02 — Tiên cảnh: chọn phòng, thời lượng, nguyên liệu, bắt đầu/hủy/nhận; tích lũy offline.
- [ ] 08.03 — Luyện hóa, tiến hóa, chuyển sinh, phi thăng, phong thần, tu thần; từng điều kiện, hiệu quả, chi phí.
- [ ] 08.04 — Chiến kỹ: học, nâng, chọn; ma trận: chọn, dùng và chuyển; chuyên tinh theo 4 họ quân.
- [ ] 08.05 — Trang bị từng ô, pháp bảo, thay/tháo, so sánh; điều kiện cấp/nghề, đúng bản sao.
- [ ] 08.06 — Phối binh cho thần tiên: chọn ID quân, số quân, giới hạn thống suất, thu hồi/thay đổi; không mất quân.

## 09 — Túi đồ / rèn
Source entry: `inventoryScreen, gameplay-p15.js, d04-runtime.js`.

- [ ] 09.01 — Túi dạng lưới 6×4, phân trang/lọc/tìm; icon/phẩm chất/số lượng; không chữ kỹ thuật.
- [ ] 09.02 — Chi tiết theo từng nhóm, stack/copy, khóa bán, túi đầy; 2036 item hiện khai báo phải đối chiếu registry.
- [ ] 09.03 — Dùng vật phẩm tiêu hao, hồi phục, EXP, vé, rương; đúng nguồn/đích/chi phí, không nhân bản.
- [ ] 09.04 — Cường hóa, tinh luyện, sao, sửa bền, khảm/tháo/ghép ngọc, rèn; đủ/thiếu/giới hạn.
- [ ] 09.05 — 43 bộ ×3 mốc: trang bị đúng, tooltip hiệu lực thật, 18 hiệu ứng offline mới kiểm tra combat.
- [ ] 09.06 — 151 pháp bảo: MP, điều kiện trang bị, tiến hóa, hiệu ứng; 8906 UI và combat khớp.
- [ ] 09.07 — Bán, mua, đổi, chiến lợi phẩm bảo lưu và nhận; loại HOLD/online khỏi lựa chọn mới nhưng giữ tài sản đã có.

## 10 — Binh doanh / thương binh
Source entry: `armyScreen, quoteTrainingOrder, D02/D08`.

- [ ] 10.01 — Đủ 25 binh chủng theo ID, bốn họ; mỗi ảnh đúng binh chủng, không lấy 6 mẫu thay toàn bộ.
- [ ] 10.02 — Chỉ số, tương khắc, điều kiện mở, hình chiêu mộ/Idle/Attack; DIVINE LEGION V3 đối chiếu asset duyệt.
- [ ] 10.03 — Chọn doanh trại, loại quân, số quân, tối đa; dân số/tài nguyên/thời gian huấn luyện.
- [ ] 10.04 — Nhiều hàng đợi, hủy/hoàn thành/thu quân, offline; không nhân bản.
- [ ] 10.05 — Quân dự bị từng thành, cấp phối/thu hồi; quân đang đi không dùng lại.
- [ ] 10.06 — Thương binh: số sống/chết/bị thương, điều trị, hàng đợi, hủy, chi phí, công suất bệnh xá.

## 11 — Thế giới — bản đồ / dã địa
Source entry: `worldScreen, map02-renderer.js, territory-r5.js`.

- [ ] 11.01 — 512×512, kéo/zoom/bản đồ nhỏ/toàn cảnh; đúng tọa độ, hình địa hình, điểm neo, không che nhau.
- [ ] 11.02 — 73 danh thành, 624 Tiên Sơn và mốc nguồn khác; vị trí, tên, cấp, hình, tìm kiếm.
- [ ] 11.03 — Mỗi loại ô đất: hình + cấp + trạng thái; chọn ô đúng, không mở nhầm ô.
- [ ] 11.04 — Trinh sát: đúng quân phòng vệ và trữ lượng; chưa trinh sát không lộ sai số liệu.
- [ ] 11.05 — Đất đã đánh: marker màu + đồng hồ từ raidReadyAt; stock chưa đủ hiển thị riêng; không báo sẵn sàng giả.
- [ ] 11.06 — Đất sẵn sàng/đang bị quân tới/đất ta/địch: phân biệt bằng icon, màu và chú giải ngắn.
- [ ] 11.07 — Lọc tìm đất theo loại/cấp/trạng thái, bao gồm đang hồi phục; kết quả đúng điều kiện.
- [ ] 11.08 — Cướp/chiếm: nút đúng trạng thái, không gửi lệnh trùng; thời điểm hết cooldown tự cập nhật.

## 12 — Xuất chinh — chọn đội / xác nhận
Source entry: `openMilitaryCommand, militaryAction, militaryPreview`.

- [ ] 12.01 — Bấm Xuất chinh/Cướp/Chiếm/PvE: mở cửa sổ chọn người, KHÔNG tự chọn bất kỳ tướng nào.
- [ ] 12.02 — Toàn bộ tướng có ảnh; chọn/bỏ chọn tự do, thấy lý do không đủ điều kiện; không ẩn vì đã/chưa phối quân.
- [ ] 12.03 — Chọn thành xuất phát và thần tiên; kiểm tra tướng rảnh, ở đúng thành, đủ HP/HL, không quản thành/tu luyện.
- [ ] 12.04 — Chọn binh chủng, số quân hoặc dùng quân đã phối; hiển thị nguồn quân rõ, giới hạn theo từng tướng.
- [ ] 12.05 — Chọn nhiều tướng đến giới hạn; xử lý hai nguồn quân theo luật hiện có, không đổi ngầm lựa chọn.
- [ ] 12.06 — Mục tiêu, quân, lương, ETA một chiều, HL, chế độ tự động/chờ lệnh hiển thị icon + số.
- [ ] 12.07 — Xác nhận đúng người và quân đã chọn, hủy không trừ gì, click kép không tạo lệnh trùng; kiểm tra lại commit 33ce2be1.

## 13 — Hành quân / Quân lệnh
Source entry: `g03-ledger.js, g03-armies.js, updateClock`.

- [ ] 13.01 — Đồng hồ ngay trên quân đang đi và mục tiêu: còn bao lâu, hướng đi, tiến độ; tất cả đạo quân, không chỉ đạo được chọn.
- [ ] 13.02 — Chọn bất kỳ đạo quân từ bản đồ/Quân lệnh, tìm vị trí, quay lại đúng mục tiêu.
- [ ] 13.03 — Đến nơi: thông báo nổi + nút Vào chiến đấu; đúng chế độ auto/chờ lệnh.
- [ ] 13.04 — Hồi quân/điều động liên thành: đồng hồ, lộ trình, đích, số quân, lương, tới nơi đúng.
- [ ] 13.05 — Tiếp tế, thiếu lương, thay đường, kẹt đường, đánh chặn, vận tải: thao tác thực tế, không mất quân.
- [ ] 13.06 — Nhiều đạo quân đồng thời, offline/reload, quân lệnh độc lập, không nhảy sai trận.

## 14 — Chiến trường — hình ảnh và điều khiển
Source entry: `fidelityBattlefield, battle-canvas.js, manualBattlePanel`.

- [ ] 14.01 — Bố cục 3×3 mỗi phe, tỷ lệ lính/tướng/địa hình, phân biệt phe và loại quân.
- [ ] 14.02 — Đúng sprite ID, alpha, điểm neo, hướng, đủ lính thực tế; kiểm tra 25 loại, không crop vũ khí.
- [ ] 14.03 — Tướng đang chỉ huy, tiểu đội dự bị, HP/MP, quân số, hiệp, tốc độ, lệnh rõ ràng.
- [ ] 14.04 — Idle, áp sát, đánh, va chạm, bị thương, rút lui, biến mất khi chết; không đứng xa đánh gió.
- [ ] 14.05 — VFX đánh thường: khởi động → tiếp xúc → phản ứng → kết thúc, đúng mục tiêu và thời điểm trừ HP.
- [ ] 14.06 — Pháp bảo/kỹ năng: tụ khí, thi triển, trúng đích, VFX, HP/MP/thương vong đồng bộ; không hiệu ứng giả.
- [ ] 14.07 — Điều khiển: chọn pháp bảo, tối đa 2 lần, chiến thuật, đổi tướng, đấu pháp, auto, rút lui.
- [ ] 14.08 — Trận thường, kỵ binh, cung, khiên, Tiên Sơn, công thành/tường thành, Boss; từng ảnh và video thật.
- [ ] 14.09 — Combat cũ 6bd9651e chỉ sửa bố cục; phải nghiệm thu lại live và replay, không dùng ảnh đứng yên.

## 15 — Chiến đấu — kết quả / luật
Source entry: `combat/product-v13.js, army-battle.js, battle-session-v10.js`.

- [ ] 15.01 — Thứ tự hành động theo tốc độ, đòn đánh thường, công/thủ, HP, sát thương, chí mạng, tương khắc, chuyên tinh.
- [ ] 15.02 — 25×25 cặp tương khắc: đối chiếu bảng nguồn và kiểm tra consumer; test thật từng nhóm.
- [ ] 15.03 — 19 hiệu ứng mới: siegeAttack, cityDefense, shieldPetrify và 8906; xác nhận tác dụng, giới hạn, MP, UI.
- [ ] 15.04 — Đổi tướng, hết quân/HP/MP, hồi phục, hiệu ứng chặn/hủy, ma trận, pháp bảo, kỹ năng.
- [ ] 15.05 — Công thành: HP tường, phá thành, thắng/thua, đồn trú, chiếm đóng/thu hồi.
- [ ] 15.06 — Kết quả: quân sống/chết/thương, vật phẩm, EXP, danh vọng, tài nguyên; không thưởng khi thua nếu luật không cho.
- [ ] 15.07 — Đọc chiến báo khớp từng sự kiện; không sửa combat chỉ vì VFX sai.

## 16 — Lãnh địa / hậu cần
Source entry: `d06-occupation.js, d06-logistics.js, d06-treatment.js`.

- [ ] 16.01 — Chiếm đất, chọn đồn trú, cờ, nối lãnh địa, giới hạn và sản lượng; từ chối đất sai điều kiện.
- [ ] 16.02 — Thành phụ, đổi chủ, bỏ đất, thu quân, quân địch tới, phòng thủ và hậu quả.
- [ ] 16.03 — Tăng viện/tiếp tế/điều trị liên thành, sức tải và lương; xác minh đi/về và biên nhận.
- [ ] 16.04 — Quân dự bị tại thành phụ và điều trị tại đúng thành; xử lý tuyến bị gián đoạn.
- [ ] 16.05 — NPC/diplomacy: đúng quyền sở hữu và nguồn dữ liệu; không phát sinh tính năng online.

## 17 — Thử thách / Tiên Sơn / Endgame
Source entry: `pveScreen, D07, g01-pve-reward.js`.

- [ ] 17.01 — Tiên Sơn: chọn địa điểm/tầng, đội hình, lượt ngày, reset, điều kiện, thưởng lần đầu/lặp.
- [ ] 17.02 — Phong Thần Tháp: từng tầng có HP/MP nối tiếp, lượt, phần thưởng, dừng và nhận đúng.
- [ ] 17.03 — Bất Chu Sơn: 19 đợt/cửa, tuyến, điều kiện, phần thưởng và giới hạn.
- [ ] 17.04 — Boss/chiến dịch/5 bãi nâng cao/27 cứ điểm theo dữ liệu hiệu lực; từng loại mở khóa và thắng/thua.
- [ ] 17.05 — Auto farm và luyện công: tự chọn chỉ trong chế độ auto do người chơi bật; bật/tắt, giới hạn, không mất tài nguyên.
- [ ] 17.06 — Loot G01: nguồn ID, xác suất local rõ trong registry, giới hạn, túi đầy, claim đúng một lần.

## 18 — Khoa kỹ
Source entry: `techScreen, d05-runtime.js`.

- [ ] 18.01 — 19 ngành: icon, cấp, tác dụng, điều kiện, tài nguyên, thời gian, nghiên cứu tối đa.
- [ ] 18.02 — Mỗi ID/level khớp consumer thực tế, không ghi hiệu ứng có mà engine không dùng.
- [ ] 18.03 — Hàng đợi nghiên cứu, hoàn thành/offline, kiểm tra thay đổi chỉ số đúng.

## 19 — Thị trường / đổi vật phẩm
Source entry: `marketScreen, D04/D08`.

- [ ] 19.01 — Giao dịch NPC, tỷ giá, phí, giá và giới hạn; đúng tài nguyên, không mua bán âm.
- [ ] 19.02 — Mua/đổi item, pháp bảo, nguyên liệu thăng quan bằng thẻ/Xu; kiểm tra điều kiện và tồn kho.
- [ ] 19.03 — Mua bán bản sao trang bị, khóa bán, túi đầy, quota theo ngày; giữ quyền đã có.
- [ ] 19.04 — Loại cửa hàng online/VIP/sự kiện hết hiệu lực và mô tả trùng; không tạo tiền tệ mới.

## 20 — Sự kiện / thành tích
Source entry: `eventScreen, D07/D08`.

- [ ] 20.01 — Danh sách hoạt động offline còn hiệu lực, icon, tiến độ, phần thưởng và điều kiện.
- [ ] 20.02 — Danh hiệu, sưu tập, nhiệm vụ ngày/tuần, nhận thưởng một lần và giới hạn.
- [ ] 20.03 — Kiểm tra từng action event legacy còn mở; khóa action online không có consumer hợp lệ.

## 21 — Chiến báo / replay
Source entry: `reportsScreen, showBattleReplay`.

- [ ] 21.01 — Danh sách báo cáo, lọc kết quả, mục tiêu, thời gian, chỉ huy, quân, loot.
- [ ] 21.02 — Mở trận đã đánh; replay từ đội hình trước đòn, phản ứng/casualty đúng từng sự kiện.
- [ ] 21.03 — Hiệp trước/sau, play/pause, tốc độ 1×/2×/4×, kết thúc và đóng; ảnh + video cả trận.
- [ ] 21.04 — Replay giữ đúng ID, HP/MP, phép, thương vong; không dùng snapshot cuối hiệp làm quân biến mất từ đầu.
- [ ] 21.05 — Thông báo trận đến/hoàn tất dẫn đúng báo cáo, không lặp thông báo.

## 22 — Thư tịch / dữ liệu tham khảo
Source entry: `sourceLibraryScreen, mobile-source-catalog.js`.

- [ ] 22.01 — Danh mục nguồn chỉ là tra cứu, không chiếm chỗ chức năng chơi; tên/ID/tìm/lọc/trang.
- [ ] 22.02 — Tách mô tả hiệu lực và dữ liệu lịch sử; không hiện provenance hoặc thông tin kỹ thuật trên màn chơi thường.
- [ ] 22.03 — Đối chiếu D01–D08, 482/25/27/19 và toàn bộ ID vật phẩm; xử lý trùng và HOLD có chứng cứ.

## 23 — Cài đặt / lưu trữ
Source entry: `settingsScreen, store.js`.

- [ ] 23.01 — Âm thanh/VFX/chuyển động, tùy chỉnh HUD, tên, lưu tự động; bật/tắt có tác dụng.
- [ ] 23.02 — Xuất/import save, reload, offline, lỗi lưu và phục hồi, bảo toàn Save v4 cũ.
- [ ] 23.03 — Không quảng cáo online, không nút không hoạt động; thao tác nguy hiểm có xác nhận.

## 24 — Cân bằng / nghiệm thu cuối
Source entry: `actual runtime, one automatic CI, dist/offline.html`.

- [ ] 24.01 — Chơi tài khoản mới từ đầu qua xây, tuyển, trang bị, luyện quân, xuất chinh, thắng và hồi quân.
- [ ] 24.02 — Đối chiếu nhịp đầu–giữa–cuối game bằng tiến trình thật; giữ ×5/×10/×20 trừ khi có bằng chứng mất cân bằng.
- [ ] 24.03 — Kiểm tra từng màn chính ở 1280×720 và 1920×1080; ảnh không tràn/che nút; chữ tối thiểu.
- [ ] 24.04 — Rà các 96 lượt khác blob/305 branch-only theo phụ thuộc; không xóa source/save/asset khi chưa rõ.
- [ ] 24.05 — Chỉ khi toàn bộ mục đã nghiệm thu mới build đúng một HTML offline, checksum, kiểm tra file:// và bàn giao.

## Evidence log
| ID | Status | Exact HEAD | Source / result / evidence |
|---|---|---|---|
| 00.01 | ACCEPTED — PASS (CI240) | 1e286470bbc2279333cf50252df0bf6c3b43ca4f | Artifact 16967069964, 00.01-offline-startup.png and 00.01-receipt.json independently extracted and inspected. Chromium file:// in isolated OS network namespace: only lo interface, no routes, navigator.onLine=false, boot=loaded, 1 document request, 0 network attempts, 0 companion file requests, 0 failed requests, 0 browser errors. 3103 embedded assets; visible crest decoded. HTML 81,222,548 bytes; SHA256 22bf13184f8d7cf79f874ea8dbc90ee084e2864fb677b83105d30fa65029714e matches CI build checksum. No game-code correction required for this row. CI240 overall fails on R2 and WORLD COMMAND; other rows remain unaccepted. |

00.01 follow-up: owner authorized an isolated network-namespace cold boot on the existing CI. Exact standalone HTML is copied to an empty temporary directory; Chromium offline=true, no network interface except loopback, no route, no service worker, record HTTP(S)/WS attempts, companion file requests, decoded startup image, real screenshot and receipt. CI240 receipt now verified; 00.01 ACCEPTED. No changes to game code. 00.02 not started.

| 00.02 | ACCEPTED — owner visual lock + CI242 startupUI PASS | e9578ed931f0462913a301831266404cfb359983 | BEFORE CI240 artifact 16967069964. AFTER CI242 artifact 16971007205: 00.02-startup-1280x720.png, 00.02-startup-1920x1080.png, 00.01-receipt.json. Owner explicitly approved current art at 2026-12-16 06:47 UTC. Both real offline viewports PASS; embedded background, 46px name field, 48px start button, 46px import input, all enabled and center-hit, real file chooser opened/cancelled. 00.01 regression PASS; zero external/local dependency requests or browser errors. HTML SHA256 0adceb6e94c197e3f1c4b6f9e3d509dcae68ed3bdf8e8afbb8925a338d27784d. Original game login screenshot not found; no source parity claim. New-game submission and actual Save import intentionally outside 00.02. CI242 overall FAIL on R2/WORLD COMMAND, unrelated and not accepted. Startup presentation LOCK: preserve background, crest, layout and two actions; reopen only for actual defects or owner request. |

## CI scope policy (owner A, 2026-12-16)
One canonical workflow. Default full on ordinary push/dispatch; explicit `[player 00.03]` push or dispatch mode 00.03 runs existing frozen checks, build/checksum and isolated startup/create gate, uploads only compact receipt; no broad browser suite. Full retains every existing browser test and artifact, plus 00.03 regression; run full at group boundary and final. Scope is evidence only for named row, not whole game PASS. Add future scoped modes only as needed.

| 00.03 | ACCEPTED — scoped CI244 PASS | 5a583c5910e00e6f775a37771f7fd145eba8fa61 | Artifact 16971409503, 00.03-before-create.png and 00.03-after-create.png independently extracted and visually inspected at 1280x720; 00.01-receipt.json verified actual equals expected. Fresh isolated file:// with no network, no injected save. Entered name with surrounding spaces, clicked real start button, saved and displayed Tây Kỳ nghiệm thu. Save v4: food1600 timber1300 stone1150 iron1200 gold950 jade6, population180 morale82 fame0, hero-01 Khương Tử Nha level3, troop-03 Trường Kích Binh source1000 count18, capital level2, 10 initial buildings, 8 items (including source5061/5040), zero reports and empty primary queues; D07 q1 completed by starting housing2/farm1, no reward claimed in expected state. No external or companion requests, errors or failed requests. HTML SHA256 ef7a33ed2da47394e8e40147b0f8f36608fb187408e5459b5f35c206c4ba7fdd. 00.01–00.02 regression PASS. Original live starter grant not verified; local G00 contract accepted. This closes creation, not city art or 00.04 reload. CI scoped skipped full regression deliberately; R2 and WORLD COMMAND previous failures remain. |

CI243 scoped: all starter asset assertions passed through line 22; line 23 failed because persisted tutorialStep is 1, not 0. D07 q1 requires housing 2 and farm 1, already present. Correct test to assert exactly q1 done and no claims; no change to engine, resources or progression. Browser had not started; no runtime artifact. Full browser suite and bulk uploads correctly skipped.

### Construction queue — owner-authorized focused acceptance (2026-12-16)
- **ACCEPTED — focused construction queue / icon UX**, tested runtime HEAD `e37c9fd3b700819a39542a50f94f24b2cfcb9659`, [CI249](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/49749038592), [artifact 16976091141](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/49749038592/artifacts/16976091141). Scoped gate and build PASS; two construction unit tests PASS; Chromium receipt 22 checks PASS. Fixture: capital two actual farm orders and owned satellite farm order (late-game reachability), not a fresh account journey.
- Evidence: `01-construction-open.png`, `02-right-hidden.png`, `03b-quantity-two.png`, `04a-cancel-dialog.png`, `05-instant-preview.png`, `06-complete.png`, `07-satellite-queue.png`, `08-satellite-speedup.png`, `09-satellite-refund.png`, `10-satellite-cancelled.png`, `receipt.json`. Owner decision: instant completion uses low-to-high duration items; manual quantity selector; icon-first with exact item bindings, resource icons and tooltip labels; independent HUD toggles. Verified exact multi-item debit, capital and local refund, unchanged capital stock after local cancellation, no browser exceptions. Previous visual reference: CI247 artifact 16974054743.
- Boundaries: satellite speed-up dialog opened but no local speed-up debit exercised in fixture; hover content verified in source, not separately captured; full-storage cancel remains blocked to avoid losing refunds pending owner policy. Broader satellite management layout remains outside queue scope. No claim of full 02.05/02.06/03.03/05.03 acceptance; those rows have additional requirements. Main player pointer remains **00.04**; 3/138 unchanged.

### City focused UX defect closure (2026-12-16)
- **ACCEPTED — two reported visual defects**: satellite management no longer uses inventory cell layout; vacant governor uses existing heroes WebP raster (assigned governor continues to use hero portrait). Tested runtime HEAD `11d609654136e1de59c90318a2240c8f7ef8ca6b`, [CI250](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/49753626573), [artifact 16977472628](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/49753626573/artifacts/16977472628). Build and 25 Chromium receipt checks PASS; 2 construction unit tests PASS per scoped job. Visually inspected 01-construction-open.png, 07-satellite-queue.png, 10-satellite-cancelled.png at 1280x720. Satellite card spans available panel, six stocks with existing icons, independent local queue, correct local refund and capital stock unchanged. Fixture, not new account. No gameplay or asset edits.
- Remaining boundary: toast stack temporarily overlays lower-left drawer content in capture; defer to HUD review. No new runtime appointment or expanded local economy/transport interactions in this scope. Vacant hero image is a generic category icon, not an assigned hero. No blanket acceptance of 05.02/05.03. Main pointer 00.04 and 3/138 unchanged. Do not reopen these two defects absent regression or owner request.


## Player acceptance resume — 2026-12-17 (owner A)
- **00.04 ACCEPTED — functional evidence**: [CI251](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/49757924703) at `499ab094876aff3b16a370884deb5350a6eb8b42`, artifact 16979013687; [CI257](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/49771809719) at `d2995475d7f53e03c26d171a7fa53ec32e3d5c75`, artifact 16983714925. Actual job-log cityResume receipts: fresh UI account, first quest reward, close tab and reopen same isolated file:// and browser context with fixed clock, all persisted asset/progression fields equal, same realm, no new-account screen, claim preserved, no browser/network/local dependency errors. CI251 before/after screenshot filenames 00.04-before-close.png and 00.04-after-reopen.png from test source; pixels not independently re-opened this turn. CI277 F01 reinforces reload/fallback recovery at a538584f. No repeat test, no new art approval.
- **00.05 PARTIAL**: CI277 F01 12/12 covers store export envelope and corrupted local backup, not actual invalid file import UI. COMPACT06 at CI277 tests real UI export and cancellation of valid import, preserves name/createdAt/version. Remaining only actual invalid input and confirmed import with preserved earned property. Existing isolated player runner adds focused save-import scope; no new workflow or QA infrastructure. Candidate pending receipt; 00.05 remains unchecked.
- **00.06 BLOCKED / scope clarification**: current settings has export/import/save/rename only; new-game form is only shown at startup without a loaded save; eraseLocalSave is a storage helper exercised by F01, not a player reset button. Existing project no-reset/preserve property rule remains. Do not invent or add a destructive campaign reset without explicit policy for backup and overwrite. No acceptance from earlier hero stage named 00.06. No jump to 01.01 until 00.05 and 00.06 resolved or owner permits skip.
- Historical script stage labels differ from checklist: CI253–257 firstConstruction is evidence for 02.05/02.06, 04.05/04.06 and 06.02/06.03; firstHeroEquipment in CI254–257 is evidence for 07.04, 08.01/08.05 and 09.02, not save-import/reset. CI257 log confirms three paid construction orders and exact D07 reward, four earned equipment slots, item conservation, unequip/re-equip and potential preview/cancel/one-point debit. Retain as partial; later hero mechanics changed, art acceptance remains paused.
- CI244–277 run metadata reviewed: success 244,247–251,253–257,263–264,270–271,273–277; failed 245–246,252,259–262,266,269,272; cancelled 258,265,267–268. Failed/cancelled runs are not acceptance. CI249/250 existing city focused decisions remain valid; CI277 full current technical receipt supersedes older technical failures only. CI277 COMPACT06 traverses all 13 views; WORLD COMMAND shared shell 13 icons, real order/arrival/auto/reload; G00 earned tutorial through chapter II, G03 multiarmy; F01, quest navigation, hero, inventory, city and VFX gates pass. These are evidence candidates for groups 01–24, not blanket acceptance of every action, source ID or subjective art. No full per-row evidence audit beyond current scope claimed. 4/138 accepted; all other rows remain open unless existing exact evidence and owner rules support later closure.


### 2026-12-17 — Save and startup continuation
- **00.05 ACCEPTED**: [CI278](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50017436118), exact HEAD `42fbe310af49f321a4cb10701e2cfe9e69ee8ce7`, artifact 17098017623. Eight real offline UI checks PASS: earned Save v4 export, invalid JSON rejected, confirmation identifies old account, no overwrite before confirm, confirmed import restores exact earned property/progress, account visible, zero browser/network/local/failed requests. CI277 F01 and COMPACT06 cover cancel and recovery. Screenshot pixels not independently opened this turn.
- **00.06 FIXED candidate; not accepted**: owner authorizes safe new campaign, not a second game or destructive reset. Existing IndexedDB transaction adds a unique independent archive and commits new canonical Save v4 together; failure blocks transition. No erase or overwrite of old archives; all archives downloadable as standard JSON through settings and recoverable by existing import. Browser storage remains device/path-specific; export externally for durability. Archive >5 MB blocked (existing import limit). No change to initial grants, economy, hero mechanics or schema. Existing frozen store guard updated only to pin exact authorized blob. Scoped save-reset checks cancel, failed archive, create, reload, download and restore. 01.01 stays pending until 00.06 passes. 5/138 accepted.

- CI279 [FAIL](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50018963011), exact `37bdf70eb51e2d37545e5c4c8a948e9a52fa642e`, artifact 17099641612 downloaded and inspected (00.06-confirm.png, 00.06-backup-failed.png, 00.01-receipt.json). Build/checksum PASS; three checks passed (explicit old/new confirmation, cancellation preserves entire old Save, injected archive failure preserves entire old Save). New active name reached but Python raised KeyError questClaims at fresh-state check; questClaims is lazily created by first claim in engine.js. Correct oracle to read absent optional map as empty, not change gameplay/storage. Remaining reload/download/recovery checks did not execute. Confirmation capture was dark during entry transition; disable screenshot animations for modal captures only. No 00.06 acceptance yet; 5/138 and HUD pending. Scoped retry only, no new workflow.


### 2026-12-17 — Startup lock and HUD resume
- **00.06 ACCEPTED / GROUP 00 LOCKED**: [CI280 PASS](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50020011045), exact `5ffdf0b5085e8eb9315e6e49bd3315b518b5f243`, artifact 17099134897 independently downloaded. JSON receipt 9/9 checks PASS, zero errors/network/local/failed requests, Save v4; downloaded archive equals entire old campaign; ordinary import restores earned property and progression. Inspected confirmation and archive PNGs at 1280x720. HTML 90,139,376 B, SHA-256 a264c62ec7c325108027460ef41f20744563b50b5ae2551f3550256ece5fdcc1 from receipt/log. No new owner art approval; no reopen absent actual regression. Archive remains browser-local, external JSON recommended.
- **01.01 ACCEPTED (functional, existing visuals retained)**: [CI277](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/49975924234) at a538584f0bf760be16eb572c1b401c214e789784, COMPACT06 artifact 17081541549 independently downloaded; inspected bottom navigation of all 13 view PNGs, correct semantic icons, Vietnamese labels, distinct selected background and bottom gold highlight; receipt 13 views, zero errors, roundtrips army/heroes, pve, tech, library, quests, market, settings, reports, inventory, events, city and world. WORLD COMMAND artifact 17081622605 confirms 13 shared shell icons and font. Current changes since CI277 limited to save reset and scoped runner, not NAV. Source syncNavigation sets one active class and aria-current. No redesign, no rerun.
- **01.02 PARTIAL**: COMPACT06 city screenshot displays all six resource stocks (five ordinary + jade), population/capacity. Source syncResourceValues uses exact formatted stock and gross rate; g04 economy panel binds gross, recurring, net, storage and population. CI257 earned construction receipt and CI277 G04 engine flow evidence retained. No current combined live tooltip/engine number receipt. Add only focused 01.02 existing player runner scope; compare saved state against actual engine read-only oracle and DOM, including real hover. No gameplay/UI change without confirmed defect.
- **01.03–01.06 OPEN**: WORLD COMMAND confirms real battle notice and arrival entry, G03 operations and COMPACT06 roundtrips/modal Escape; no blanket closure. Generic showToast emits text only; construction/training notification click routing not yet evidenced. Source and technical text observed in settings, reserve 01.06 review for its turn. 7/138, pointer 01.02. No new QA infrastructure or full suite.


### HUD functional closure — 2026-12-17
- **01.02 ACCEPTED**: [CI281 PASS](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50024154387) exact `2c78f7c4127cc5469c1c1bcb6e0010533c30acde` artifact 17102026016. 21/21 checks; six resource tooltip stocks and displayed gross rates, exact engine gross/recurring/net attributes and stock/capacity in economy table, population 180/3874, Save v4, zero browser/network errors. Gross tooltip intentionally uses existing formatNumber rounding, detailed economy retains precision. No independent screenshot pixel review this turn; log receipt sufficient for numeric functional row.
- **01.03 FIXED candidate**: existing generic toast had no action. Derive links from actual construction level transition and training completion, not message parsing. Capital routes to plot or reserve roster; satellite routes to existing city drawer controls; arrival retains existing WORLD COMMAND battle notice and F3. No new gameplay transaction; links expire and can receive keyboard focus. Scoped actual construction/training UI journey only; satellite and instant paths source-reviewed, not yet proven by scoped receipt. Do not close until CI. 8/138 accepted.
- **01.04 evidence retained**: CI277 G03 and WORLD COMMAND PASS, real arrival notice with explicit entry, retained focus/draft; existing operations center routes and army status, recall remain unchanged. Sequential closure after 01.03, confirm exact remaining conditions first.
- **01.05/01.06 partial**: CI277 COMPACT06 13 views and WORLD COMMAND Escape/no debit, focus retained. Remove visible source/provenance diagnostics from Settings only (all underlying source records unchanged); keep Save, device and offline limitations. No blanket art approval, no broad QA, no new workflow. Settings simplification and completion notice visuals pending runtime.


### FINAL HUD ACCEPTANCE — 2026-12-17
- **01.03 ACCEPTED functional capital flow**: [CI282 PASS](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50025305388) at `29855bafb7e51de32ea3d021412647fae35a865e`, artifact 17102336662 downloaded, all three 1280x720 PNGs visually inspected. Actual Thanh Long Lâm completion opens plot inspector; Trường Kích Binh +1 opens matching reserve roster (19 total); exact before/after Save equality and no errors/network. Army arrival/entry already verified WORLD COMMAND CI277. Satellite/instant completion link source exists; reserve individual satellite/instant receipts for their own rows (no claim they were tested here).
- **01.04 PARTIAL**: CI277 G03 chromium actual two-army panel and map hit testing PASS; OPS CHROMIUM 5/5 (global city trigger, construction/two armies, manual arrival waits, enter/leave/reenter, single settlement/report); WORLD COMMAND 13 shared icons, arrival explicit entry, focus/draft retained. Existing g03-multi-army.mjs verifies recall route cell, no instant credit, conservation and no combat receipt; UI opsRecall directly calls versioned recallArmy. Need actual recall click/countdown evidence outside world before full row closure. Do not repeat passed arrival or settlement tests.
- **01.05/01.06 FIXED candidate**: CI282 screenshots show stale passive toast stack obscures upper-right controls/army title, visible Build revision and quote D08/VFX combat wording. Replace passive toast instead of stacking, preserve actionable completion up to two, add accessible dismiss, clear passive overlays on link activation, keep keyboard access. Hide build revision display (token remains embedded), simplify technical copy in existing Settings and reserve roster while retaining actual data and advisory distinction. COMPACT06 modal Escape/cancel/navigation and WORLD COMMAND draft retention reused; new scoped CI replays only changed completion interaction and verifies keyboard/dismiss visibility, old stack removal and visible text. No art or engine changes. 9/138 accepted; 01.04–01.06 remain open until remaining evidence. No transition to 02 yet.

- Scoped HUD receipt additionally uses the existing G03 two-armies fixture already generated by the frozen gate, in a separate isolated offline browser context, only for the missing 01.04 recall click from Settings, visible army count/countdown, RETURNING phase, no instant reserve credit or combat receipt, Save v4 and Escape. Prior arrival and battle settlement tests are not replayed. No new workflow or fixture generator.


### HUD LOCK & INNER CITY RESUME — 2026-12-17
- **01.04–01.06 ACCEPTED / GROUP 01 LOCKED (shared shell scope)**: [CI283 PASS](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50028669459) exact `354838bd4650316aa097603caf53c49a249ce938`, artifact 17102769040 independently downloaded. 18/18 checks (11 completion/overlay/copy, 7 global recall), Save v4. Isolated existing G03 fixture: two orders in Settings, visible countdown, army-2 RETURNING after actual recall, no instant reserve credit or battle receipt, Escape closes overlay. CI277 OPS/G03/WORLD COMMAND supply prior arrival/entry/return settlement evidence; COMPACT06 and CI281 cover shared navigation/modal/tooltip. Inspected CI283 training notice, reserve roster, and recall-after PNGs at 1280x720: old passive toast cleared, dismiss visible, build label hidden, copy clearer, returning phase and time visible. Scope is shared functional UI, not subjective commercial art or exhaustive copy review in every workspace; those remain in each later row. No new game/Save regression implied; no repeat of groups 00/01. HTML 90,140,968 B, SHA-256 ff14c9742a1eb05dc45af95de7de91b025069dcf949a5812fe002f88afd8e33d from CI.
- **02.01 PARTIAL / FIXED candidate**: reuse CI277 city artifact 17082275349 downloaded; perf audit PASS, inner 28/28 center hits (93/93 across all districts), screenshot p01-inner.png shows approved R6 art, citadel and wall, 28 plots, separate control panel. Existing CITY01_FINAL_LOCK explicitly identifies missing successful drag receipt; CI277 cityDrag before [0,0], after [0,0] despite zoom and center click hit. Source desktop detail world width max(940px,100%) can fit without actual horizontal pan. Owner requested existing camera function acceptance; adjust only explicit non-overview desktop zoom world width to at least 125% (and corresponding height) so the existing scroll/drag/center handlers have real range. Default overview, art, plot coordinates, data and gameplay remain unchanged. Scoped camera check captures actual overview/zoom/drag/center/restore and no Save mutation. Not accepted until runtime verifies. No reopening city art.
- **02.02 onward evidence retained, not prematurely accepted**: CI277 audit 27 unique catalogue IDs, 27 function panels, groups 1 capital/14 economy/8 military/4 immortal; 28 inner I/28 inner II/37 outer. Actual GVS construction transition building→built, i10 level 2, queue and economy evidence. No original playable source parity or duplicate removal claimed. Continue ordered after 02.01, use CI244–257 construction receipts and existing city locks rather than repeat. 12/138 accepted, 02.01 current.


### FINAL INNER CITY LOCK — 2026-12-18
- **02.01 ACCEPTED**: [CI285 PASS](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50097590779), exact HEAD `1ab3aea16416db548b5f899aa5f6981946f0a17a`, [artifact 17135538747](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50097590779/artifacts/17135538747). ZIP independently hashed b4844cf53899b7ce268e0fe538f48026051f1f75868380d707c9d298285b7beb. Eight checks: stable idle baseline, 1015.406px overview to 1286.219px zoom, horizontal range 136px, real drag scroll 68→116, center 68, overview restored, no changed Save paths, clean isolated file://. Four camera PNGs reviewed in previous session. CI277 exact a538584f 28/28 inner-I hit targets, accepted R6 art; no repeat camera.
- **02.02 ACCEPTED for current canonical catalogue, not original live parity**: CI277 audit artifact 17082275349 27/27 unique IDs and panels, 27/27 decoded genuine images. Cross-check bundled Mobile snapshot 5d78c226cb: all 21 rows mapped once: 9 farm, 10 lumber, 11 quarry, 12 foundryfield, 13 government, 15 housing, 16 market, 17 hostel, 19 altar, 20 academy, 21 foundry, 22 workshop, 23 barracks, 24 skirmisher, 25 training, 26 stable, 27 caravan, 28 watch, 29 embassy, 30 wall, 200 clinic. Six additional offline IDs citadel, granary, storehouse, manor, grove, mine have no direct Mobile ID in this snapshot. Preserve all 27 runtime IDs and existing property. Explicit 04.01–04.03 owns lumber/grove and quarry/mine duplicate production resolution; no removal or migration authorized here. Source snapshot not a complete playable client; do not infer original parity.
- **02.03 ACCEPTED (inner I)**: CI277 28/28 hit targets; actual GVS building→built and progress FX with no false pending effect; CI285 demolition returns b-housing to empty foundation. All inner-I plots unlocked by existing cityPlotUnlocked rule; later land locks in 03/04, not a missing inner-I state. R6 remains locked.
- **02.04 PARTIAL**: 27 actual inspector openings and images CI277; shared p3BuildingQuote/quoteCityPlot/quoteBuilding source reviewed, same canonical cost and timer rules as engine. No complete per-ID numerical DOM receipt. CI257 exact grove/mine/foundryfield cost and timer; CI249 and CI277 upgrade evidence retained.
- **02.05 PARTIAL**: CI249 22 checks queue/speedup/refund, CI257 paid 3 actual builds and natural completion, CI277 GVS and district upgrade i10 to level 2; catalogue statuses Tối đa, Chưa mở, Thiếu vật tư, Có thể xây/nâng captured. Remaining verify disabled/available controls against exact current quote (not repeat successful transactions). Capacity 3–5 unchanged.
- **02.06 ACCEPTED (inner I)**: CI285 8/8 actual confirmation cancel then demolition b-housing level 2→0, no refund, unchanged resources/items/heroes/army/queues/other levels, empty foundation, Save v4 and clean runtime. CI249/257 cancellation receipts (immediate 80% refund, scaled by remaining duration, no duplicate grants) retained. Full storage denial is intentional; additional satellite cases remain in their own rows. No repeat demolition or cancellation.
- **02.07 PARTIAL**: all 27 P01_BUILDING_DESTINATION entries and cityUseBuilding handler present; 27 panel clicks in CI277 do not prove actual destination clicks. Need one scoped exact-head navigation/quote receipt. No claim of all 27 routes executed. Local Chromium file:// load blocked by environment administrator; no local runtime result. Group 02 OPEN, 4/7 accepted, total 16/138. Do not advance group 03 until remaining gates pass. No gameplay, art, source IDs or Save changes.

- **CI286 exact-scope recovery (2026-12-18)**: [CI286 PASS](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50180024160), exact executable HEAD `42044b775e551dd27c2de0b4fb9f15b7b5d7611a`, [artifact 17173798725](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50180024160/artifacts/17173798725) (8,210,961 B; available; ZIP/images not independently inspected in this session). Generic step name PLAYER 00.01 is misleading: job log explicitly reports scope city-inner-lock; receipt scope 02.04/02.05/02.07 and innerCityLock PASS. 54 quotes (27 fresh + 27 prepared built), exact costs/duration/name and enabled/locked/affordable/max controls; 27 distinct destination clicks PASS, unchanged property/queues/levels/Save v4, no errors or network attempts. Prepared 27-built fixture is route reachability, not earned progression. **02.05 ACCEPTED** using CI249/257/277 actual paid builds, completion, queue, upgrade and CI286 exact controls. **02.07 ACCEPTED** actual destination and tab checks, including workshop blueprint 4906. **02.04 remains PARTIAL**: explicit displayed level and image review not independently verified from the available receipt; prior inspector evidence remains valid but new PNGs not reviewed. No new CI or repeated runtime; 18/138, group 02 remains OPEN at 02.04. No gameplay or art change.


### FINAL INNER CITY ACCEPTANCE — 2026-12-18
- **02.04 ACCEPTED / GROUP 02 LOCKED (7/7 scoped functional rows)**: [CI286](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50180024160) exact executable `42044b775e551dd27c2de0b4fb9f15b7b5d7611a`; artifact 17173798725 independently downloaded (8,210,961 bytes; SHA-256 `c159255ad8446016ff809b1ddd7f62238d6d95985b0e43a5255f3c4da42f0ad2` matches GitHub). Exact receipt and oracle cross-check: 54/54 fresh/built catalogue selections match name assertion, displayed costs, duration assertion (except maxed), and enabled/locked/affordable/max controls; 27/27 destination clicks; Save v4; zero recorded browser/network errors. Expected levels in JSON are oracle values, not independent DOM-level assertions. Reviewed 1280x720 `02.04-fresh-quote.png`: Chuồng ngựa Cấp 0/30, correct raster, 600/800/400/550, 1 phút 40 giây, requires Ruộng lúa cấp 5, disabled construction. Reused [CI277 city artifact](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/49975924234/artifacts/17082275349), exact `a538584f0bf760be16eb572c1b401c214e789784`, independently downloaded 38,343,955 bytes, SHA-256 `8de222e4bb025b7de997824c9aef7dcb2414c8fc8a45b5cefdfe6f759144e12a` matches GitHub; runtime audit confirms 27 unique catalogue IDs, 27 decoded eager images, 27 matching inspector function panels. Reviewed `city174-catalog.png` with Cấp 30/30, Cấp 1/30 and Chưa xây states and real raster assets; `p01-inner2-upgraded.png` shows actual Nhà dân plot i10 cấp 2 → 3 quote after upgrade (receipt level 2, Save 4). CI277→CI286 diff contains no art files; confirmed exact unchanged catalogue and selected inspector templates, per-ID artwork mapping, and plot-level display bindings. CI286 tree contains 27 distinct WebP Git blobs, one per canonical building ID; shared UI displays selected ID's state.levels or actual plotRecord.level and resolves image using same building ID. CI286→current 8cc9457f has no game runtime changes. Combined source/receipt/visual sample supports functional closure; no claim of 54 per-ID screenshot or observed-level DOM assertions, exhaustive subjective art review or original live parity. R6 remains locked; no new build, CI or gameplay changes. 19/138 accepted. Earlier PARTIAL entries above are historical.
- **03.01 PARTIAL / ACTIVE**: reuse CI277 `p01Plots.inner2=28`, `p01PlotHits.inner2=28/28 center and usable`, 56 distinct inner parcel IDs, separate ground and actual tab navigation; reviewed `p01-inner2-inspector.png` and `p01-inner2-upgraded.png`. Fixture citadel 30 proves all-open, not low-level gating. Current `engine.js`: i10–i37 page II, required citadel levels 3–30 (`id suffix - 7`), exactly one extra parcel per level, `innerLandCapacity=28+clamp(citadel-2,0,28)`; page-I land remains open. UI reads canonical cityPlotUnlocked/page counts; no proof yet of fresh level 2 all-locked, boundary unlock transitions, or actual locked inspector behavior. Next: verify only missing page-II boundary/locked UI evidence, reuse existing 28 hits and upgrade evidence. 03.02–03.04 not closed; no new design or game CI in this receipt-only turn.

### INNER CITY II FINAL LOCK — 2026-12-18
- **CI289 FAIL before Chromium**: housing 2→3 requires government 2 in D08; fixture corrected only in 5e199dee. No runtime evidence from CI289.
- **CI290 partial runtime evidence**: exact `5e199dee92a5168bc794fd7511876661184dbdba`, [run](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50213931948), [artifact 17189993092](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50213931948/artifacts/17189993092), 6,286,579 B independently downloaded, SHA-256 `a99f1154a37ba7d4d6736d840fe45e66c193e74f3a612264f651256132de9efe` matches GitHub. Offline loopback only, HTML 90,141,245 B, SHA-256 df78b6d1519186115db94de36087e70c2c3015527044bd552370de6406deb472, 21 assertions passed before pending-reload equality failure; no runtime/network/local dependency errors. Overall FAIL, not a full gate PASS.
- **03.01 ACCEPTED**: actual fresh citadel 2; prepared 3/29/30 reachability fixtures, all 28 exact page-II IDs per level with 0/1/27/28 opened, all page-I lots remain open; locked inspectors i10/i11/i37 deny build and show correct required level. Three 1280×720 boundary PNGs inspected; CI277 28/28 pointer hits retained. No claim these prepared levels were earned.
- **03.02 ACCEPTED for functional separate-plot behavior**: CI290 actual UI allows repeatable housing and excludes existing unique government, starts extra i10 level 1 without changing primary, independently queues primary housing level 3. CI277 real engine/clock constructed six district plots including duplicate housing i10/i18, market and storehouse; prior real GVS UI upgraded i10 to level 2 (Save v4), inspected upgraded PNG. Canonical CITY_REPEATABLE/quoteCityPlot unchanged; no claim CI290 simultaneous jobs completed (blocked at reload). Completion/persistence of these two orders remains 03.04 evidence. No exhaustive matrix of all repeatables claimed.
- **03.03 ACCEPTED**: CI290 actual two concurrent housing jobs (i10 65s and primary 398s), timer on correct lot on each page, actual queue jumps I→II and II→I retain two orders and exact selected target; both 1280×720 queue PNGs inspected. Existing CI277 actual progress/completion evidence retained. No new art; no recheck of passed queue jumps needed.
- **03.04 FAIL / ACTIVE**: full pending-save comparison after reload failed, first failing assertion after the 21 passes. CI290 did not record before/after values, so no claim of property loss, queue loss or diagnosed engine bug. Scope retry only pending/completed reload and completion, recreates the two real orders for continuity; records exact changed keys, snapshots, timestamps, actual restored HUD/lot timers and failure PNG from fixture. Strict equality retained; no gameplay or storage modification without evidence. Group 03 OPEN, 22/138 accepted. No transition to 04.

### FINAL INNER CITY II SAVE CLOSURE — 2026-12-18
- **03.04 ACCEPTED / GROUP 03 LOCKED (4/4 scoped functional rows)**: [CI291 PASS](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50216989735), exact runtime `e1f9f8c7dfb13e4d963f5b86625a7245ac27f7d4`, scope `03.02/03.04-resume`, 16/16 assertions; [artifact 17191154484](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50216989735/artifacts/17191154484) independently downloaded 4,704,868 B, SHA-256 `0147334f5a371c68fad23b6f7b2106c3d991d8fe3c338222712f8859fffeaccb` matches GitHub. HTML 90,141,245 B, SHA-256 `abc9203669cebd87d83f23cf0f45bbc86539c0a9ce733c2c2ad99237ca2ad276` from CI. Isolated file://, loopback only, zero errors/network/local dependencies/failed requests. Independently compared `03.04-pending-reload-diff.json`: all nine keys exactly equal (version, levels, cityPlots, cityPrimarySites, resources, items, heroes, army, queues), changedKeys=[]; frozen clock and lastTickAt both 1797400000000. Actual paid housing orders i10 level 1 (65s) and b-housing level 3 (398s) restored exactly with start/finish timestamps and costs; both HUD jobs and respective lot timers verified. Natural completion via test clock, both independent placements preserved; completed reload changedKeys=[] for version/levels/plots/primary sites/queues; actual i10 built/typed housing. Inspected four 1280×720 PNGs: pending-before/after reload, independent housing, completed-after reload. Prepared citadel 30 fixture only in CI291; actual click/payment/completion, not earned citadel progression. CI290 mismatch did not recur; root cause not established because earlier diff absent. No game/store/engine patch or claim of root-cause fix; do not repeat unless real regression. CI290 retained for 03.01–03.03. Earlier FAIL is historical. 23/138 accepted; group 03 locked, R6 unchanged.
- **04.01 ACTIVE / initial source review only**: canonical engine CITY_PLOT_TYPES.outer lists lumber, quarry, farm, grove, mine, foundryfield (6 types; 37 lot limit). Catalog pairs lumber/Phong Mộc Trường and grove/Thanh Long Lâm both timber; quarry/Thạch Tủy Phường and mine/Địa Mạch Khoáng both stone; farm/Ngũ Cốc Viên food, foundryfield/Xích Kim Quặng iron. Retained bundled Mobile snapshot 5d78c226cb mapping from 02.02: 9 farm, 10 lumber, 11 quarry, 12 foundryfield; grove/mine offline additions with no direct source ID in that snapshot. Shared output resource alone does not prove functional equivalence or safe removal. Compare source rows, D08 levels/costs/dependencies, actual capitalIndustry/production consumer, labor, queue and Save v4 compatibility before consolidation. Preserve all existing IDs, levels, property, source evidence and locked art; no migration/deletion/economy changes in this handoff. Group 04 0/6; next 04.01. No new CI.

### TOTAL OUTER CITY CANONICALIZATION — 2026-12-18
- **04.01 ACCEPTED (captured-source reconciliation, not original live parity)**: `research/live-client/database/buildings.json` public help lists Ruộng, Trại gỗ, Mỏ đá, Mỏ đồng; retained Mobile snapshot 5d78c226cb maps 9 farm, 10 lumber, 11 quarry, 12 foundryfield; grove/mine offline additions. Compared 180 D08 rows (30 each); both timber/stone pairs differ at 30/30 levels in raw production, labor demand, cost and duration. Level 1 lumber 35/15/65s, grove 80/25/55s, quarry 35/15/70s, mine 75/25/60s; level 30 outputs 4093/14071/4093/13191. `p03-logistics.js` INDUSTRIES contains all six independent profiles; `d05-runtime.js` laborAllocationQuote sums each profile's D08 effect with its own labor factor and morale; productionPerHour applies canonical multiplier. Satellite consumers also preserve separate IDs and labor policies. D07 c1-q2 requires grove/mine/foundryfield, D08 wall levels 1–30 require mine. Grove/mine are repeatable while lumber/quarry are unique. Thus same output resource is not duplicate function or safe ID alias. No one-for-one ID migration or deletion authorized under property/economy preservation. Live full client remains unverified.
- **04.02 PARTIAL / 04.03 pending runtime**: canonicalize the existing empty/unreserved capital outer-lot choice presentation into four resource families (food/timber/stone/iron), retain separate selectable D08 profiles, show actual base level-1 rate and labor. No change to inner city, directory, engine, labor allocation, quests, data, asset, queue, save schema, existing property IDs or eligibility. Existing built/pending lots retain original inspector. This is non-destructive functional grouping, not removal of six profiles; literal removal would require owner-authorized economy/progression change and compatibility mapping. Single existing scoped CI `city-outer-canonical` checks four group headings and all eligible profile actions, exact prepared legacy six-profile state and real pending grove order before/after reload; no replay 00–03. Until runtime receipt/PNG inspected, 04.02–04.03 remain open. No new production data or art.

### OUTER CITY FINAL ACCEPTANCE — 2026-12-18
- **04.02–04.03 ACCEPTED (non-destructive grouping and prepared Save v4 scope)**: [CI292](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50223029540) exact `8d1ceb1e1f9961d6430b1b530bb6b91323045780` failed at HUD interception after nine successful assertions (fresh four families, all six profile base rate/labor, initial property and farm route). [CI293 PASS](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50254599840), exact `fa3a731a90b4a9bb064f9401b6a214f15e702beb`, scope 04.02/04.03-resume, 15/15 checks. [Artifact 17207252804](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50254599840/artifacts/17207252804), 4,250,638 B; independently downloaded and SHA-256 verified `ab897aa615fdee47c91ffe1ece2c83349b56402cec418762027527d08209ed99`. HTML 90,141,809 B, SHA-256 `0f300aced3479e6278aa84838c0c3d285705e70eeecd4a52d693e97e692b3fb7` from receipt/log. Inspected five original 1280x720 PNGs: expanded HUD blocks b-lumber (hit receipt lotHit=false, queueHit=true); actual existing hammer toggle hides body, lumber selected at level 2 with upgrade quote, queue counter 1/5 remains. Remaining five original profile routes and displayed levels pass; farm route retained CI292. Empty lot groups four resources and excludes duplicate unique lumber/quarry choices while retaining farm/grove/mine/foundryfield. Inspected food and copper screenshots. Reopen HUD and real queue identity click restores grove inspector and exact timer. Prepared six primary level-2 profiles plus extra mine; paid grove 2→3 queue duration 337000 ms, original timestamps and costs retained. Independently compared all eight recorded property keys against fixture and before/after reload (equal); runtime reports changedKeys=[] for entire state at fixed clock. No errors/network/local dependencies/failed requests. No game/UI change in fa3a731; existing toggle resolves reachability, expanded overlay still covers lots by design. No claim of exhaustive historical Save compatibility, earned citadel progression, or observed time-based production; 04.04–04.06 remain open. Owner explicitly requires six distinct D08 IDs preserved, not literal ID deletion. Earlier PARTIAL superseded. 26/138 accepted; group 04 3/6; pointer 04.04. Do not replay 00–03 or 04.02–04.03 absent regression.

### OUTER CITY FINAL LOCK — 2026-12-18
- **CI294 PASS**: [run 50269523405](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50269523405), exact `c3c582d9bc2ce9ef421cf03045e655c76df75002`, scope 04.04–04.06, 78/78 checks (6 land, 60 construction, 11 economy, 1 clean offline). [Artifact 17213828505](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50269523405/artifacts/17213828505), 13,662,033 B, independently downloaded and SHA-256 verified `e66a1b43eca988b350dd2723e9bca801d0a0f55b8639ca85d7743abe518f17e2`. Independently parsed receipt; inspected all 16 original 1280x720 PNGs through contact sheets/full economy view. HTML 90,141,809 B, SHA-256 `9574a21ec7fe9ce0860ac4b8d2ab0d46e706272588ad589d82499a6dbae5476a` from receipt/log. Zero errors/network/local dependencies/failed requests; loopback only.
- **04.04 ACCEPTED**: actual fresh citadel 2, prepared levels 29 and 30, exact 37 unique plot ID/unlock sets at all three boundaries, opened 9/36/37. Locked inspectors at o4 and o31 deny construction and display citadel requirement; three boundary PNGs inspected. CI277 37 outer plot hit evidence retained. Not earned progression through all 30 levels.
- **04.05 ACCEPTED (functional)**: CI257 exact `d2995475d7f53e03c26d171a7fa53ec32e3d5c75` paid grove/mine/foundryfield level-1 completion retained; CI294 nine new real orders (farm/lumber/quarry levels 1 and 2; grove/mine/foundryfield level 2), exact engine quote, debit, duration and natural completion, all six displayed level 2 and six actual confirmed demolitions without refund or other level/item/queue change, all six foundation states restored. Twelve built/demolished PNGs reviewed; correct distinct building raster, resource cost icons and output destination labels. CI293 prior four-family resource icons/base +/hour/labor and six-profile route receipts retained. Prepared high-level prerequisites and funded accounts, not earned progression. No exhaustive per-level art or subjective commercial review. Existing completion notifications remain visible briefly even after demolition; no false resource mutation shown, no redesign.
- **04.06 ACCEPTED (capital scope)**: CI294 isolated 9h offline load at fixed clock, actual resources match engine settlement, elapsed 28,800s capped, timber exactly 509,632/509,632 and all other stocks within caps, same-time reload stock equality, Save v4 and plot/level equality; actual six gross/recurring/net DOM attributes equal engine oracle. Economy screenshot inspected. CI277 P03 AUTO/PRIORITY/MANUAL conservation and actual policy output/save persistence evidence retained. Prepared max-level fixture only, not typical income/balance forecast; exact engine comparison is integration evidence, not independent proof of economic design. City management policy transactions and satellites remain group 05; no full original live parity claim.
- **GROUP 04 LOCKED (6/6 scoped functional)**: 29/138 accepted, current 05.01 (population, labor, tax, morale, salary and actual policy changes). No repeat of 00–04 absent regression. All six D08 profiles, Save v4, economy and R6 art preserved; no new gameplay/UI change or additional CI for this evidence-only closure.

### CITY MANAGEMENT CONTINUATION — 2026-12-18
- **05.01 ACCEPTED (capital policy scope)**: [CI295](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50280625537) exact `eb726aabaf4fd4d099c876af8b44f4d9a6064448` overall FAIL, but 63/63 economy assertions and explicit economyStatus=PASS, 12 actual UI policy/debit transactions, six gross/recurring/net rows per scenario, one-hour actual offline settlement. [Artifact 17218938073](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50280625537/artifacts/17218938073), 2,864,904 B, independently downloaded SHA-256 `00bfa029b1a7a72b3c68cd3e587de52a852b113dab2e20fdb1f0acefa4a601a9` verified, six task PNGs inspected. Prepared funded fixture, not earned progression. Tax 20/35/10 actual; gold gross 844.8849879/884.8849879/814.8849879; morale per hour 0/-.09/+.06. Labor 0/100 and MANUAL/AUTO, preview no Save change, add population +10, blessing +5, discipline -1, relief +10 and +1, daily levy +102 gold/-2 morale blocked second time, pay exactly 20 arrears, real one-hour stock/population/morale/salary equals engine. CI277/281/294 retained. No rerun 05.01.
- **05.02 PARTIAL**: CI295 four assertions PASS: remote hero excluded capital, reason shown, actual satellite appointment and local-only rate, no property change. Failure after appointment because Playwright .satellite-governor locator('summary') matched two summaries (nested rules); screenshot confirms appointed hero, panel collapsed. Fix exact direct-child summary selector, resume remote route/dismissal only (appointment is necessary precondition), not gameplay. CI277 actual capital appointment/dismissal retained. 05.03–05.04 targeted local city upgrade/farm/independent stock and policy/cooldown/NPC/local trade follow; CI250 local cancellation already accepted, no replay. These rows remain pending runtime. Capital and local fixtures intentionally prepared; no earned capture claim.
- **05.05 SOURCE RECONCILIATION / HOLD**: D04_05_ITEM_CONSUMER_DESIGN.json and D04_08_R3_CONTINUATION_EQUIPMENT_CONSUMERS_FINAL.json explicitly contain 19 IDs 4551–4569; R4 D04_08_R4_LEGACY_CONSUMER_ECONOMY_VALIDATION.json 4567 world.randomSpell runtimeActivation=false. Legacy progression theurgy 18 records 4551–4568, strategic-v6.js 17 mapped. 4567 random eligible spell: source verified description, R3 local pool 4551–4566, R4 describes eligible 18 non-self spells (pool conflict); no runtime rule, not selectable, no consumer enabled. 4569 source Phá Ma: remove active Cấm Ma only; itemUseRule dispelStrategicCurse removes existing unexpired 4568, consumes one item, rejects no active seal. Current engine branch has no explicit caster Dao Phap threshold or 2h cooldown required by R3 design; no claim parity. R3 local design vs legacy adapter: 4551 enemy production -1% vs own +5%; 4552 enemy idle population -1% vs own growth +1%; 4553 enemy unrest +1 vs morale -1; 4554 enemy support -1 vs own morale +1; 4555 enemy wall durability -5% vs own defense +5%; 4556 enemy resident hero loyalty -3 vs own city loyalty +3; 4557 enemy troops -1% mapped, scope still requires verification; 4558 enemy march speed -5% mapped; 4559 enemy scout success -10% vs own antiScout +10%; 4560 enemy scouting disabled vs intel report; 4561 enemy new truce disabled vs own peace; 4562 transport disabled vs march speed -25%; 4563 relocation disabled vs own defense +20%; 4564 troop transfer disabled vs training blocked; 4565 enemy player-city expedition disabled vs own march speed +20%; 4566 must engage vs production -20%; 4568 enemy artifact use disabled vs blockMagic. Legacy direct cast charges 50/125/250/500 MP by row, consumes 4912 Túi Gấm; item-scroll path has separate item cooldown; target/range/Dao Phap/actual downstream consumer equivalence not established. No new mechanics, no fake availability. Do not treat design-only R3 or R4 as authority to silently replace approved runtime. 05.05 remains open; reconcile owner intent and source/actual effect consumers before approval. 05.04 also retains legacy worldChat action (offline one-per-day gold debit only, no network); no removal or redefinition without confirming desired disposition. 05.06 remains open.

### CITY MANAGEMENT ACCEPTANCE & SPELL RECONCILIATION — 2026-12-18
- **CI296 PASS 29/29**: [run 50304254949](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50304254949), exact `844ce09976e6b940bbc7a479d75fd73c57d96256`, scope 05.02–05.04-resume. [Artifact 17229739412](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50304254949/artifacts/17229739412), 3,906,898 bytes, independently downloaded SHA-256 `01db969d67df82524abd5135cbd60275a033b4ce46e2a1df5ef8a737ad1a871b`, inspected all 11 PNGs (1280x720) and receipt. HTML 90,141,809 bytes, SHA-256 `e7b2306ecbbe3592ca0579681c9a44eeb7055a9dadf871d819b8f8b79ac98deb` from log. Zero browser errors/network attempts/local dependencies/failed requests.
- **05.02 ACCEPTED**: CI277 capital appointment/dismissal plus CI296 six checks: wrong-city hero excluded, explanation shown, correct local appointment, property unchanged, local production only, dismissal restores rate. Actual local hero Khương Tử Nha. Source eligibility and GOV-R3 local scopes retained. No earned capture claim.
- **05.03 ACCEPTED (sampled functional)**: CI250 cancellation/refund retained; CI296 prepared captured node-002, actual citadel 2→3 debit food 2993 timber 2395 stone 1796 iron 898 gold 1347, 734s; farm 1→2 debit 126/315/140/210/0, 170s. Local and capital settlement matches engine at natural completion, 7 local troops retained, reload equality, capital/local trade independently routed. Four construction PNGs plus market context PNGs inspected. No claim of every satellite building or earned capture progression.
- **05.04 PARTIAL**: CI296 national policy trong-thuong and capital role industry real persisted changes and engine rate match, immediate seven-day switch gate, NPC relation upgrade, 10 food→6 timber both capital/local stock, no multiplayer. Legacy worldChat remains a paid no-message offline action: engine debits 5 gold once per day, worldDays.chat and legacy action tracking; legacy quest condition in gameplay-p15 maps arg14; legacy claimSourceQuest archived, D07 active. Propose hide/retire ordinary player control and reject new invocation without debit, preserve historical fields/receipts; inspect live D07 consumers before implementing, owner approval pending. Do not remove real NPC diplomacy/market/convoy. Verified source display defect: NPC treaty text said Đồng while engine debits Vàng, corrected text only; tax/labor local buttons localized Thuế/Lao động, same data-kind/rate. Runtime screenshot of corrected labels still pending; no new CI for evidence-only closure or isolated string changes, verify in next scoped 05.06 gate.
- **05.05 PROPOSED SOURCE-FIRST OFFLINE RECONCILIATION — NOT APPROVED, no runtime change**. Source authority: D04_05_ITEM_CONSUMER_DESIGN.json 19 records and exact descriptions; R3 equipment consumers final `spells` 19 rows; R4 legacy validation 4567 runtimeActivation=false. Legacy table 18 records, 17 mapped, MP 50 (4551–4556,4567), 125 (4557–4562), 250 (4563–4566), 500 (4568); 4569 no legacy MP row. R3 thresholds/range: 30/5 tiles basic, 60/10 intermediate, 100/15 advanced, 150/20 Cấm Ma, 150/0 Phá Ma. Source durations/cooldowns preserved; R3 2h local cooldown for immediate spells, 4560 1h/1h, 4568 7h/12h. R3 4569 CD2h local; MP not evidenced, propose no extra MP debit until owner chooses. Proposal A=source-aligned with real offline consumer required, B=HOLD unless target/consumer proven; no fake readiness. Each row below gives proposed effect | duration/CD hours | MP | gate and consumer:
  - 4551 A: hostile NPC production -1%, 4/2, 50, 30/5; actual G02 economy; legacy own +5% is consumed in capital production, do not reinterpret existing effect.
  - 4552 B: hostile idle population -1%, 4/2, 50, 30/5; prove idle labor pool distinct from population growth; current own growth flag not consumed by current capital growth formula.
  - 4553 B: hostile unrest +1, immediate/2, 50, 30/5; no established separate unrest field; don't alias to morale without approval.
  - 4554 A: hostile public support -1 point, immediate/2, 50, 30/5; use actual NPC morale only if approved source-field equivalence; legacy own morale +1 real, different effect.
  - 4555 A: hostile wall durability -5%, 4/2, 50, 30/5; new siege quote only, verify true wall HP rather than armyDefense. Current own wallDefense contributes armyDefense.
  - 4556 B: each resident enemy hero loyalty -3, immediate/2, 50, 30/5; NPC roster loyalty consumer not established; legacy own city loyalty +3 not persisted to a hero field.
  - 4557 A: NPC resident reserve troops -1%, immediate/2, 125, 60/10; g02BeforeSpell/g02AfterSpell real army loss/dead ledger already available, exclude active battle/field army and validate barracks scope.
  - 4558 A: hostile new march speed -5%, 4/2, 125, 60/10; verify G02 new march quote consumes NPC effect, no retroactive ETA; current NPC flag not shown consumed in reserve route.
  - 4559 B: targeted hostile scout success against caster -10%, 4/2, 125, 60/10; current own antiScout boolean blocks intel in legacy cast, not same percentage; HOLD absent actual NPC scout consumer.
  - 4560 B: hostile scout prohibition, 1/1, 125, 60/10; legacy intel event not equivalent and direct path does not expose result as actual scout receipt.
  - 4561 B: hostile new truce disabled, 4/2, 125, 60/10; no online player truce system; don't reuse own peace buff as same source effect.
  - 4562 B: hostile new transport disabled, 4/2, 125, 60/10; G02 NPC transport order consumer not established; current -25% march speed differs.
  - 4563 B: hostile relocation disabled, 4/2, 250, 100/15; no established NPC relocation action; current own +20% defense differs.
  - 4564 B: hostile new troop transfer disabled, 4/2, 250, 100/15; transfer is not training; NPC transfer consumer not established. Current enemy blockTraining does not feed G02 economy training gate shown.
  - 4565 A: prohibit new hostile NPC expedition against player-owned city, 4/2, 250, 100/15; if exact G02 target gate exists, no block other orders or cancel underway; current own +20% march speed differs.
  - 4566 B: hostile must engage, 4/2, 250, 100/15; verify real NPC avoidance/retreat gate before activation, never force active battle mutation; current production -20% different and G02 economy ignores it.
  - 4567 A conditional: random one eligible implemented spell, wrapper immediate/2, 50, 30/5; R3 pool 4551–4566 vs R4 18 nonself; recommend R3 pool 4551–4566 intersect approved active rules, exclude 4568/4569 and recursion, one item and wrapper MP only, no additional cast charge (new owner decision), cooldown max(wrapper,selected), persist draw, no debit if empty.
  - 4568 B until real NPC artifact consumer: prohibit use of artifacts in future battle at affected city, 7/12, 500, 150/20; not blockMagic on casting, no effect on active battle. Existing blockMagic only gate in castStrategic, no artifact gate proved.
  - 4569 A conditional: remove only active 4568 in owned city, immediate/2, MP unknown (propose 0 pending owner confirmation), 150/0. Existing useItem removes active effect and consumes one; missing caster threshold/CD, must allow dispel through seal; no other effects removed.
  - Shared settlement proposal: one canonical quote and commit path for 19 IDs, preserve existing source items/4912 and Save v4; direct legacy currently consumes pouch only and scroll path consumes pouch+scroll; propose one source scroll per cast, no mandatory pouch or duplicate route only upon owner explicit approval; current stock unchanged, pouch acquisition/consumers audited before retirement. Show real spell target, MP, duration, cooldown and disabled reason; no cast before consumer ready. No retroactive reinterpretation of existing saved effects; preserve old expiry and effect keys, no migration or data deletion without explicit plan. No broad QA. B entries can remain visibly locked with truthful reason; acceptance of deliberate HOLD requires owner decision, not fabricated active spell count.
- **05.06 PARTIAL**: CI295/296 screenshots show six tabs, actual policy/production/satellite/governor routes, compact card and independent stocks. Existing native-runtime organizeNativeCity maps guide/satellites/policy/queue/governor/production, aria-selected/controls and ArrowLeft/Right/Home/End keyboard logic; main cityUseBuilding routes to actual tab. Source review only for shortcut keys, not all clicked in runtime. Long panels scroll (not proof of inaccessible controls), policy no exact ready-at label, technical prose in forecast/NPC ledger/legacy spell panel, mixed language labels corrected as above. Recommend keep real numbers and active state, show ready-at, collapse explanatory text, hide paid no-op Truyền âm after approval, targeted keyboard/route/labels check in next gate. No art redesign. Group 05 3/6; pointer 05.04; 32/138.

### SOURCE-FIRST STRATEGIC SPELL LOCK — owner approval 2026-12-18
- Owner accepted the source-first A/B proposal, ST01–ST03, and removal of offline simulated Truyền âm. D07_CHAPTERS, D07_DAILY/WEEKLY/ACHIEVEMENTS and D07 flex/navigation reviewed: no live worldChat or 4912 objective found; archived legacy arg14/quest history remains, claimSourceQuest already rejects. Retire UI button and main dispatch; direct engine worldChat rejects with no gold debit, preserve old worldDays.chat/actions/receipts. No change to real NPC relations, trade, diplomacy, convoy or live quest rewards. Runtime pending.
- 4912 audit: prior castWorldSpell mandatory pouch, scroll use called it plus consumed scroll; purchase/sale and legacy source/quest records exist. New paths share engine quote/settlement, one corresponding source item, MP only; preserve pouch inventory, catalog, purchases/sale/acquisition; no migration/refund/deletion. Old castWorldSpell entry rejects; low-level historical strategic-v6 adapter retained for existing stored effects, no new live legacy casts. Existing effects untouched (4569 exception expressly approved), same Save v4, use current itemCooldowns/strategic receipts.
- Implemented candidate 4557 actual G02 reserve-only loss (floor 1% per unit stack, reject zero loss), dead ledger and synchronized projection; 125 MP, Dao Phap 60, range 10, CD2h. 4558 new G02 outgoing route quote (not existing in-flight order), -5% speed for 4h, CD2h, 125 MP, Dao Phap 60/range10. 4569 only actual active legacy 4568 at capital, one scroll/no MP, Dao Phap150, own affected city, CD2h, preserve all other effects and expired rows. Legacy seals only have capital state; no artificial satellite seal field. Real stationary idle caster, actual map tile anchors, hostile active G02 city, unlocked chapter, no current target army, no protected/treaty targets, sufficient unreserved owned item and MP; no stacking/refresh while active. 4565 remains HOLD: G02 NPC-versus-NPC march and owned-land warning exist, no NPC new expedition against player-owned city; do not misapply to land or block existing march. 4551/4554/4555 remain HOLD pending legal reachability: D06 canonical 73-city anchor minimum distance 6 from pair Tây Kì–Úc Huyền; basic R3 range 5; require actual runtime layout distance verification before claiming, don't invent new range/origin. 4567 HOLD because wrapper 5 tiles and no valid implemented pool; no debit or RNG when empty. 11 originally B held, five additional conditional A held = 16 HOLD; three candidate consumers pending actual evidence. No claim all eight active. Do not remove IDs/stock or alter existing legacy effect meanings.
- 05.06: keep six-tab real UI, update cooldown readout, display all 19 IDs including truthful HOLD reason, quote exact item/MP/Dao Phap/target/cooldown; share quote with item panel. No redesign. CI uses existing city-management scope for new engine gates and UI only, retains CI295/296. Test actual map pair, fixed-time source item/MP debit, 4557 G02 troop loss, 4558 actual reserve quote vs expired, 4569 active-only dispel, rejected holds, historical fields, Save v4, no pouch debit, management keyboard, localized labels and treaty currency. Prepared fixture only, not earned progression. 05.04–05.06 remain pending exact scoped runtime; 32/138 unchanged. No broad QA.

### CI298 source-first continuation — 2026-12-18
- [CI298 FAIL](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50312360693), exact `162a65fbd4e010c59f475c52ac670a3a16d2aaa9`: all frozen guards passed after CI297 owner-authorized exact blob pinning; standalone HTML 90,144,793 B, SHA-256 `111659fa5ba24b8117094a9a7c55ac36911925e8bd6f5f49666dd8573c05668b` (receipt). [Artifact 17234290645](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/50312360693/artifacts/17234290645) SHA-256 `f42dc4c10384d58582ab4872cc9f3b9d9e1c18392bee0522a49711d0c49dbbe9` independently downloaded and verified, 3,713 B, blank 1280x720 failure screenshot before fixture launch and FAIL JSON; zero new completed assertions or transactions. JS fixture confirmed min actual tile distance >5, only node-001↔node-110 at 6 within 10; both quotes rejected, previous assertion failed to log reason. Do not claim runtime or assume gameplay cause. CI295/296 accepted evidence remains.
- Scoped runner adjustment only: record exact per-pair quote reasons and real caster stats, select prepared existing hero level 75/150/300 by real commander thresholds (no stat override), test 4558 reserve from undepleted stock independently of 4557, preserve independent D07/chat, HOLD, 4569 and UI evidence on failures. No fixture mutation of NPC cap, route, range, cost or spell gates. No engine/UI/workflow/harness change. Group 05 remains 3/6, 32/138. Acceptance pending exact receipt.
