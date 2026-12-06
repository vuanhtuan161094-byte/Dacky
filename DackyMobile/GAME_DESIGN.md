# Thiết kế tổng thể · Mưu Định Phong Thần

Game chiến thuật 2D tiếng Việt, đơn người chơi, offline-first. Phạm vi phát hành hiện hành là Web Desktop, ONE GAME, Save v4. D01–D08 và code consumer là cơ sở đối chiếu; không dùng thông số prototype cũ thay cho runtime.

## Mốc thông tin D01–D08 hiện hành (P2, 06/12/2026)

Đây là các thông tin đã đối chiếu tĩnh với source hiện hành, không phải chứng nhận mọi chức năng đã nghiệm thu runtime. Khi dữ liệu thiết kế và consumer khác nhau, Engine quyết định hành vi thực tế; sai lệch được giữ trong audit, không sửa Engine ở nhánh mỹ thuật.

| Hệ | Nguồn sự thật / thông số |
|---|---|
| Thần tiên | 482 hồ sơ D08; cấp tối đa 300; 5 thuộc tính physical, arcane, strategy, vitality, spirit; sức chứa min(100, 5 + 5 × cấp manor); triển khai min(6, 1 + floor(cấp citadel / 4)) theo bộ quy tắc D01. Điều kiện phi thăng 80/120/160/200/250; trùng sinh tối đa 5, thần hóa 20, kỹ năng 50. Kiểm tra nhánh combat thực tế trước khi hiển thị giới hạn. |
| Chiêu mộ | Khách Dịch Quán 8/ngày; làm mới 1 lần/ngày, giá 50 đồng. D08 và điều kiện trực tiếp phải đọc qua consumer. |
| Quân đội | 25 binh chủng huấn luyện; đội tuần tự, chuyên tinh và điều kiện binh chủng theo runtime. Không lấy số stack/hiệp của mô hình legacy làm mặc định. |
| Vật phẩm | 2.036 dòng D08; số dòng thiết kế không đồng nghĩa số vật phẩm có consumer hoạt động, số catalog tổng hay số asset duy nhất. |
| Thành trì | 27 loại × 30 cấp = 810 dòng D08. Nâng cấp theo quoteBuilding/quoteCityPlot và hàng đợi; effects chỉ là chỉ số cơ sở, lockedEffectOverride và consumer có thể ưu tiên dữ liệu khác. Tiên Gia Phủ cấp 1 chứa 10; Hồi Xuân Đường dùng sức chứa dân số, năng suất, chi phí điều trị 30% chi phí luyện, thời gian cơ sở 30% chia năng suất. |
| Khoa kỹ | 19 nhánh; điều kiện/cấp/chi phí lấy dữ liệu và quote thực tế. |
| Thế giới | 512×512; hành quân, chiếm đóng, đóng giữ, vận tải, thương binh và thành phụ theo D06. |
| Tiến trình | D07: 8 chương × 6 nhiệm vụ = 48 chính tuyến, 16 ngày, 5 tuần, 61 thành tựu. 1.158 hồ sơ legacy không phải số nhiệm vụ chính tuyến D07. |
| Phong Thần Tháp | 9.999 dòng D07; điều kiện thành cấp 5, thần tiên cao nhất cấp 20; 10 lượt/ngày UTC, trừ lượt khi trận hợp lệ bắt đầu. |
| Sản phẩm | ONE GAME · Web Desktop · Save v4 · Premium mặc định; preview QA native tách biệt. Không merge main. |

Nguồn kiểm tra: `src/d08-runtime-data.js`, `src/d08-content-data.js`, `src/hero-rules-d01.js`, `src/d05-runtime.js`, `src/d05-governance.js`, `src/d06-treatment.js`, `src/d06-world.js`, `src/engine.js` và các quote/consumer tương ứng. Xem [ma trận P2](docs/visual-rebuild/P2_FULL_GAME_SYNC_AUDIT.md) (từ thư mục gốc DackyMobile).

## Vòng chơi hiện hành

Phát triển thành trì và sản xuất → chiêu mộ, tu luyện và trang bị → huấn luyện và phối quân → trinh sát, hành quân, chiến đấu → chiến lợi phẩm, hậu cần, thành phụ → tiến trình D07. Điều kiện mở, giá, thời gian và kết quả sử dụng quote và state thật; dữ liệu chưa đủ căn cứ phải ghi HOLD. Không mở rộng gameplay trong P2.

## Mỹ thuật

Premium mặc định trên desktop; bảng màu ngũ sắc, font tiếng Việt đóng gói offline, panel công trình theo D08. P2 là runtime candidate chưa nghiệm thu hình ảnh, không phải FINAL. Chân dung, VFX và hình thái nâng cấp còn mở.

## Lịch sử

[Tài liệu prototype trước đồng bộ P2](https://github.com/vuanhtuan161094-byte/Dacky/blob/487bfe9fd727bdec0190225fc3e9b3f5225907a6/DackyMobile/GAME_DESIGN.md) được lưu nguyên vẹn trong Git. Các số 540, 2.155, ba vị trí, công thức nguyên tố và mô phỏng cũ không còn là tài liệu thiết kế hiện hành.
