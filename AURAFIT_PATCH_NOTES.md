# AuraFit — Asset integration patch

Giải nén toàn bộ file ZIP vào **thư mục gốc** `aurafit-daily-runway-main`, cho phép ghi đè file cùng tên. Chạy `npm ci`, sau đó `npm run preview`. Trong playtest, mở `/cheat/unlock-all` nếu muốn thử ngay toàn bộ 150 món; kho đồ và shop vẫn sử dụng điều kiện sở hữu bình thường.

## Đã thay đổi
- Thêm 65 món đồ trong Asset.zip vào catalog và 65 ảnh WebP trong suốt; tên đồ tiếng Việt, giá, điểm và kiểu thời trang được gán đầy đủ.
- Cắt khoảng trống ảnh khi hiển thị và căn đồ theo vị trí đầu/áo/quần/giày/phụ kiện trên sprite 160×200; giữ riêng ảnh nguồn và ảnh preview. Bổ sung móc treo, xếp nghiêng khi chưa rê chuột, hiện rõ khi rê lên trong tủ.
- Chong chóng dùng bốn cánh pixel quay quanh trục ở 16 FPS thay cho thanh màu ngang giả lập.
- Playtest server phục vụ WebP đúng MIME và hiển thị tổng 150 món.
- Các hệ 10 đối thủ, ba lượt giám khảo không lặp, catwalk trước chấm điểm, loại sau vòng, 3 hòm chọn 1, hơn 5.000 biến thể câu hỏi và ghi nhớ câu đã gặp đã có trong source gốc và được giữ nguyên.

## Giới hạn hình ảnh
Bộ Asset.zip là **ảnh đồ rời nhìn từ phía trước**, không chứa sprite đồ sau lưng / góc nghiêng, tay cầm theo từng tư thế, hoặc ảnh nhân vật/NPC mới. Trang phục mới được căn trực tiếp trên các góc nhìn hiện có; ở góc quay ra sau hoặc một số dáng tay cầm, chi tiết chưa thể khớp hoàn toàn như sprite vẽ riêng. Muốn xử lý triệt để phần này cần cung cấp/bổ sung sprite của cùng món ở các góc và các frame động tương ứng. Không nên hiểu việc căn ảnh hiện tại là đã vẽ lại toàn bộ nhân vật.

Đã chạy `npm run test:types`, `npm run lint`, `npm run test:unit` (15/15) và `npm run build`; endpoint game, init và WebP trong playtest trả về 200.
