# Original-game source observations — historical research index

November 2026 observations, not R10 runtime status. Source cells are preserved verbatim; old implementation status and proposal columns are removed from active reading. UNKNOWN remains unknown; UI/client evidence is not a server formula or an offline requirement.

## Source matrix
| System | Original observation / evidence |
|---|---|
| Loạn Chiến theo lịch | LIVE_UI V3: quân vương cấp 10, đăng ký trễ tối đa 30 phút, 4 cổng, 12 Ma Trận hồi quân 3%/10 giây và công/thủ +20%, điểm chiến trường và thưởng theo hạng. Lịch 29/11/2026; không tham gia. |
| Quà Lớn Nạp Đầu | LIVE_UI: ba gói 20K/50K/100K, lộ trình nhận quà ba ngày; không giao dịch. |
| Sale 11.11 | LIVE_UI: bốn gói thần tướng Việt, giảm 60–75%, tối đa một lần mua/gói. |
| Black Friday | LIVE_UI: nạp 1 tặng 1 +100%, ba bậc ví; phần tặng thêm không tính mốc nạp sự kiện khác. |
| Gói Hoan Hỉ | LIVE_UI: bộ 6 món; mốc 2/4/6 món tăng tỷ lệ rơi đồ +10/+15/+30%, không cộng dồn; áp dụng ô đất, thăm dò, tìm kiếm, Tiên Sơn; yêu cầu tướng cấp 5, mua một lần/nhân vật. |
| Lộc Đài Mật Tàng / Tuần Du Thần Linh | PUBLIC_CLIENT: vòng quay có lượt miễn phí, chọn kho quà, mốc tích lũy; Tuần Du dùng xúc xắc, thành lớn cần phái Đắc Kỷ và chờ 10 phút. Chưa xác minh đang mở. |
| Điểm Danh 8 ngày / Quà online | LIVE_UI: tiến trình ngày 4/8, có hai quà chờ nhận; ngày 7 chọn thần tiên, ngày 8 chọn bảo vật. PUBLIC_CLIENT có quà online riêng nhưng chưa mở được. |
| Túi đồ và hiệu ứng item | LIVE_UI: 58 item theo 8 nhóm; Sách Kinh Nghiệm Cao Cấp +500.000 EXP/thần tiên, Hộp cơm nóng hồi Hoạt Lực tới trần tối đa. Tooltip khác chưa khảo sát đủ. |
| Sưu tập tăng chỉ số | Túi đồ đã mở nhưng chưa thấy album/permanent collection. Ma Trận và Danh hiệu là các hệ riêng; catalog title nêu 55 trong comment client, không phải danh sách live. |
| Đổi vật phẩm sự kiện | Không mở túi/sự kiện đổi trong live nên giá đổi gốc UNKNOWN. |
| Bộ chỉ số thần tướng | LIVE_UI: hồ sơ có chỉ số, tiềm năng, căn cốt, trung thành, thống suất và nhiều trạng thái. |
| Phi thăng / Phong thần | LIVE_UI: Phi thăng cần cấp 80, Lệnh Phi Thăng, 100.000 vàng, tướng rảnh; về cấp 1 và giữ một nửa chỉ số theo nghề. Phong thần mở sau Phi thăng. |
| Chuyển sinh / căn cốt | LIVE_UI: yêu cầu đã Phi thăng, cấp từ 59, rảnh và có lò; đan căn cốt và tẩy tủy là luồng riêng. |
| Ma Trận | LIVE_UI: 37 loại, 3 phẩm; mỗi loại cho +2/+4/+8 vào ba chỉ số; kích hoạt từng loại cho từng tướng bằng một Ảo Hóa; các mốc đã mở cộng dồn; vòng hiển thị có thể đổi miễn phí. |
| Chiến Kỹ | LIVE_UI: 6 nhóm; chỉ dùng một kỹ năng một lúc; Truy kích có ngưỡng quân địch dưới 75%, học 15.000 điểm; mở nâng cao 25.500 điểm, cấp 17 có hiệu ứng luôn hoạt động giảm tạo/hồi quân địch 30%. |
| Trang bị và set | LIVE_UI: tám ô chính Mũ/Giáp/Đai/Cổ Khí/Giày/Tay/Vũ Khí/Cấm Khí; Ngựa và Pháp bảo là panel riêng. Gói Hoan Hỉ sáu món có bonus rơi đồ theo mốc. |
| Phối binh | LIVE_UI: Trường Kích, Đao Thuẫn, Cung Tiễn, Kỵ; trợ giúp ghi giới hạn theo thống suất và dân số quân 440; phối 0 trả quân. V3 thấy checkbox tự bổ sung sau trận được bật, chưa đo kết quả sau trận. |
| Quân tình | LIVE_UI: danh sách Xuất chinh, Cảnh giới, Đóng quân, Liên minh. |
| Trận PvE / thay quân / replay | LIVE_UI replay: một encounter Bất Chu Sơn, Đặng Thiền Ngọc 447→426→0; sau đó Cao Thể Càn vào pha kế với 240→225. Trận thua, ta 0/NPC 7.080, +150 danh vọng/+1.499 EXP. |
| Nội chính / thuế | LIVE_UI: trang Tài nguyên/Trị thành/Tiên thuật/Lãnh thổ; công thức vàng giờ dựa thuế và bổng lộc tướng. |
| Khoa kỹ | LIVE_UI chỉ lộ đường dẫn Tu Tiên Viện; PUBLIC_CLIENT có module College. |
| Thành bang/hảo hữu | LIVE_UI chỉ menu; danh sách cá nhân được che và không duyệt. |
| Tiên Sơn / Tỷ Thí Tướng / Boss | LIVE_UI V3: tìm Tiên Sơn cho thấy tài khoản ở tầng 4, tầng 5 mở; An Phá Bại có 2 tướng cấp 10/1.482 quân/+30%, ba phần thưởng preview và setup hành quân. Bấm Xuất chinh không khởi chạy; không có trận hoàn tất. |
| Animation/VFX chiến đấu | PUBLIC_CLIENT: 337 VFX, 624 script event và animation quân/đội trưởng; video LIVE_UI xác nhận đòn đánh, VFX và popup chí mạng trong trận. |
| Danh hiệu | PUBLIC_CLIENT: comment client nêu catalog 55; mỗi thần tiên một danh hiệu, thời hạn tính từ nhận thư, nguồn gồm Đại Hội Tỷ Võ/Quốc chiến/Bảng Phú Hào/Phong Thần Tháp/Lộc Đài; stat và expiry cụ thể do state cung cấp. |

## V2/V3 delta
| System | Original observation | Evidence | Confidence |
|---|---|---|---|
| Phối binh/giới hạn thống suất | Bốn binh chủng; trợ giúp: trần mỗi loại = thống suất ÷ dân số lính; phối 0 trả quân; checkbox tự bù sau trận. Trực tiếp: ThiênMệnh 881/440, Kim Tố 4.408/2.204; V3 xác nhận ThiênMệnh 881/440, 7.993 tổng kho/5.342 rảnh và checkbox tự bổ sung đang bật (chưa kiểm tra kết quả sau trận). | LIVE_UI, `combat.json`, ảnh phối quân | Cao cho text/two samples; trung bình cho làm tròn/quy tắc mọi binh chủng. |
| Bất Chu Sơn đội xuất quân | Tối đa 5 tướng; mặc định tướng rảnh có quân theo cấp giảm dần; tướng đầu làm chủ tướng. Video replay xác nhận trong encounter này Đặng cạn quân rồi Cao vào pha kế. | PUBLIC_CLIENT `buzhou.js`, roster LIVE_UI, video replay | Cao cho code UI; trung bình cho quy tắc live. |
| Bất Chu Sơn tầng/đợt | 5 tầng; 10 tướng ở tầng 1 cấp 50–60, 360.000 quân, hệ số ×1 (LIVE_UI); module code ghi 5 người/đợt, casualty carry, thua/hòa rút; 6 lượt/ngày, một free nếu còn, hiển thị 20 Xu/lượt mua. | LIVE_UI + PUBLIC_CLIENT | Cao cho UI floor1; trung bình cho quy tắc đợt vì chỉ code client, một trận. |
| Bất Chu Sơn ba lối thưởng | Tầm bảo = 1 sách đúng tầng; Chiêu hiền = 1 tướng theo bảng tầng/tỉ lệ; Đoạt khí = trang bị và rate per clear. | PUBLIC_CLIENT `buzhou.js`; lựa chọn Tầm bảo LIVE_UI | Trung bình. |
| Active combat/replay | Live trận BZ thua ở wave1/2, hiệp3; Đặng Thiền Ngọc 447→426→0, Cao Thể Càn vào pha kế với 240→225; kết quả ta 0/NPC 7.080, +150 danh vọng +1.499 EXP. | LIVE_UI, video 25s, `battle-observations.json` | Cao cho kết quả/đội trong encounter; thấp cho luật tổng quát. |
| Thay quân trong trận | Public client có roster đội hiện tại/đội chờ; video live cho thấy Đặng Thiền Ngọc giảm 447→426→0, rồi Cao Thể Càn xuất hiện ở pha kế với 240→225 quân. | LIVE_UI replay + PUBLIC_CLIENT `battle-live.js`; `battle-observations.json` | Cao cho thứ tự encounter; thấp cho luật tổng quát. |
| Item/buff sự kiện | Buff Thần tiên Việt: đất hoang cấp10–15, EXP+100%, drop+20%; Roi Bách Thảo +25% food/7d; Lệnh Tăng Thuế +25% tax/7d; từng item ghi duration cộng dồn; ích liên minh “Thường trực” regen stamina/mana+50%. | LIVE_UI carousel 5/5 | Cao cho mô tả; trung bình cho hiệu lực thực tế/stacking. |
| Event drops | Thắng đất hoang/Tiên Sơn có cơ hội item Lễ Tạ Ơn và 3 màu hoa Ngày Nhà giáo; end/time/ID không hiện. | LIVE_UI | Cao cho text trigger, thấp cho rate/ID. |
| Mạnh Hơn dashboard | Ba tab gợi ý Hướng đi/Tài nguyên/Cẩm nang; đủ quân, trang bị 6 món, Binh doanh/Lò Rèn/Tu Tiên Viện, ô cấp0–7 farm Tiên Thạch; tài nguyên có CTA tới đúng subsystem. | LIVE_UI | Cao cho nội dung hiển thị. |
| Phong Thần Tháp | 568 thần tiên tranh hạng liên server; ghi danh trước khi lên bảng/khiêu chiến; 10 lượt/ngày; xếp tối đa 4 pháp bảo. Không tham gia PvP. | LIVE_UI + `tower.js` | Cao cho lobby, chưa kiểm tra trận. |
| Cứ Điểm Chiến | Sa bàn 27 điểm, war kỳ Thứ Năm 13:00 kéo 6 giờ; Đồng Quan có NPC 5 tướng cấp80–100, 272.000 quân, tường20, phong hỏa đài10. Bang chưa đăng ký. | LIVE_UI + `strongpoint.js` | Cao cho card Đồng Quan; thấp cho diễn biến trận. |
| Khoa kỹ | `college.js` đọc prereq/building/tech/rank/items, hiệu lực/cost/level cap/timer từ client gamedata; timer UI ghi giảm theo Mưu lược thành thủ ×0,5%. Chưa mở trong live. | PUBLIC_CLIENT | Trung bình cho logic UI; thấp cho số cụ thể tài khoản này. |
| VFX/atlas | TNL render code tách front/rear, atlas rect/frame, status animations và hit effect; video xác nhận VFX thật nhưng không có từng event log. | PUBLIC_CLIENT + video | Cao cho cấu trúc client; trung bình cho phần thấy trong clip. |

[Screen index](SCREEN_INDEX.md), [module study](CLIENT_MODULE_ANALYSIS.md), [combat evidence](COMBAT_MECHANICS.md), [normalized database](database/README.md), [retired backlog](PRIORITIZED_GAPS.md). Actual current behavior: [release](../../docs/CURRENT_RELEASE.md) and runtime consumers. All original comparisons and proposals remain accessible in the full original below.

Full original historical evidence: [86fbeeb5](https://github.com/vuanhtuan161094-byte/Dacky/blob/86fbeeb513efbf950de2e12b0d1de086acdcd9ec/DackyMobile/research/live-client/GAMEPLAY_GAP_MATRIX.md).
