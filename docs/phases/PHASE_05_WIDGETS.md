# Phase 5 · Widget System & Layout Presets

Phụ thuộc canvas và lớp lưu trữ. Registry widget định nghĩa schema, mặc định, editor form và renderer theo loại.

1. Làm Clock số/kim, Date & Greeting, Search, Quick Links và Calendar theo locale. Tìm kiếm mã hóa chuỗi và điều hướng khi submit. Quick Links chỉ nhận http/https.
2. Thêm Todo, Notes, Daily Quote, Pomodoro và Countdown. Lưu Todo/Notes riêng khỏi theme. Timer lưu mốc đích để tính lại khi tab ẩn hoặc mở lại. Cảnh báo bằng UI cục bộ.
3. Tạo layout preset theo nhóm công việc, tối giản và học tập. Mỗi lần thêm vào canvas tạo ID mới. Bố trí lại khi thiếu chỗ.
4. Đánh giá Weather riêng nếu có nguồn miễn phí phù hợp quyền riêng tư, điều khoản và offline fallback. Weather không phải điều kiện nghiệm thu.

Nghiệm thu bằng đổi ngôn ngữ, qua nửa đêm, mở lại timer, chỉnh danh sách từ hai tab và export bản thiết kế với lớp cá nhân được tách riêng.

## Hành vi bản 0.5.0

- Trong Visual Editor, mở **Tiện ích và bố cục** để thêm 11 loại widget hoặc chọn bố cục Tối giản, Công việc, Học tập. Chèn preset là một bước undo và tạo ID mới cho mỗi lớp. Công cụ thử dời và thu nhỏ cả bố cục khi vùng mặc định đã có lớp.
- Widget hoạt động tương tác trên New Tab. Màn hình từ 720 px trở xuống hiển thị các widget theo luồng thẻ bên dưới khung nền để dễ thao tác. Đồng hồ mặc định ẩn khi canvas đã có một widget đồng hồ hiện.
- Todo, Notes và trạng thái timer lưu theo ID lớp trong IndexedDB. Notes dùng nút **Lưu**. Pomodoro cho phép chuyển giữa Tập trung và Nghỉ. Timer đang chạy dùng mốc đích, hiển thị báo hết giờ trong widget.
- **Xuất bố cục** tải JSON của bản nháp thiết kế, gồm preset, cấu hình nền và chữ, lớp canvas và tham chiếu ảnh. Danh sách việc, nội dung ghi chú, phiên timer và tệp nhị phân thuộc các luồng lưu riêng. Nhập/xuất theme đầy đủ và backup/restore thuộc Phase 7.
- Weather để lại cho lần đánh giá riêng về nguồn. Open-Meteo cần tọa độ cho dự báo và giới hạn API miễn phí cho mục đích phi thương mại. [Tài liệu dự báo](https://open-meteo.com/en/docs) · [Điều kiện API](https://open-meteo.com/en/pricing#api-plans)

## Tự sắp xếp trong bản 0.5.3

- Trong Visual Editor, chọn **Tự sắp xếp** ở **Bố cục tiện ích trên tab mới**. Dùng mũi tên để đổi thứ tự, chọn **Xem thử** để xem các hàng thẻ và bấm **Áp dụng canvas** để lưu cho theme.
- Trên New Tab, các thẻ tự xuống hàng và giữ thứ tự. Tab cuộn dọc khi thiếu chỗ. Widget bị ẩn tiếp tục ẩn. Chữ và các lớp trang trí còn nằm trong cảnh nền.
- **Canvas tự do** dùng lại vị trí, kích thước, góc xoay và thứ tự lớp đã lưu. Theme cũ mặc định dùng chế độ này với cách hiển thị thẻ ở chiều rộng từ 720 px trở xuống.

## Chỉnh nhanh trên New Tab từ 0.6.6

- Mở **Chỉnh tiện ích** ở thanh trái để chọn widget đang hiển thị. Ẩn rồi bật lại giữ vị trí, cấu hình và dữ liệu cá nhân của đúng ID lớp.
- Kéo trên New Tab hoặc chọn widget và dùng phím mũi tên. Bấm **Lưu** để áp dụng cho theme hoặc **Hủy** để bỏ bản nháp. Thay đổi vị trí sẽ chuyển theme từ Tự sắp xếp sang Canvas tự do khi lưu. Màn hình hẹp tiếp tục dùng thẻ phân trang khi đã đóng trình chỉnh.
- Trên New Tab, widget ở Canvas tự do có thể kéo tới bốn mép vùng nội dung bên cạnh thanh công cụ. Các lớp trang trí trên New Tab và mặt phẳng trong Visual Editor vẫn dùng tỷ lệ 16:9.
- Mỗi widget dùng mặt kính có thanh chỉnh độ đậm nền. Mặc định 26%, giữ độ đậm chữ độc lập với màu nền.
- Widget Đồng hồ hiện giờ chữ lớn và ngày trên nền trong suốt, không có thanh chỉnh độ đục. Mặc định đồng hồ giữ vị trí bên trái New Tab. Dùng Chỉnh tiện ích để ẩn, hiện hoặc dời đồng hồ.
- Với preset chưa lưu canvas, Search nằm trên Quick links ở bên phải và Daily quote nằm ở góc dưới phải. Trên cửa sổ hẹp, các tiện ích tương tác xếp dọc dưới đồng hồ.
- Khi bản build có cấu hình Supabase, Daily Quote đọc thêm nguồn châm ngôn đã xuất bản. Widget dùng bộ câu trên máy ngay khi mở tab. Nếu đã qua 24 giờ, một tab đang hiển thị sẽ kiểm tra cập nhật cho cả hồ sơ Chrome.

## Lối tắt trên New Tab từ 0.6.8

- Bật **Liên kết nhanh** trong **Chỉnh tiện ích**. Ở mục **Đã lưu**, thêm qua nút dấu cộng, sửa và gỡ trong **Cài đặt lối tắt**. Lối tắt đã lưu gắn với ID widget và được lưu cục bộ.
- Các lối tắt mẫu dùng logo đóng gói trong tiện ích. Chọn **Dùng biểu tượng trang web của Chrome** để hiển thị favicon cho trang tự thêm khi hồ sơ Chrome đã có biểu tượng đó. [Chrome for Developers](https://developer.chrome.com/docs/extensions/how-to/ui/favicons)
- **Hay truy cập** xếp theo số lượt truy cập của tối đa 1.000 URL mới nhất được Chrome trả về trong 90 ngày. **Mới truy cập** xếp theo thời điểm mở. Mỗi mục lịch sử hiển thị tối đa tám kết quả HTTP(S). Kết quả tự cập nhật khi Chrome báo lịch sử thay đổi. [Chrome History API](https://developer.chrome.com/docs/extensions/reference/api/history)
- Hai chế độ lịch sử dùng cùng quyền `history` tùy chọn và chỉ gọi API sau khi quyền đã được cấp. Khi bị thu hồi quyền, widget hiện trạng thái yêu cầu cấp quyền lại. [Chrome Permissions API](https://developer.chrome.com/docs/extensions/reference/api/permissions)

## Kiểu chữ, kích thước và đồng hồ từ 1.1.0

- Trong **Chỉnh tiện ích**, chọn widget và kéo góc dưới bên phải để thay đổi kích thước. Dùng Alt và phím mũi tên, hoặc đưa tiêu điểm tới tay nắm rồi dùng phím mũi tên. Lưu kích thước chuyển Tự sắp xếp sang Canvas tự do. Màn hẹp vẫn dùng thẻ phân trang.
- Đồng hồ kim có bốn mặt Trắng ngà, Xanh đêm, Xanh xô thơm và Đồng ấm. Chọn chữ số, vạch hoặc chấm và tùy chọn kim giây. Mặt đồng hồ tự vừa thẻ, với hai trục cuộn tắt.
- Widget dùng Be Vietnam Pro, phần nội dung Châm ngôn dùng Lora. Hai kiểu chữ được đóng gói cục bộ. [Nguồn Be Vietnam Pro](https://github.com/google/fonts/tree/main/ofl/bevietnampro) · [Giấy phép OFL](../../public/fonts/be-vietnam-pro-OFL.txt)
- **Đếm ngược** nhận ngày, giờ và tên sự kiện trên thẻ New Tab khi chưa có ngày. Để đổi ngày hoặc kiểu đã lưu, mở **Chỉnh tiện ích** và chọn bộ đếm, hoặc dùng Visual Editor. Ba kiểu Thẻ tím, Vòng tròn và Tờ lịch hiển thị ngay trên Canvas chỉnh sửa, với ngày minh họa khi chưa chọn ngày. Nếu bỏ trống giờ, mốc là đầu ngày theo múi giờ thiết bị. Mỗi theme có tối đa ba Countdown. Trong 72 giờ cuối, nhãn **Sắp đến** đổi màu nhẹ và giữ dạng tĩnh khi bật giảm chuyển động hoặc chế độ hiệu năng.
- Đồng hồ số, Đồng hồ kim, Ngày và lời chào, Tìm kiếm và Liên kết nhanh dùng nền trong suốt và độ đục cố định. Đồng hồ kim vẫn giữ tùy chọn mặt số. Timer và Pomodoro được bỏ khỏi danh sách widget và được bỏ qua khi mở bố cục cũ. Bố cục mẫu Học tập dùng Đếm ngược theo ngày.
- **Thời tiết** hiển thị nhiệt độ và biểu tượng hiện tại cho Vị trí của tôi và sáu thành phố trên cùng một thẻ. Sáu thành phố tải tự động bằng một yêu cầu theo lô và có bộ nhớ đệm riêng. Vị trí của tôi chỉ gọi định vị sau khi được bật, gửi tọa độ làm tròn đến hai chữ số thập phân và có thể tắt riêng. Biểu tượng thông tin cạnh tiêu đề dẫn đến nguồn và giấy phép. [Tài liệu Open-Meteo](https://open-meteo.com/en/docs)
- Châm ngôn mỗi ngày hiện mặc định ở góc dưới bên phải của preset chưa lưu canvas. Widget xoay vòng 34 mục theo ngày địa phương, gồm 8 câu biên soạn trước đó và 26 đoạn Kinh Thánh. Hai mũi tên ở đáy thẻ cho xem câu trước hoặc câu sau. Khi tự chuyển, câu ngắn hiển thị 12 giây và đoạn trên 220 ký tự hiển thị 20 giây. Có nút tạm dừng và tiếp tục. Chế độ hiệu năng và tùy chọn giảm chuyển động giữ điều hướng thủ công. Mở tab mới hoặc sang ngày mới trở về câu của ngày đó. Widget hiện sách, chương và câu cho trích dẫn Kinh Thánh. Bản Anh trích từ World English Bible theo thứ tự sách Công giáo. Bản Việt giữ lời người dùng cung cấp. Các đoạn dài có vùng cuộn riêng. [Nguồn World English Bible](https://ebible.org/Scriptures/details.php?id=eng-web-c)
- **YouTube** cho tối đa một widget mỗi theme. Thêm từ Chỉnh tiện ích hoặc Visual Editor, dán link video và lưu để giữ vị trí và kích thước. Chỉ khởi tạo iframe sau khi người dùng bấm **Phát tại đây** và cấp quyền YouTube nếu được hỏi. Khi vùng phát nhỏ hơn 200 × 200 px, dùng **Mở trên YouTube** hoặc tăng kích thước. Tab mới và trang xem thử chỉ hiển thị thẻ chờ. Có nút đóng trình phát ngay trên thẻ. [Yêu cầu trình phát](https://developers.google.com/youtube/terms/required-minimum-functionality)
- Search gọi `chrome.search.query` để mở kết quả trong tab hiện tại bằng công cụ tìm kiếm mặc định của Chrome. Khi đọc thiết kế cũ, giao diện giữ widget và bố cục. [Chrome Search API](https://developer.chrome.com/docs/extensions/reference/api/search)

## Bố cục có sẵn trong 1.2.0

- Mở hình nền trong Thư viện hoặc chọn ảnh trong **Tạo theme từ ảnh** để thử Thoáng, Hằng ngày, Tập trung, Sắp tới và Chỉ hình nền ngay trên ảnh đang chọn. Hằng ngày được chọn sẵn cho thiết kế mới. Cả năm mẫu có một Châm ngôn mỗi ngày ở góc dưới bên phải, kể cả Chỉ hình nền.
- Khi theme có bố cục đã lưu hoặc bản nháp canvas, màn xem trước ưu tiên bố cục hiện tại. Áp dụng mẫu mới tạo bản sao trong **Theme của tôi** và giữ thiết kế nguồn. Mỗi lớp widget mới có ID riêng và dùng trình chỉnh tiện ích hiện có.
- Màn xem trước minh họa dự báo, nội dung ghi chú, việc cần làm và sự kiện đếm ngược. Theme đã áp dụng dùng dữ liệu thực do người dùng thiết lập.

## Thêm mẫu bố cục

- Bắt đầu ngày nhóm lời chào, đồng hồ kim và thời tiết. Lên kế hoạch dùng lịch, việc cần làm và Countdown kiểu tờ lịch. Góc thư giãn đặt YouTube cạnh đồng hồ và Liên kết nhanh. Người dùng chọn video của riêng họ và bấm phát khi muốn xem.
- Thanh mẫu cuộn ngang bằng nút hai bên, bàn di chuột và thao tác vuốt. Tám mẫu đều giữ Châm ngôn mỗi ngày ở góc dưới phải. Hằng ngày tiếp tục được chọn sẵn khi tạo theme.

## Nhóm Liên kết nhanh

- Các liên kết đã lưu nằm trong nhóm **Mặc định**. Để tạo nhóm đầu tiên, mở **Cài đặt lối tắt** và chọn **Thêm nhóm**. Sau khi có nhóm riêng, dùng bộ chọn bên cạnh tiêu đề Liên kết nhanh để đổi nhóm hoặc thêm nhóm tiếp theo.
- Nhóm vừa tạo mở ngay. Nút **+** thêm vào nhóm đang mở. Mỗi widget hỗ trợ tối đa 12 nhóm tùy chỉnh và 12 liên kết mỗi nhóm. Nguồn **Gần đây** và **Thường truy cập** vẫn dùng lịch sử theo quyền Chrome.
