# Triều Ca · Nội thành I · chờ duyệt mỹ thuật

Phạm vi dựng mẫu theo yêu cầu mới nhất của chủ dự án. Kế thừa `9b74d7ef4efd3a7b3979666c1c9b71ed85169c18` và bố cục nghiên cứu #151. Giữ nguyên tiêu chuẩn hiện hành của hai khu còn lại và bản phát hành trước đó.

## Mở nguồn và dựng lại

1. Tải gói [Blender và các lớp PNG](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/53238505748/artifacts/18440259484). Mở `Dacky_Imperial_Inner1_Gold.blend`. Trong Outliner bật một nhóm `Inspect | fresh`, `Inspect | developed` hoặc `Inspect | filled` cho cả viewport và render. Tắt cả ba để xem nền. Chọn một đối tượng và mở Instance Collection để sửa hình học gốc. Các nhóm `Kit |` dùng chung vật liệu trong Blend Data. Các mesh đã gộp theo vật liệu, có thể chọn từng phần liên thông trong Edit Mode. Các đoạn mã tham số và sơ đồ đất cũng nằm trong Text Editor.
2. Để dựng lại từ đầu, chạy tại DackyMobile với bản sao checkpoint ngày 197 đã kiểm tra SHA256. Quy trình `imperial-gold-art` tạo ba phân bố bằng engine, kết xuất nền và từng công trình một lần. Các lớp có kênh alpha chứa bóng tiếp đất Cycles. Chỉ kết xuất lại khi sửa hình học hoặc ánh sáng.
3. Dùng lại thư mục `qa/golden` từ gói Blender cùng hai khu cũ trong `qa/city-3d-render` từ [bằng chứng trước](https://github.com/vuanhtuan161094-byte/Dacky/actions/runs/53153396149/artifacts/18407920310). Bản duyệt riêng dùng `DACKY_IMPERIAL_PREVIEW=1 DACKY_COURT_REVIEW=1 DACKY_CITY_3D_PILOT=1 npm run build`. Mở `dist/offline.html`. Không phát hành bản này. Các SHA256 trong `golden.json` dùng để kiểm tra mã nguồn và các lớp trước khi nhúng.
4. Mặt phẳng 1440 × 760, ảnh nền 2880 × 1520, góc 30° từ phương thẳng đứng. Điểm đặt là chân công trình, các lớp có mật độ 4 px cho một đơn vị giao diện. Với mỗi trục, vị trí góc ảnh bằng tọa độ chân trừ pivot chia cho scale. Mặt tiền nhìn ra đường nhánh. 30 điểm hiển thị theo `golden-layout.json` chỉ áp dụng trong chế độ duyệt. Toàn bộ 95 định danh, dữ liệu đầu tư và tọa độ mặc định vẫn giữ nguyên.
5. Các cấp hình ảnh bắt đầu ở 1, 6 và 16. Không tăng chỉ số hay bổ sung cấp trong engine. Mỗi chức năng có ba biến thể, doanh trại có bốn bố cục mỗi bậc. Hình ảnh phụ thuộc công trình thực có trên ô. Khi nâng cấp giữ công trình hiện hành cho tới khi hoàn tất. Ô xây mới dùng giàn giáo và thời gian thật. Hình học bấm đo từ alpha từng lớp, loại nền trong và bóng mờ, đặt cùng hệ tọa độ với ảnh.

## Bằng chứng và giới hạn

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

## Lưu trữ · bản nghiên cứu #151 trước khi tích hợp

### Imperial city masterplan — Inner City I preview
Live baseline 73d195ed4df2759c5c7296a0d6d9199156d8e635; R3.1 city source 76ae2afb3e536f6fefb0e3f8f101cdd25ed51b01. Preserve all 95 IDs; proposed remapping only for 30 Inner City I display anchors. The existing runtime has not been changed. Deliberately reserve a 234px central ceremonial avenue and plaza, surround it with civic/ritual, trade/storage, military/industrial and reserve clusters. Distinguish the central palace and city gate from the small buildings; avoid shop-like rows of oversized sprites. Preserve source masters. Actual Blender geometry uses the R3.1 shared material/model vocabulary, not an image collage. Render fresh and earned day197 occupancy directly from read-only engine state; no fabricated buildings, money or progression. Export editable master and full 2880x1520 proof images. Art proof only: not native Web screenshots, not approved, no gameplay integration until visual inspection. The proposed anchor file will become the shared runtime/render contract only after approval. No combat development or MGH changes.