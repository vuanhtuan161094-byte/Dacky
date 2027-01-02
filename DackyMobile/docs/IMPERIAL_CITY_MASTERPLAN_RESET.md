# Triều Ca · Nội thành I · R5

**Dừng chờ duyệt mỹ thuật.** Bản xem trước chạy trong game Web tại [4baa4ba2](https://github.com/vuanhtuan161094-byte/Dacky/commit/4baa4ba2d9fdb611696ed7908387b65d4317da5b). Giữ nguyên bản phát hành, các khu khác và combat.

## Ảnh trong game

[Gói Chrome #157](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/53255976027/artifacts/18448941163) có 15 ảnh 1280 × 720, tệp imperial-placement.json và ba biên bản. [Nguồn Blender #155](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/53255001873/artifacts/18447763363) chứa cảnh chỉnh sửa được, thư viện vật liệu và các lớp ảnh có độ phân giải gốc.

| Trạng thái | Ảnh | Nội dung |
| --- | --- | --- |
| Vừa chơi | fresh/fresh.png | 9/30 vị trí, các lối vào ô trống |
| Ngày 197 | developed/developed.png | Triều Ca cấp 12 với 25/30 vị trí |
| Kín thành | filled/filled-overview.png, filled/south.png | 30/30 vị trí, cả cổng nam và hai bờ |
| Xây Bệnh viện | fresh/construction.png, fresh/quote.png, fresh/construction-started.png | Chọn công trình, kiểm tra chi phí, bắt đầu thi công trong 1 phút 30 giây |
| Phủ quan | developed/building.png, developed/upgrade-started.png | Chặn phá dỡ do thành chính đang thi công, nâng cấp 6 → 7 trong 38 phút 24 giây |
| Quản thành | developed/management.png, developed/governor.png, developed/specialties.png | Tìm nhà theo khu phố, so sánh ứng viên, mở sáu chuyên môn |

## So sánh trực tiếp

Đối chiếu cùng bản lưu với map-first-populated-inner.png trong [gói R3.1](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/53154607389/artifacts/18408026341). R3.1 đếm 24/28 ô tự do. R5 tính cả Tử Vi Thành và vị trí tường thành nên hiển thị 25/30. Việc đổi cách đếm không tạo thêm tài sản.

- R3.1 xếp nhiều nhà có dáng gần nhau theo hàng, mái lấn đường và hiện cấp thường trực. R5 nối cổng, cầu và sân triều trên cùng trục, chia hai bờ bằng sông. Hiện thông tin theo thao tác. Nút Đất trống chỉ đánh dấu các ô xây tự do.
- So với #154, R5 có thêm nhà gác, bãi giáo, cổng doanh và trướng. Tám trại ngày 197 dùng tám lớp khác nhau theo tổ hợp cấp và bố cục. Phân khu phục vụ tìm công trình, không áp đặt luật xây mới.
- Khi thu toàn cảnh vẫn còn hai dải trống hai bên. Một số nhà phụ có ít chi tiết mặt tiền hơn R3.1, bóng bên phải nhà khá đậm. Cần chủ dự án đánh giá những điểm này trước khi áp dụng sang khu khác.
- Đã sửa lỗi ở #156 khiến mục chuyên môn bị ép vào cột chân dung. Kiểm tra #157 xác nhận sáu lựa chọn hiện được và hai nút trên thẻ ứng viên nằm gọn trong hàng.

## Nguồn chỉnh sửa và cách dựng

Mở Dacky_Imperial_Inner1_Gold.blend và bật một nhóm Inspect theo trạng thái. Sửa từng Kit trong Blender File → Collections hoặc dùng mã tham số trong Text Editor. Dùng File → Append → Material để nhập từ Imperial_Materials.blend. Blender 4.0.2 xuất cảnh, mở lại trong 4.3.2. Tệp chính có 2.712.288 đỉnh, 69 vật liệu, 85 nhóm Kit. Các bậc hình ảnh bắt đầu từ cấp 1, 6 và 16.

- Dùng qa/golden-states.mjs và scripts/render-imperial-r5.py trong bước imperial-gold-art. Cờ --cache dùng lại 70 lớp #154. Bỏ cờ này để dựng lại toàn bộ. Ba lớp Tử Vi Thành và 12 lớp doanh trại mới. Giữ nguyên các master cũ.
- imperial.png và apron.png đều 2880 × 1520. golden.json lưu vị trí, kích thước, điểm neo, cấp và SHA256. Bản chạy dùng imperial-placement.json có thêm vùng bấm đo từ alpha từng lớp. Mặt phẳng 1440 × 760, góc 30° từ phương thẳng đứng. Bóng tiếp đất trong lớp RGBA. Tường thấp và cây ven bờ ở lớp trước. Thứ tự nhà theo tọa độ chân, không có bộ đệm độ sâu thời gian thực.
- Dùng gói R5 ở qa/golden cùng hai khu cũ theo mục lưu trữ. Trong DackyMobile chạy `DACKY_IMPERIAL_PREVIEW=1 DACKY_COURT_REVIEW=1 DACKY_CITY_3D_PILOT=1 npm run build`. Xem tại dist/offline.html. Không phân phối bản trung gian.

## Phạm vi kiểm tra

Kế thừa [#151 tại 9b74d7ef](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/53176616471/artifacts/18417205163). Phân bố mới chơi và ngày 197 khớp theo từng ID. Chỉ đổi 30 điểm hiển thị qua imperial-r5.json, 65 điểm ngoài khu giữ nguyên. 90/90 điểm thử chọn đúng tại toàn cảnh, một điểm cho mỗi vị trí ở mỗi trạng thái. Sai số neo dưới 0,024 px. Khung bản đồ 1270 × 486 tại (5,105) không đổi vị trí, mức cuộn hay kích thước khi mở cửa sổ.

Thử kín 30 vị trí trên bản sao ngày 197 với năm lệnh xây trả phí theo engine. Không tăng tài nguyên hoặc sửa dữ liệu người chơi. Chưa kiểm tra mọi tổ hợp cấp tối đa. Nội thành I mở sẵn 28 ô tự do nên không có ảnh ô khóa thật. Hai lệnh xây và nâng cấp được kiểm tra tới khi vào hàng đợi, không chờ hoàn tất. Không phá nhà hoặc đổi Thành chủ.

[CI chung #630](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/53255976132) dừng khi so với eed6bee. Danh sách 63 tệp khác biệt ở assets và src/combat trùng #627 trước R5. Giữ nguyên điều kiện kiểm tra.

SHA256 gói Blender `8df73a72822e39bd73cbd179259636e2fb39a99b0ec365b2ecf5ce9058f72995`. Gói Chrome `a35f8d0615746da6155dab3f49becfd2e55217d1491683f1f9728ef63b9e8ac6`.

---

## Lưu trữ · Bản #154 trước R5

Phạm vi dựng mẫu theo yêu cầu mới nhất của chủ dự án. Kế thừa `9b74d7ef4efd3a7b3979666c1c9b71ed85169c18` và bố cục nghiên cứu #151. Giữ nguyên tiêu chuẩn hiện hành của hai khu còn lại và bản phát hành trước đó.

### Mở nguồn và dựng lại

1. Tải gói [Blender và các lớp PNG](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/53238505748/artifacts/18440259484). Mở `Dacky_Imperial_Inner1_Gold.blend`. Trong Outliner bật một nhóm `Inspect | fresh`, `Inspect | developed` hoặc `Inspect | filled` cho cả viewport và render. Tắt cả ba để xem nền. Chọn một đối tượng và mở Instance Collection để sửa hình học gốc. Các nhóm `Kit |` dùng chung vật liệu trong Blend Data. Các mesh đã gộp theo vật liệu, có thể chọn từng phần liên thông trong Edit Mode. Các đoạn mã tham số và sơ đồ đất cũng nằm trong Text Editor.
2. Để dựng lại từ đầu, chạy tại DackyMobile với bản sao checkpoint ngày 197 đã kiểm tra SHA256. Quy trình `imperial-gold-art` tạo ba phân bố bằng engine, kết xuất nền và từng công trình một lần. Các lớp có kênh alpha chứa bóng tiếp đất Cycles. Chỉ kết xuất lại khi sửa hình học hoặc ánh sáng.
3. Dùng lại thư mục `qa/golden` từ gói Blender cùng hai khu cũ trong `qa/city-3d-render` từ [bằng chứng trước](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/53153396149/artifacts/18407920310). Bản duyệt riêng dùng `DACKY_IMPERIAL_PREVIEW=1 DACKY_COURT_REVIEW=1 DACKY_CITY_3D_PILOT=1 npm run build`. Mở `dist/offline.html`. Không phát hành bản này. Các SHA256 trong `golden.json` dùng để kiểm tra mã nguồn và các lớp trước khi nhúng.
4. Mặt phẳng 1440 × 760, ảnh nền 2880 × 1520, góc 30° từ phương thẳng đứng. Điểm đặt là chân công trình, các lớp có mật độ 4 px cho một đơn vị giao diện. Với mỗi trục, vị trí góc ảnh bằng tọa độ chân trừ pivot chia cho scale. Mặt tiền nhìn ra đường nhánh. 30 điểm hiển thị theo `golden-layout.json` chỉ áp dụng trong chế độ duyệt. Toàn bộ 95 định danh, dữ liệu đầu tư và tọa độ mặc định vẫn giữ nguyên.
5. Các cấp hình ảnh bắt đầu ở 1, 6 và 16. Không tăng chỉ số hay bổ sung cấp trong engine. Mỗi chức năng có ba biến thể, doanh trại có bốn bố cục mỗi bậc. Hình ảnh phụ thuộc công trình thực có trên ô. Khi nâng cấp giữ công trình hiện hành cho tới khi hoàn tất. Ô xây mới dùng giàn giáo và thời gian thật. Hình học bấm đo từ alpha từng lớp, loại nền trong và bóng mờ, đặt cùng hệ tọa độ với ảnh.

### Bằng chứng và giới hạn

Bản chạy [81c64e7c](https://github.com/vuanhtuan161094-byte/Dacky/commit/81c64e7cecebe3ffb076bb2d2bbd9c10c2de5683) đã qua [kiểm tra Nội thành I #154](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/53238505748). 11 ảnh gốc. Khung bản đồ (5,105) rộng 1270 cao 486. Trong toàn cảnh, 90/90 điểm thử chọn đúng vị trí, sai số điểm đặt dưới 0,024 px. Không có lỗi JavaScript hay truy cập mạng trong ba phiên này. Đây là bằng chứng kỹ thuật, chủ dự án chưa duyệt mỹ thuật.

Blender 4.0.2 đã xuất tệp, mở kiểm tra lại với 4.3.2. Có 2.277.054 đỉnh, 65 vật liệu, 73 nhóm Kit. SHA256 của gói nguồn là `4fe5d143d354fe3b5c45026bbdc833733ba658f8b45f9bacc520d2064835169d`. SHA256 của gói ảnh game là `5087d098ae5dd3a1403946d1d155986a9f34f547e4019238ddbebe04173bc43f`.

- [Ảnh Chrome gốc và biên bản](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/53238505748/artifacts/18440913387) ở 1280 × 720. Cột mốc mới chơi có 9 vị trí đã xây. Ngày 197 có 25. Thử kín 30 trên bản sao với lệnh xây tường thành, sứ quán, tháp canh, nhà dân và kho lương. Nhảy đến đúng thời điểm hàng đợi hoàn thành bằng engine, dùng chi phí thật. Đây là kiểm tra mật độ, không phải hành trình chơi tự nhiên đến cuối game.
- 28 ô xây tự do Nội thành I mở sẵn theo luật. Không ép khóa bằng cách sửa bản lưu. Kiểm tra một điểm trong vùng bấm từng công trình và chân ảnh, không suy diễn thành kiểm tra mọi điểm ở mọi cấp.
- Kéo và cuộn ngoài bảng nổi, hoặc dùng Home, End và phím mũi tên lên xuống khi bản đồ có tiêu điểm. Dùng Quản thành → Khu phố để định vị, hoặc bấm ô để xem điều kiện, chi phí và giới hạn phá dỡ.
- Tài liệu tham khảo về [phản hồi trực quan của Anno](https://www.anno-union.com/devblog-visual-feedback/) và [quy hoạch thành cùng công trình đặc trưng trong Age of Empires IV](https://www.ageofempires.com/games/age-of-empires-iv/civilizations/chinese/). Tất cả mô hình ở đây dựng cho Dacky.
- Không chuyển chuẩn sang Nội thành II hoặc Ngoại thành trước khi chủ dự án duyệt. Không tự khóa mỹ thuật, không gộp main.

- [Lúc thi công trên nền trước khi dời cây](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/53237947093/artifacts/18441063918) được giữ lại từ lượt #153. Lượt #154 sửa cảnh quan và cách hiển thị danh sách Khu phố, giữ nguyên nội dung 73 lớp công trình.
- CI chung vẫn dừng khi so với mốc cũ. Không thay chuẩn kiểm tra. Bản làm việc cục bộ chỉ có một phần dự án và tệp PROGRESS vượt giới hạn 16 KiB của công cụ ghi tự động. Đã cập nhật thủ công đúng khối checkpoint, giữ nguyên lịch sử bên dưới.

---

### Lưu trữ · bản nghiên cứu #151 trước khi tích hợp

### Imperial city masterplan — Inner City I preview
Live baseline 73d195ed4df2759c5c7296a0d6d9199156d8e635; R3.1 city source 76ae2afb3e536f6fefb0e3f8f101cdd25ed51b01. Preserve all 95 IDs; proposed remapping only for 30 Inner City I display anchors. The existing runtime has not been changed. Deliberately reserve a 234px central ceremonial avenue and plaza, surround it with civic/ritual, trade/storage, military/industrial and reserve clusters. Distinguish the central palace and city gate from the small buildings; avoid shop-like rows of oversized sprites. Preserve source masters. Actual Blender geometry uses the R3.1 shared material/model vocabulary, not an image collage. Render fresh and earned day197 occupancy directly from read-only engine state; no fabricated buildings, money or progression. Export editable master and full 2880x1520 proof images. Art proof only: not native Web screenshots, not approved, no gameplay integration until visual inspection. The proposed anchor file will become the shared runtime/render contract only after approval. No combat development or MGH changes.