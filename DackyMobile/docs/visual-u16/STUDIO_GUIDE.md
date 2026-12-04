# Studio mỹ thuật trong IMAGEGEN HOLD

Tại thư mục `DackyMobile`, chạy `npm run build`. Mở repo qua máy chủ HTTP cục bộ rồi vào `docs/visual-u16/GALLERY.html?runtime=/dist/` nếu `dist/` được phục vụ từ gốc đó. Tham số `runtime` trỏ tới thư mục build cùng origin. World Map Studio dùng atlas và hàm dựng địa hình MAP02 từ bản build.

- UI dùng lại các bộ frame, button, HUD và dấu phẩm chất Huyền Mặc trong repo. Mỗi mẫu giữ trạng thái nghiệm thu của bộ nguồn.
- City Studio đặt 27 sprite ART13 có sẵn theo tọa độ CITY05 R4 và so sánh với điểm neo ART13. Phân khu lấy từ CITY01. Bóng và hiệu ứng có công tắc riêng.
- World Map Studio tra cứu theo 730 vị trí D06. Chọn loại địa điểm, tìm theo tên hoặc mã, rồi kéo camera, chọn mức zoom hoặc bật footprint. Cứ điểm và đại trận chưa có liên kết sprite có thể xem theo tọa độ và footprint. Bản nhập WORLD03 hiển thị trên cùng nền MAP02.
- Các Studio asset tra cứu bằng ID, đo kích thước và alpha từ ảnh giải mã, so sánh artwork và xuất ảnh xem trước. Các mẫu VFX từ client nằm trong Studio kỹ năng. Dùng bộ mockup hiện có theo trang bốn màn.

## Đối chiếu định danh

Chạy `python3 docs/visual-u16/art_inventory.py /tmp/dacky-art-audit.json`. Báo cáo kiểm tra ID so với dataset tương ứng và kiểm tra footprint, tệp, SHA-256 cùng danh mục 80 mockup. Liên kết tìm thấy là ứng viên tái sử dụng. Danh sách lô chưa có ảnh mới nằm trong `IMAGEGEN_PENDING.json`.

## Nhập artwork

Chạy `python3 docs/visual-u16/import_artwork.py /path/to/batch.json /path/to/new-review-folder` với Pillow. Mỗi lô có `atlas`, `canvas: [width, height]`, `canvasAnchor: [x, y]` và `entries`. Mỗi dòng có `key` trong registry, `role` đã đăng ký, đường dẫn tương đối `file`, `sha256`, `provenance`, điểm `anchor: [x, y]` theo pixel của ô gốc và tùy chọn `rect: [x, y, width, height]` nếu tách từ sheet. Script giữ tọa độ của điểm neo khi cắt biên alpha và đặt lên canvas chuẩn. Atlas có vùng đệm và bảng tọa độ từng sprite.

Với `WORLD03-R3`, cung cấp đúng một sprite `world` trên một ID `MOUNTAIN/…` đại diện cho mỗi họ. Kết quả gắn sprite vào các ID cùng họ trong snapshot, theo đúng tên nguồn. Dùng nút **Mở WORLD03** để xem gói kết quả. Các Studio nhân vật, vật phẩm và kỹ năng mở gói thông qua **Mở lô artwork**. Tất cả lô xuất mang trạng thái chờ nghiệm thu.
