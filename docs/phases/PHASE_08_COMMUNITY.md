# Phase 8 · Community & Cloud

Đồng bộ cá nhân tùy chọn đã có trong bản phát triển 1.1.0. Liên kết chia sẻ riêng đã có mã nguồn. Hồ sơ, thư viện cộng đồng, lượt thích và marketplace thuộc lộ trình tương lai.

## Đồng bộ cá nhân

- Vào **Cài đặt → Đồng bộ đám mây → Tiếp tục với Google**. Cùng tài khoản Google dùng chung theme có ảnh đóng gói, theme đang áp dụng, ghi chú và Liên kết nhanh đã lưu. Các tính năng trên máy dùng được khi chưa đăng nhập hoặc mất mạng.
- Theme có ảnh tự tải lên ở nền, trình chiếu hoặc Canvas được giữ trên thiết bị, cùng ghi chú và lối tắt thuộc theme đó. Mango hiển thị thông báo khi chỉnh ảnh, lưu bản sao theme và xem danh sách theme trong cài đặt đồng bộ. Thiết bị khác giữ bản hợp lệ đã tải trước đó nếu theme sau này đổi sang ảnh tự tải.
- Dữ liệu đồng bộ gửi theo bản ghi đã đổi và nhận theo mốc phiên bản. Xung đột hiển thị trong Cài đặt để chọn giữa bản trên máy và bản đám mây. Workspace vẫn được quản lý riêng trên mỗi hồ sơ.
- **Theme đã đồng bộ** liệt kê thiết kế đã lưu có nội dung khớp với phiên bản được Supabase xác nhận, gồm cả theme không áp dụng. Thiết kế vừa chỉnh nằm trong **Theme đang chờ đồng bộ** cho tới lần xác nhận kế tiếp. Mẫu có sẵn chưa chỉnh không có bản ghi thiết kế riêng trên đám mây.
- Thiết kế lưu nền, chữ, hiệu ứng, cấu hình widget, bố cục, vị trí, kích thước và trạng thái ẩn/hiện. Phần nội dung widget đồng bộ gồm ghi chú và Quick Links đã lưu. Danh sách việc, trạng thái hẹn giờ, vị trí Thời tiết và tùy chọn như lịch đổi theme thuộc về từng hồ sơ.
- SQL triển khai nằm trong [cloud-sync.sql](../supabase/cloud-sync.sql). Hồ sơ local đang liên kết một tài khoản để dữ liệu của tài khoản trước không được tự động gửi sang tài khoản khác.

## Liên kết chia sẻ riêng

- Mở **Chia sẻ theme** trên thanh trái của New Tab để chia sẻ thiết kế đang áp dụng, hoặc bấm **Chia sẻ** cạnh **Tìm theme** trong popup để chia sẻ bố cục, màu và hiệu ứng đang xem. **Theme của tôi → Chia sẻ theme** mở cùng hộp trên thiết kế đã lưu. Người tạo dùng tài khoản Google hiện có của Mango. Bản chia sẻ giữ bố cục, widget và hiệu ứng. Nội dung widget, tên riêng, liên kết, video và ngày riêng được thay bằng dữ liệu mẫu. Chữ tùy chỉnh dùng chữ mẫu Mango. Theme tham chiếu ảnh tự tải lên vẫn ở trên máy.
- Người nhận xem bố cục và ảnh động trên Cloudflare. Trang preview chạy cùng renderer New Tab và dùng cùng tài nguyên đóng gói. Khi đã cài Mango, **Mở trong Mango** mở bản xem trước trong extension. Có thể dán link trong **Theme của tôi → Nhập từ liên kết**. Chỉ **Lưu và áp dụng** mới đổi New Tab, đồng thời lưu thành thiết kế mới. **Lưu bản sao** giữ theme đang dùng.
- Liên kết dùng token trong URL fragment. Supabase trả snapshot qua RPC khi token còn hiệu lực và chặn ngay khi đã đủ 168 giờ hoặc người tạo tắt liên kết. Tác vụ Cron chạy mỗi 15 phút để xóa bản ghi hết hạn và log trên 168 giờ của chính tác vụ. Bản sao đã lưu trong extension tiếp tục sử dụng được.
- Người tạo có thể có tối đa 50 liên kết còn hiệu lực. Trang Cloudflare phục vụ JS, CSS và ảnh tĩnh. Dữ liệu link và cấu hình theme đi qua Supabase. Mỗi lần tải trang hoặc nhập lại đều kiểm tra trạng thái link. [Cấu hình triển khai](../SHARE_PREVIEW_DEPLOY.md)

## Các mục còn lại

- Đánh giá cloud sync với version/revision, thay đổi offline, xóa và xử lý tranh chấp. Thiết kế import và export để người dùng có thể rời dịch vụ.
- Đặt quyền riêng tư mặc định cho theme. Phân biệt bản xuất công khai với dữ liệu cá nhân. Xây quy trình kiểm duyệt, báo cáo quyền tác giả và gỡ nội dung.
- Ước tính dung lượng Blob, băng thông, giữ dữ liệu, hỗ trợ và chi phí. Duy trì chế độ local khi không đăng nhập hoặc dịch vụ gián đoạn.

Cổng quyết định gồm nhu cầu người dùng, thử nghiệm xung đột đồng bộ, yêu cầu vận hành, chính sách và ngân sách được duyệt.
