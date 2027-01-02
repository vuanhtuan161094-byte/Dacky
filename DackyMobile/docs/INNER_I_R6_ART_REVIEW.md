# Triều Ca · Nội thành I · Ngự thủy

**Mốc duyệt mẫu R6.1–R6.3.** Hình trong đợt này được dựng trực tiếp bằng Blender Cycles. Game Web vẫn ở [bản R5 đã kiểm tra](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/53255976027/artifacts/18448941163). Chưa thay bộ ảnh, vùng chọn, camera hoặc HUD trong game.

## Cách duyệt

1. Xem Five-Seals.png để đánh giá năm kiến trúc ở cự ly gần. Đây là một sân trưng bày riêng, đặt năm mẫu cùng một góc chiếu và ánh sáng. Tử Vi Thành ở giữa, Phủ quan và Doanh trại hai bên, Chợ và Nhà dân ở phía trước.
2. Xem Progression.png theo từng hàng từ trái sang phải. Thứ tự từ trên xuống là Tử Vi Thành, Phủ quan, Doanh trại, Chợ, Nhà dân. Tất cả đều là instance 3D của bộ mẫu. Tỷ lệ giữa các hàng được điều chỉnh để nhìn rõ. Tỷ lệ địa điểm thực nằm trong ba ảnh quy hoạch.
3. Xem filled.png trước khi xem developed.png và fresh.png. So độ thoáng của hai bờ, tám trại ở phía tây nam và độ nổi bật của chính điện. Đối chiếu cùng bản lưu ngày 197 ở R5. Các công năng ngoài năm mẫu tiếp tục dùng mô hình R5 để xem mật độ.
4. Duyệt riêng hướng mặt bằng và chất lượng năm mẫu. Chưa có quyết định nhân rộng cho công năng hoặc khu vực khác.

## Quyết định của chủ dự án

| Quyết định | Phạm vi |
| --- | --- |
| D01 C, D02 C | Đế đô chiến thuật cách điệu, thiết kế lại mặt bằng, đối xứng quanh ngự đạo. |
| D03 C, D04 B | Mỗi chức năng có hình dáng và năm giai đoạn phát triển riêng. Đợt duyệt này giới hạn ở năm mẫu. |
| D05 B, D06 C | Sau duyệt, bản đồ phủ màn hình với kéo và zoom, HUD nổi, cửa sổ không đổi vị trí hoặc tỷ lệ bản đồ. |
| D07 B, D08 B | Chuyển động chọn lọc, có chế độ giảm chuyển động. Dùng lớp ảnh 2.5D từ Blender trong Web hiện tại. |
| D09 B | Duyệt mẫu kiến trúc và mặt bằng trước. Duyệt cảnh tích hợp trong game trước khi nhân rộng. |

## Năm mẫu

| Mẫu | Đặc điểm nhận diện | Các bước phát triển hình khối |
| --- | --- | --- |
| Tử Vi Thành | Bậc ngọc, trục son, mái hoàng lưu ly | Chính điện → hai cánh → chồng diêm và cờ → lầu góc → gác đỉnh |
| Phủ quan | Mái ngọc, cửa công đường, trống lệnh | Nhà chính → tường và trống → nghi môn → lầu → dãy phụ |
| Doanh trại | Trướng chàm, giáo, khiên và hiệu kỳ | Trướng → rào gỗ → cổng trại → tháp đơn → tháp đôi |
| Chợ | Quầy hàng, mái vải, gác thương nhân | Hai quầy → ba quầy → lầu → bốn quầy và đèn → cổng |
| Nhà dân | Mái ngói xám, sân và giếng | Nhà chính → tường vườn → chái → tầng trên → cổng |

Mốc hình ảnh thử là 1, 4, 6, 12, 16. Đây là giả định mỹ thuật để giữ các mốc 1, 6, 16 của R5 và quan sát hai bước trung gian. Trước khi tích hợp cần đối chiếu giới hạn cấp thực tế từng loại nhà. Không thêm cấp hay thay chi phí.

## Quy hoạch

Mặt phẳng 1600 × 900, camera trực giao thử ở góc 44° so với phương thẳng đứng để lộ mặt tiền. Bản đồ dùng 32 đơn vị ảnh trên một đơn vị thế giới theo chiều ngang. Mỗi điểm trong inner1-r6.json là [x chân, y chân, góc xoay theo độ]. Tọa độ áp dụng riêng cho cảnh Blender. Điểm chiếu lấy tại mặt đất. Khi xuất lớp ảnh cần tính lại pivot và mặt nạ đã xoay, không lấy vùng bấm R5.

- Ngự đạo có hai vị trí cố định. Dành khoảng trống cho cầu chính, hồ và sân triều.
- Văn miếu có năm vị trí, Phường liễu có năm, Tây doanh có mười một, Bến Đông có bảy. Các tên này giúp đọc cảnh. Loại nhà thật do dữ liệu từng ô quyết định.
- Tuyến phố liên kết sân chung và bến thuyền. Hai bờ có độ uốn và mật độ khác nhau. Tám doanh trại của phiên ngày 197 được nhóm lại, có công trình chỉ huy và các biến thể trại phụ.
- Không đổi ID, đầu tư, công năng thật hay cấp của bất cứ ô nào. Mẫu kín dùng lại dữ liệu thử cô lập của R5. Đây là một tổ hợp kín đất, chưa đại diện mọi cách xây hoặc cấp tối đa.

## Tham chiếu thiết kế

Chỉ dùng làm tư liệu nghiên cứu. Không nhập ảnh, mô hình hay giao diện từ các trò chơi khác.

| Tài liệu | Quyết định cho Dacky |
| --- | --- |
| [Anno 1800, City Lights](https://www.anno-union.com/devblog-city-lights-pack-cosmetic-dlc/) | Gom chi tiết đường phố vào nơi có sinh hoạt, giữ sân nghi lễ thoáng. |
| [Age of Empires IV, Chinese](https://www.ageofempires.com/games/age-of-empires-iv/civilizations/chinese/) | Tách dáng mốc kiến trúc chủ đạo khỏi nhà phụ. |
| [Total War Three Kingdoms, phỏng vấn về phong cách](https://vgr.com/character-depth-total-war-three-kingdoms/) | Dành chất liệu mực và dấu son cho HUD sau duyệt. |
| [Rise of Kingdoms, bố trí thành](https://heaven-guardian.com/rise-of-kingdoms-ultimate-city-design-guide/) | Tách tọa độ trình bày khỏi định danh thuộc về người chơi. |
| [Infinity Kingdom, khu nội thành](https://www.mguwp.com/InfinityKingdom/news/2678) | Điện chính có thứ bậc rõ từ tầm nhìn xa. |
| [Nghịch Thủy Hàn, Biện Kinh](https://www.233leyuan.com/post-detail/1997615604365386663) | Đưa sinh hoạt thương mại về cầu, bến, dãy quán và kho ven sông. |

## Tái lập trong Blender 4.3.2

Bản đã dựng dùng snapshots.json từ [gói nguồn #155](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/53255001873/artifacts/18447763363). SHA256 của gói gốc là `8df73a72822e39bd73cbd179259636e2fb39a99b0ec365b2ecf5ce9058f72995`. Tệp inner1-cast.json lưu riêng loại nhà và cấp của từng ô theo đúng thứ tự trong cảnh để dựng lại khi gói cũ hết hạn. Không chứa hồ sơ hay dữ liệu hàng đợi. Tại DackyMobile chạy hai lệnh khi thực sự cần dựng lại.

```sh
blender -b -t 8 --python-exit-code 1 -P scripts/render-inner1-r6.py -- qa/r6 art-masters/imperial-masterplan/inner1-cast.json
blender -b -t 8 --python-exit-code 1 -P scripts/render-inner1-r6.py -- qa/r6 art-masters/imperial-masterplan/inner1-cast.json --kits
```

Trieu-Ca-R6.blend mở ở cảnh kín. Chỉ mở một nhóm Inspect cả trong viewport lẫn render. Để sửa một nhà, chọn instance rồi mở collection tương ứng trong Blender File → Collections. Nhóm R6 là mẫu mới. Kit là mô hình cũ làm bối cảnh. Có thể chọn từng phần liên thông trong Edit Mode. Mã tham số và dữ liệu đầu vào trong Text Editor. Thư viện Trieu-Ca-materials.blend dùng File → Append → Material. Five-Seals.blend là sân trưng bày độc lập.

## Tiêu chí còn phải đạt sau duyệt

- R6.4–R6.5 hoàn thiện địa hình, vật liệu, cảnh quan và các công năng còn lại. Phải thử tổ hợp xây lệch công năng, ngõ bị che, chân công trình lớn và trạng thái thi công.
- R6.6–R6.7 lấy khung 1280 × 720 trong game thật. Kiểm tra mở cửa sổ không đổi camera, không mất vùng chọn, lý do khóa theo đúng lệnh, chi phí và lợi ích trước xác nhận, trạng thái tiến độ sau xác nhận. Mục tiêu diện tích cảnh nhìn thấy khi chơi thường là 80–90%. Không dùng ảnh Blender thay cho bằng chứng này.
- Giữ 95 định danh, Save v4, dữ liệu kinh tế và bản gốc. Combat, cung điện riêng, Nội thành II, Ngoại thành và phát hành vẫn dừng.

## Kết quả kiểm tra tệp mẫu

Mở lại Trieu-Ca-R6.blend bằng Blender 4.3.2 có 82 vật liệu, 1.016 mesh và 4.295.290 đỉnh trong kho hình học, bao gồm mô hình thay thế. Không có tham chiếu ảnh bên ngoài. Đã đọc lại các instance và đối chiếu ID, chức năng và cấp ở trạng thái 9/30, 25/30, 30/30. Có 25 mẫu cơ sở và bảy biến thể. Số đỉnh không phải chỉ số tốc độ game.

Quan sát ở góc toàn cảnh, Ngự đạo vẫn thông suốt khi kín 30 vị trí. Bến Đông và Tây doanh còn lộ mảng đất rộng khi mới chơi. Các thuyền chưa đa dạng. Tháp bên của Doanh trại và mái Chợ ở bậc cuối cần xem ở kích thước sử dụng trong game. Đây là những điểm cần xử lý khi chủ dự án đồng ý đi tiếp.
