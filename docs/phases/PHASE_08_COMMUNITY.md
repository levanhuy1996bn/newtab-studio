# Phase 8 · Community & Cloud

Đồng bộ cá nhân tùy chọn, liên kết chia sẻ riêng và bản đầu của thư viện cộng đồng đã có mã nguồn. Hồ sơ công khai, lượt thích và marketplace thuộc lộ trình tương lai.

## Đồng bộ cá nhân

- Vào **Cài đặt → Đồng bộ đám mây → Đăng nhập bằng Google**, rồi chọn **Bật đồng bộ** nếu muốn. Phiên Google dùng chung với Mango PRO. **Tắt đồng bộ** giữ đăng nhập và ngừng gửi hoặc tải dữ liệu đồng bộ. Cùng tài khoản Google dùng chung thiết kế đủ điều kiện, theme đang áp dụng, ghi chú và Liên kết nhanh đã lưu. Các tính năng trên máy dùng được khi chưa đăng nhập hoặc mất mạng.
- Theme có ảnh tự tải lên ở nền, trình chiếu hoặc Canvas được giữ trên thiết bị, cùng ghi chú và lối tắt thuộc theme đó. Mango hiển thị thông báo khi chỉnh ảnh, lưu bản sao theme và xem danh sách theme trong cài đặt đồng bộ. Thiết bị khác giữ bản hợp lệ đã tải trước đó nếu theme sau này đổi sang ảnh tự tải.
- Dữ liệu đồng bộ gửi theo bản ghi đã đổi và nhận theo mốc phiên bản. Xung đột hiển thị trong Cài đặt để chọn giữa bản trên máy và bản đám mây. Workspace vẫn được quản lý riêng trên mỗi hồ sơ.
- **Theme đã đồng bộ** liệt kê thiết kế đã lưu có nội dung khớp với phiên bản được Supabase xác nhận, gồm cả theme không áp dụng. Thiết kế vừa chỉnh nằm trong **Theme đang chờ đồng bộ** cho tới lần xác nhận kế tiếp. Mẫu có sẵn chưa chỉnh không có bản ghi thiết kế riêng trên đám mây.
- Thiết kế lưu nền, chữ, hiệu ứng, cấu hình widget, bố cục, vị trí, kích thước và trạng thái ẩn/hiện. Phần nội dung widget đồng bộ gồm ghi chú và Quick Links đã lưu. Danh sách việc, trạng thái hẹn giờ, vị trí Thời tiết và tùy chọn như lịch đổi theme thuộc về từng hồ sơ.
- SQL triển khai nằm trong [cloud-sync.sql](../supabase/cloud-sync.sql). Có thể đăng nhập tài khoản khác trong cùng hồ sơ để dùng PRO. Đồng bộ vẫn gắn với tài khoản đã liên kết để dữ liệu trên máy không bị tự động gửi sang tài khoản khác.

## Liên kết chia sẻ riêng

- Mở **Chia sẻ theme** trên thanh trái của New Tab để chia sẻ thiết kế đang áp dụng, hoặc bấm **Chia sẻ** cạnh **Tìm theme** trong popup để chia sẻ bố cục, màu và hiệu ứng đang xem. **Theme của tôi → Chia sẻ theme** mở cùng hộp trên thiết kế đã lưu. Người tạo dùng tài khoản Google hiện có của Mango. Bản chia sẻ giữ bố cục, widget và hiệu ứng. Nội dung widget, tên riêng, liên kết, video và ngày riêng được thay bằng dữ liệu mẫu. Chữ tùy chỉnh dùng chữ mẫu Mango. Theme tham chiếu ảnh tự tải lên vẫn ở trên máy.
- Người nhận xem bố cục và ảnh động trên Cloudflare. Trang preview chạy cùng renderer New Tab và dùng cùng tài nguyên đóng gói. Khi đã cài Mango, **Mở trong Mango** mở bản xem trước trong extension. Có thể dán link trong **Theme của tôi → Nhập từ liên kết**. Chỉ **Lưu và áp dụng** mới đổi New Tab, đồng thời lưu thành thiết kế mới. **Lưu bản sao** giữ theme đang dùng.
- Liên kết dùng token trong URL fragment. Supabase trả snapshot qua RPC khi token còn hiệu lực và chặn ngay khi đã đủ 168 giờ hoặc người tạo tắt liên kết. Tác vụ Cron chạy mỗi 15 phút để xóa bản ghi hết hạn và log trên 168 giờ của chính tác vụ. Bản sao đã lưu trong extension tiếp tục sử dụng được.
- Người tạo có thể có tối đa 50 liên kết còn hiệu lực. Trang Cloudflare phục vụ JS, CSS và ảnh tĩnh. Dữ liệu link và cấu hình theme đi qua Supabase. Mỗi lần tải trang hoặc nhập lại đều kiểm tra trạng thái link. [Cấu hình triển khai](../SHARE_PREVIEW_DEPLOY.md)

## Thư viện Cộng đồng

- **Thư viện theme → Cộng đồng** hiển thị theme đã duyệt. Tìm tên không dấu, tải 20 thẻ một lần và dùng Xem thêm để tải trang kế tiếp. Chrome giữ tối đa 24 trang metadata trong 15 phút. Mở tab thường không tải danh sách. Xem thử và Áp dụng lấy cấu hình đã duyệt. Áp dụng tạo bản sao và dữ liệu widget mẫu trên máy.
- **Thư viện theme → Của tôi → Gửi lên Cộng đồng** dùng ảnh nền hoặc trình chiếu có sẵn. Ảnh tự tải lên trong nền, trình chiếu hay canvas không đủ điều kiện. Người gửi đăng nhập Google, nhập tên và mô tả tùy chọn, rồi xem cùng bản mẫu mà người duyệt sẽ thấy. Thẻ hiển thị trạng thái và lý do nếu có. Bản bị từ chối có thể sửa rồi gửi lại. Mỗi tài khoản có tối đa 10 bản chờ và 100 thiết kế đã từng gửi. Giới hạn kích thước cấu hình là 64 KiB.
- Hộp gửi thông báo giới hạn mỗi tài khoản là **2 lượt trong 24 giờ và 10 lượt trong 30 ngày**, tính theo thời gian trượt. Lượt gửi mới và lượt gửi lại sau khi bị từ chối đều được tính sau khi lưu thành công. Gửi trùng một theme đang chờ hoặc đã duyệt trả lại trạng thái hiện tại. Hạn mức tính từ khi chạy bản SQL có bộ đếm lượt gửi.
- Màn duyệt nằm tại **/admin/community** trên web Cloudflare. **/admin** là Dashboard với điều hướng bên trái trên màn rộng và phía trên trên màn hẹp. Chỉ tài khoản có quyền duyệt mới thấy hàng chờ. Người duyệt xem theme, duyệt đăng, từ chối kèm lý do tùy chọn hoặc gỡ theme đã đăng. Sau khi Supabase xác nhận, màn duyệt giữ các theme còn lại. Nếu lưu lỗi, theme đang xem và lý do vẫn còn để thử lại. Bản đã áp dụng trên máy vẫn sử dụng được sau khi bị gỡ. Link riêng tiếp tục hết hạn sau 7 ngày.
- **Cộng đồng → ⋯ → Báo cáo theme** mở form lý do và chi tiết tùy chọn. Người dùng đã đăng nhập Google tiếp tục ngay. Người chưa đăng nhập có thể đăng nhập trong form bằng phiên dành riêng cho báo cáo. Mỗi tài khoản gửi được một báo cáo cho mỗi theme. Báo cáo, lý do và chi tiết chỉ có trong hàng chờ riêng cho người duyệt.
- Dashboard **/admin/reports** có mục **Chờ xử lý** và **Đã xử lý**. Chỉ quyết định **Gỡ theme** có xác nhận mới ngừng đăng phiên bản được báo cáo. **Bỏ qua báo cáo** chỉ đóng báo cáo. Báo cáo cũ không thể gỡ phiên bản đã chỉnh sửa và đăng lại.
- Hai trang duyệt và báo cáo dùng ảnh nền thu nhỏ. Bấm ảnh mở **Xem như New Tab** toàn vùng nội dung của tab với cấu hình và dữ liệu mẫu của bản đang xem. Esc quay lại mục đang mở và giữ trạng thái của form. Mở và thoát preview không gọi thêm RPC.

### Bật trên Supabase

1. Trong SQL Editor của dự án đang dùng, chạy toàn bộ [theme-community.sql](../supabase/theme-community.sql). Supabase lưu dữ liệu trong schema riêng và chỉ cấp truy cập qua các RPC tương ứng. Danh sách ảnh hợp lệ nằm trong migration. Cập nhật danh sách này khi bổ sung ảnh đóng gói.
2. Đăng nhập Google vào Mango với tài khoản dùng để duyệt. Trong **Authentication → Users**, lấy UUID của chính tài khoản đó. Chạy lệnh sau trong SQL Editor sau khi thay UUID mẫu.

```sql
insert into mango_private.community_reviewers (user_id)
values ('THAY_BANG_UUID_CUA_BAN'::uuid)
on conflict do nothing;
```

3. Dựng và nạp lại extension để kiểm tra tab Cộng đồng và gửi theme. [Cấu hình đăng nhập và deploy Dashboard](../SHARE_PREVIEW_DEPLOY.md#triển-khai-dashboard-quản-trị-cộng-đồng) trên cùng Worker đang phục vụ preview chia sẻ.

Nếu Cộng đồng đã được bật trước khi thêm hạn mức, chạy lại toàn bộ `theme-community.sql` để tạo bộ đếm và cập nhật RPC gửi. Lệnh giữ các theme đã có và danh sách tài khoản duyệt.

Để bật báo cáo trong dự án đã chạy Cộng đồng, chạy thêm [theme-community-reports.sql](../supabase/theme-community-reports.sql). Dùng lại cấu hình Google hiện có. Build và reload extension cho form báo cáo, rồi deploy web preview cho hàng chờ trên Dashboard.

## Các mục còn lại

- Đánh giá cloud sync với version/revision, thay đổi offline, xóa và xử lý tranh chấp. Thiết kế import và export để người dùng có thể rời dịch vụ.
- Đặt quyền riêng tư mặc định cho theme. Phân biệt bản xuất công khai với dữ liệu cá nhân. Xây quy trình kiểm duyệt, báo cáo quyền tác giả và gỡ nội dung.
- Ước tính dung lượng Blob, băng thông, giữ dữ liệu, hỗ trợ và chi phí. Duy trì chế độ local khi không đăng nhập hoặc dịch vụ gián đoạn.

Cổng quyết định gồm nhu cầu người dùng, thử nghiệm xung đột đồng bộ, yêu cầu vận hành, chính sách và ngân sách được duyệt.
