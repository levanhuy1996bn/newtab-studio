# Vấn đề và giới hạn đã biết

| Mục | Trạng thái và ảnh hưởng |
| --- | --- |
| Contact trả 503 khi xác minh reCAPTCHA trên Cloudflare | Đã sửa. Worker dùng chế độ `manual` và từ chối phản hồi chuyển hướng từ Google hoặc Supabase. Đã xác nhận Cloudflare thật trả 403 cho mã CAPTCHA giả. |
| Contact báo xác minh tạm thời không khả dụng do tải Google chưa xong | Đã sửa. Form chờ `grecaptcha.enterprise.ready()` rồi mới kiểm tra `execute()`. Chrome thật trên Cloudflare xác nhận nhận được token và Worker xác minh thành công. |
| Widget mờ rồi trượt lên lại khi rời chuột hoặc mất focus | Đã sửa. CSS giữ hoạt ảnh phát một lần và tạm dừng hoạt ảnh lặp thay vì khởi động lại. Chrome New Tab đã kiểm tra Tìm kiếm, Thêm lối tắt và Châm ngôn mỗi ngày. |
| Cộng đồng khi Supabase hạn chế yêu cầu vì chạm hạn mức | Danh sách cache còn hạn vẫn hiện. Các lần xem, áp dụng theme mới, gửi và duyệt cần API. Chrome giả lập HTTP 402 xác nhận bản sao đã áp dụng vẫn dùng được. |
| Form Lưu bản sao lẫn với phần chọn Workspace | Đã chuyển sang hộp riêng có ô tên rõ và một bộ chọn Workspace. Cùng kiểu hộp được dùng khi đổi tên hoặc tạo Workspace. |
| Nút Background Studio dịch khi hiện Draft saved | Đã dành một dòng riêng cho trạng thái. Chrome xác nhận hàng nút và khung xem giữ nguyên vị trí. |
| Khung xem nhỏ khó đánh giá vùng cắt và chồng lấn widget | Chỉnh theme dùng toàn bộ viewport New Tab. Popup thư viện có Xem như New Tab để kiểm tra trước khi áp dụng. Chrome đã đối chiếu vùng cắt và vị trí widget. |
| Lưu theme mới bị vô hiệu hóa khi thiếu tên hoặc ảnh | Đã thêm viền và gợi ý vào ô Tên. Nút lưu hiện báo nội dung còn thiếu và đưa con trỏ về ô tên khi cần. Đã kiểm tra trên Chrome New Tab. |
| Nút Tùy chỉnh, ô Workspace và nút trong hộp Chia sẻ | Đã điều chỉnh chiều cao và kiểu dáng trên thẻ theme, tăng cỡ chữ ô Workspace, và sửa màu chữ trên nút và ô nhập trong hộp nền tối. Đã kiểm tra trên Chrome. |
| Ô nhập liên kết Mango khó thấy | Đã thêm viền, chiều cao 44 px, gợi ý dán liên kết và viền vàng khi tương tác. Ô tên theme và URL trong hộp Chia sẻ dùng cùng kiểu. |
| Git | Dự án dùng nhánh `develop`. Khi bàn giao, so sánh thay đổi với [HANDOVER.md](HANDOVER.md). |
| Dữ liệu Chrome | Dữ liệu IndexedDB và tùy chọn gắn với hồ sơ Chrome hiện tại. Từ 1.1.0, dùng Nhập và sao lưu để chuyển dữ liệu. Tệp chuyển tối đa 160 MiB. |
| Khoảng trống ngoài vùng kéo widget | Đã xử lý ở 1.1.0. Vùng kéo phủ hết phần nội dung New Tab bên cạnh thanh công cụ. |
| Nút chuyển châm ngôn nhảy theo độ dài câu | Đã xử lý ở 1.1.0. Hai nút nằm ở đáy widget và phần nội dung dài cuộn riêng. |
| Lanterns After Rain trông tĩnh khi xem thử | Tăng độ lay của tóc và vạt áo. Công tắc Ảnh động có ngay dưới ảnh và nút Xem riêng hình nền tạm ẩn các tiện ích che nhân vật trong màn xem trước. |
| Đầu và gạch đường bị kéo theo ảnh động | Giới hạn chuyển động theo từng vùng tóc, vạt áo, tua đèn và cụm lá. Kiểm tra trên Chrome xác nhận các vùng tai, cổ và gạch đường giữ nguyên. |
| Bãi cát, thuyền và người bị kéo theo mặt nước | Đã chỉnh vùng sóng và hồ theo ảnh gốc. Kiểm tra New Tab với Boats at Low Tide, Ember Tide, Islands in Blue và Watching the Reservoir. |
| Núi và mây bị kéo giãn trong ảnh động | Đã tách mây trôi ngang khỏi chuyển động nước, giữ đường núi và đường chân trời cố định. Thu vùng lá và lau theo cảnh. |
| Phải đóng xem trước để mở theme khác | Đã thêm duyệt theo danh sách mở và tìm theme ngay trong dialog. |
| Cổng rung, mái và cành bị kéo trên một số cảnh | Đã sửa Village After Rain, Stone Village Square, Roofs in the Clouds và Castle at Blue Hour. Kiểm tra khung hình trên Chrome ở các vùng cố định. |
| Cành rung, nền bị co giãn hoặc mây đứng yên | Thu vùng lá theo từng cảnh, tách mây khỏi vùng địa hình và giữ Làng mái rêu ở dạng tĩnh. |
| Sườn đồi, thân cây và đường sát vùng ảnh động | Đã rà 51 ảnh và chỉnh thêm 10 cảnh. Chrome xác nhận vùng lấy mẫu bên ngoài các mặt nạ giữ nguyên. |
| Vùng đá, thân cây, đồi và trời bị kéo theo gió | Đã thu vùng động trong sáu cảnh được báo. Chrome xác nhận vùng lấy mẫu của đá, thân, đồi, cỏ và các mảng trời cần giữ nguyên. |
| Bản nháp | Các trình chỉnh nền, chữ, canvas và hiệu ứng giữ bản nháp cục bộ. Lịch sử undo/redo vẫn thuộc phiên hiện tại. |
| Dữ liệu widget | Ghi chú được lưu bằng nút **Lưu**. Hai lần lưu cùng ghi chú dùng nội dung lần ghi sau. Sau khi xóa một lớp, bản ghi cá nhân của ID đó được giữ cục bộ để hỗ trợ vòng đời thiết kế. |
| Bộ lọc Thiên nhiên | Đã sửa từ 0.6.7. Ảnh phong cảnh anime được gắn thêm nhãn Thiên nhiên và mục này tăng từ 2 lên 21 ảnh. |
| Ảnh Doraemon | Bản 1.1.0 có năm ảnh trong nhóm Doraemon. ImageGen chặn hai ảnh nguồn còn lại, gồm hòa nhạc ngoài vũ trụ và ngắm trăng trên mái nhà. |
| Biển tên Học viện trên wallpaper | Đã khôi phục cả chữ VWA xanh và hàng chữ đỏ trên hai cạnh mái trong ảnh Đại lộ dưới mây nhạt và ảnh thu nhỏ của bản 1.1.0. |
| Biểu tượng Chrome hiển thị xám | Đã xác minh logo màu trên nhãn NewTab Studio và nút cạnh thanh địa chỉ sau khi bật và nạp lại tiện ích 1.1.0 trong hồ sơ Chrome người dùng. |
| Đồng hồ kim có thanh cuộn | Đã xử lý ở 1.1.0. Mặt đồng hồ vừa với khung và tắt cuộn ngang/dọc ở Canvas tự do và chế độ thẻ hẹp. |
| Countdown chỉ có lời nhắc chọn ngày | Đã xử lý ở 1.1.0. Thẻ Countdown trên New Tab mở ô chọn ngày ngay khi được bật và dùng Chỉnh tiện ích để đổi ngày đã lưu. |
| Countdown giữ kiểu tím khi đang chỉnh | Đã xử lý ở 1.1.0. Chọn kiểu cập nhật mẫu ngay cả khi ngày còn trống. Tựa dài của kiểu Vòng tròn xuống dòng trong mặt vòng. |
| Thời tiết | Vị trí phụ thuộc cài đặt Chrome và hệ điều hành. Khi Open-Meteo tạm không phản hồi, widget có thể hiện dự báo gần nhất kèm thông báo. [Đặc tả Phase 5](docs/phases/PHASE_05_WIDGETS.md) |
| YouTube | Video bị chủ kênh chặn nhúng và khung dưới 200 × 200 px có thể mở bằng liên kết **Mở trên YouTube**. Trình phát nhúng cần quyền tùy chọn cho YouTube. |
| Search trên bản gửi Store | Bản 1.2.0 dùng Chrome Search API và công cụ tìm kiếm mặc định của hồ sơ hiện tại. [FAQ Chrome Web Store](https://developer.chrome.com/docs/webstore/program-policies/quality-guidelines-faq) |
| Forest Hour vẫn hiện cảnh báo khi đổi theme | 1.1.0 tách trạng thái của theme đang dùng khỏi danh sách mọi theme dùng ảnh riêng. Preset đã lưu ảnh bằng bản cũ có thể lấy lại hình nền qua Nền gốc của theme. |
| Phạm vi QA | Smoke test Phase 1–5 đã chạy trên Chrome headless với hồ sơ tạm. Phạm vi kiểm tra và kết quả theo từng mốc nằm trong PROGRESS.md. |

Ghi lỗi mới kèm cách tái hiện, ảnh hưởng và trạng thái sửa. [Tiến độ](PROGRESS.md) · [Bàn giao](HANDOVER.md)
