# Tiến độ

## 2026-12-02 · Tăng phiên bản lên 1.6.0

- Package, lockfile và hai manifest đều là 1.6.0. Changelog ghi các thay đổi về Mango PRO, hộp thư Hỗ trợ, phản hồi qua link ticket và reCAPTCHA cho Contact. `npm run check` đạt 69 bài. Hồi quy Chrome New Tab đạt.

## 2026-12-02 · reCAPTCHA v3 cho ticket mới

- Contact tải Google khi gửi ticket mới. Cloudflare Worker xác minh trước khi ghi Supabase. Mở link và nhắn lại trong ticket giữ luồng hiện tại. Chính sách tiếng Anh và tiếng Việt mô tả xác minh.
- `npm run check` đạt 67 bài. Chrome và PostgreSQL cục bộ kiểm tra: điểm thấp bị từ chối, gửi lại lấy mã mới và không nhân đôi ticket, quyền tạo trực tiếp bị chặn và khách nhắn trong ticket không gọi Google. Wrangler cục bộ xác minh route API và CSP chỉ mở nguồn reCAPTCHA trên Contact. Build web và hồi quy New Tab đạt. Còn khóa thật và triển khai.
- Google và Supabase đã cấp khóa cho Worker. Đã kiểm tra đủ năm biến trong cấu hình riêng tư trên máy. Còn chạy migration, deploy và thử gửi ticket bằng key thật.
- Gộp khóa vào `.env.local` và dùng một URL chung `VITE_SUPABASE_URL`. `npm run share:deploy` chuyển đúng năm biến vào Worker. Dry run, 67 bài và kiểm tra New Tab đạt. Hai giá trị khóa backend không xuất hiện trong bản build.
- Bổ sung bốn biến Worker vào `.env.dist` với giá trị trống và kiểm tra mỗi biến chỉ xuất hiện một lần.
- Trên Cloudflare thật, đổi chế độ fetch của Worker để sửa lỗi 503 trước khi gọi Google. Đã xác nhận CAPTCHA thiếu trả 400, CAPTCHA giả trả 403, URL trang ticket không cấp nguồn script Google và Supabase chặn hai RPC tạo ticket của trình duyệt. Kiểm tra backend chỉ gửi dữ liệu cố ý không hợp lệ. 68 bài, New Tab và luồng Google mô phỏng đều đạt.
- Chrome với Google thật xác nhận SDK lúc mới tải chỉ có `ready()`. Đã sửa thứ tự kiểm tra `execute()`, thêm ca kiểm tra hồi quy và deploy. Trình duyệt nhận token thật, Worker qua xác minh và Supabase từ chối dữ liệu thử trước khi tạo ticket. 69 bài và hồi quy New Tab đạt.

## 2026-12-02 · Hộp thư Hỗ trợ và phản hồi của khách

- Dashboard hiển thị badge chưa đọc viền đỏ. Đọc ticket cập nhật nhóm theo tài khoản. Tin mới từ khách làm ticket đang mở trở lại Chưa đọc khi tải Dashboard. Giao diện hội thoại tách phần trao đổi khỏi ghi chú nội bộ. Chỉ nút Đánh dấu đã xử lý chuyển ticket sang Đã xử lý.
- Trang theo dõi có tiêu đề Mango Support, nút Refresh và ô phản hồi khi ticket đang mở. Khách gửi qua link riêng. PostgreSQL kiểm tra migration lặp lại, đánh dấu theo tài khoản, phân trang, hạn mức và quyền theo link. Chrome kiểm tra gửi hai chiều, EN/VI trong Dashboard, màn hình hẹp, badge khi tải lại, đóng/mở lại và luồng gửi lại. Hồi quy New Tab, `npm run check` và `npm run share:build` đạt. Còn chạy SQL và deploy trên môi trường thật.

## 2026-12-02 · Trang riêng cho chính sách và Contact của Mango PRO

- Footer `/pro` dẫn đến Privacy Policy, Terms & Conditions, Refund Policy và Contact. Cả bốn trang dùng tiếng Anh. Chrome kiểm tra mở qua footer, URL trực tiếp, tải lại, quay lại Mango PRO và bố cục 390 px. Xem thử theme vẫn mở popup và đóng bằng Esc.
- Chrome và PostgreSQL cục bộ kiểm tra gửi ticket từ trang Contact, sao chép link, theo dõi và đăng phản hồi. Hồi quy New Tab đạt, `npm run check` đạt 63 bài và `npm run share:build` thành công. Còn deploy Cloudflare.

## 2026-12-02 · Popup Privacy trên trang PRO

- Nút Privacy mở chính sách tiếng Anh trong trang `/pro`. Chrome xác nhận nội dung khớp nguồn, URL giữ nguyên, Esc trả focus về nút và popup cuộn được ở khung 390 px. `npm run check` đạt 63 bài. `npm run share:build`, hồi quy New Tab và luồng hỗ trợ đều đạt. Còn deploy bản web.

## 2026-12-02 · Theo dõi ticket Mango PRO

- Khách nhận link theo dõi khi gửi Contact. Dashboard có thể đăng nhiều phản hồi, lưu trạng thái và ghi chú nội bộ riêng. Khách đọc trạng thái và phản hồi bằng link mà không đăng nhập. Mỗi lần mở hoặc tải lại link gọi một RPC. Luồng chưa dùng email tự động.
- Kiểm tra lại sự cố dán SQL trên Supabase. Tệp hiện tại chạy được trên PostgreSQL cục bộ khi cài mới và nâng cấp. Bỏ dấu chấm phẩy cuối câu tạo index `support_replies_ticket` tái hiện đúng thông báo `42601`. Đã cập nhật hướng dẫn triển khai.
- Kiểm tra PostgreSQL cục bộ qua PGlite đạt các ca nâng cấp bảng cũ, phân quyền, lọc trường riêng tư, ghi trùng và ghi trên dữ liệu cũ. Chrome thử luồng khách và quản trị, link sai, sao chép, màn hình hẹp và gửi lại khi mất phản hồi. Kiểm tra hồi quy Chrome qua bản build New Tab đạt. `npm run check` đạt 63 bài, `npm run share:build` đạt. Supabase và Cloudflare thật cần được cập nhật theo hướng dẫn triển khai.

## 2026-12-02 · Hỗ trợ từ trang Mango PRO

- Form tạo ticket công khai qua RPC Supabase, chi tiết nằm trong bảng riêng. Kiểm thử PostgreSQL xác nhận phân quyền, kiểm tra đầu vào, hạn mức, gửi lại cùng mã yêu cầu, đóng/mở lại và chặn cập nhật cũ. Kiểm thử Chrome đi từ gửi thử tới đọc và xử lý bằng Dashboard. Build extension và web đạt. Còn chạy migration, cấp quyền và deploy.

## 2026-12-02 · Chính sách web Mango PRO

- Thay nội dung tạm bằng điều khoản và chính sách hoàn tiền đã chốt. Thay liên kết Chrome Web Store được báo sai bằng mục Contact có kênh thanh toán FastSpring. Kiểm tra Chrome, `npm run check` đạt 63 bài, build web thành công, đã xác minh deploy công khai. Chưa nối thanh toán hoặc làm form ticket.

## 2026-12-02 · Xác nhận deploy carousel

- HTML trên Cloudflare khớp bản carousel trong workspace. Kiểm tra mã xác nhận checkout chưa tích hợp và Terms/Refunds vẫn là nội dung tạm.

## 2026-12-02 · Carousel và ảnh xem trước 1.200 px

- Carousel trang PRO và popup dùng mũi tên, nút chọn ảnh và cùng ảnh đang xem. Chrome kiểm tra bảy ảnh WebP, cache theo cấu hình 24 giờ, di chuyển qua các cảnh và hồi quy web. Bản build chỉ đóng gói ảnh xem trước. `npm run check` và `npm run share:build` đều đạt. Chưa deploy.

## 2026-12-02 · Xác nhận bản web trên Cloudflare

- Đã đối chiếu bundle trả về tại `/pro` với bản web mới nhất trong workspace sau khi chủ dự án deploy. Kết quả khớp.

## 2026-12-02 · Build kiểm tra web Mango PRO

- `npm run share:build` thành công. Chrome kiểm tra trang PRO và hồi quy chia sẻ, quản trị. URL Cloudflare công khai trả bản build khác với bản mới tạo. Chưa xuất bản bản xem trước mới.

## 2026-12-02 · Gom theme PRO trong thư viện

- Thêm tab Mango PRO và đặt nhóm PRO sau theme miễn phí trong Có sẵn. Đã kiểm tra trên Chrome ở tiếng Anh và tiếng Việt: đủ bảy thẻ, đúng thứ tự, tìm kiếm, chuyển bản xem thử và màn hẹp. Duyệt thư viện khi chưa đăng nhập không gọi kiểm tra quyền hay tải ảnh đầy đủ. `npm run check` đạt 63 bài.

## 2026-12-02 · Thông báo PRO màu đỏ

- Áp dụng mẫu vào CSS popup. Đã kiểm tra bằng Chrome cả tiếng Anh và tiếng Việt, gồm thông báo khóa, màu nút tìm hiểu và hành vi tài khoản đã đăng nhập. `npm run check` đạt 63 bài.

## 2026-12-02 · Giảm request kiểm tra PRO

- Tách kết quả quyền PRO theo phiên khỏi bộ nhớ ảnh từng tab. Kết quả có và thiếu quyền dùng lại trong 5 phút. Đã thử chuyển theme, áp dụng, mở tab thứ hai và làm hết hạn cache trên Chrome với Supabase mô phỏng. Build extension và 63 bài kiểm tra đạt.

## 2026-12-02 · Phiên Google cho PRO và Cloud Sync

- Tách nhận diện tài khoản từ nút bật/tắt đồng bộ. Chỉ phiên đã bật đồng bộ và khớp chủ hồ sơ mới đọc hoặc gửi thay đổi đồng bộ. Đã xác nhận trên Chrome với OAuth và Supabase mô phỏng, gồm ca khác tài khoản và phiên đồng bộ cũ. Build extension và 63 bài kiểm tra đều đạt.

## 2026-12-02 · Phase 9 · Làm rõ giao diện khóa PRO

- Tách thông báo đang kiểm tra quyền, thiếu quyền và lỗi tải ảnh. Chrome xác nhận vị trí thông báo, chỉ hiện Explore cho tài khoản thường đã đăng nhập và màu xám cho cả ba thao tác bị khóa. `npm run check` đạt 63 bài.

## 2026-12-02 · Phase 9 · Thư viện ảnh PRO

- Đã chuyển bốn hình nền đầy đủ ra khỏi `public/backgrounds` và thêm ba thumbnail mới. Bảy ảnh gốc có trong thư mục nguồn `web/art` để đối chiếu, bản build extension và bản build web không đóng gói chúng.
- Chrome với Supabase mô phỏng xác nhận người xem thường chỉ xem thumbnail, phiên PRO tải full WebP và áp dụng, khi đổi tài khoản ảnh PRO biến mất và có thể khôi phục khi cấp lại. Chưa kiểm tra đăng nhập và tải ảnh qua Supabase thật. `npm run check` và `npm run share:build` đều đạt.

## 2026-12-02 · Phase 9 · SQL thử quyền ảnh PRO

- Đã chạy SQL hai lần trên PostgreSQL cục bộ. Quyền PRO cho phép đọc bucket riêng tư, tài khoản thường và khách không thấy ảnh kể cả khi có policy rộng, quyền hết hạn chặn đọc, bucket khác vẫn đọc được và thao tác xóa phía client bị chặn. `npm run check` đạt 63 bài và kiểm tra gói New Tab. Chờ chạy trên Supabase thật.

## 2026-12-02 · Phase 9 · Xác nhận tải ảnh PRO

- Chủ dự án báo đã tải ảnh lên Supabase Storage. Đã rà tham chiếu ảnh trong catalog và `/pro`. Bước tiếp theo là xác định quyền PRO thử nghiệm và luồng tải riêng tư trước khi chuyển tài nguyên của bốn theme cũ. Thay đổi ở mốc này chỉ gồm tài liệu.

## 2026-12-02 · Phase 9 · Chuẩn bị ảnh cho Storage

- Gom bảy ảnh trong `web/art/`, tổng 2.464.620 byte. Đã đối chiếu bốn bản sao với nguồn và chạy `npm run check` thành công. Chủ dự án tải các tệp lên Supabase Storage trước khi triển khai quyền đọc PRO.

## 2026-12-02 · Phase 9 · Bộ xem ảnh PRO

- Trang `/pro` mở từ ảnh đầu tiên và duyệt đủ bảy cảnh đã chốt, dùng lại bốn ảnh có sẵn. Đã xác nhận thứ tự, tải ảnh và chuyển vòng trên Chrome. `npm run check` đạt 63 bài. `npm run share:build` thành công.

## 2026-12-02 · Phase 9 · Landing page Mango PRO

- Thêm `/pro` trong bản web, có ba ảnh gốc mới, hộp xem ảnh, giá dự kiến và thông báo checkout chưa mở. `npm run check` và `npm run share:build` thành công. Chrome xác nhận bố cục desktop/mobile, phím Esc, các nút chọn gói và route web hiện có.
- Ghi yêu cầu quyền PRO cho thao tác tạo link chia sẻ và gửi theme lên Cộng đồng trong lộ trình Phase 9.

## 2026-12-02 · Phase 7 · Tài liệu quyền riêng tư 1.5.0

- Bổ sung mục Cộng đồng và báo cáo EN/VI vào bản chính sách nguồn. Cập nhật giải trình `identity` cho chia sẻ, gửi theme và báo cáo. Đối chiếu với SQL và luồng đăng nhập. Thay đổi chỉ ở tài liệu.

## 2026-12-02 · Phase 9 · Ghi nhận theme PRO trong Cộng đồng

- Bổ sung yêu cầu hoạch định cho theme dùng tài nguyên PRO gửi duyệt, quyền áp dụng của người nhận và việc giữ thiết kế đã lưu sau khi hết hạn. Thay đổi chỉ ở tài liệu lộ trình và bàn giao.

## 2026-12-01 · Phase 7 · Chuẩn bị gói 1.5.0

- Package, lockfile, manifest nguồn và manifest build cùng là 1.5.0. `npm run check` đạt 63 bài. Chrome New Tab xác nhận nhóm Liên kết nhanh và hiệu ứng tiện ích sau khi mất focus. Chủ dự án sẽ tự tạo ZIP.

## 2026-12-01 · Phase 6 · Trượt lên khi rời widget

- Chrome xác nhận CSS cũ khởi động lại hoạt ảnh khi ô Tìm kiếm mất focus. Sau bản sửa, hiệu ứng một lần giữ trạng thái đã chạy sau khi rời Tìm kiếm, đóng Thêm lối tắt và rời Châm ngôn mỗi ngày. Chế độ lặp tiếp tục từ thời điểm tạm dừng và giảm chuyển động vẫn tắt hiệu ứng. `npm run check` đạt 63 bài.

## 2026-12-01 · Phase 5 · Nhóm Liên kết nhanh

- Chrome New Tab thật giữ link mẫu từ bản ghi cũ, ẩn bộ chọn lúc chỉ có nhóm Mặc định, mở nhóm vừa tạo và thêm/sửa/gỡ link trong đúng nhóm. Đã kiểm tra tên trùng, khôi phục nhóm khi tải lại, Esc trả focus, EN/VI và bộ chọn trong khung 640 × 860. `npm run check` đạt 63 bài và xác thực gói MV3. `npm run share:build` thành công. Kiểm thử đồng bộ ở lớp mô hình, chưa dùng Supabase thật.

## 2026-12-01 · Phase 8 · Preview toàn cửa sổ ở màn duyệt và báo cáo

- Hai màn admin chỉ hiện ảnh nền thu nhỏ. Bấm ảnh mở bản xem như New Tab và giữ cấu hình đã lưu. Chrome xác nhận vị trí và kích thước widget, gồm Countdown dạng vòng, khớp New Tab ở cùng kích thước. Esc trả focus và giữ lý do đang nhập. `npm run check` đạt 61 bài, `npm run share:build` thành công.

## 2026-12-01 · Phase 8 · Báo cáo theme

- Thêm nút báo cáo, form EN/VI và hàng chờ Dashboard. PostgreSQL kiểm tra quyền Google, chống trùng, khóa thao tác gỡ cho người duyệt và bảo vệ phiên bản đã đăng lại. Chrome xác nhận hai luồng tài khoản, giữ theme sau khi gửi hoặc bỏ qua và chỉ gỡ sau khi xác nhận. `npm run check` đạt 61 bài. `npm run share:build` thành công. Chưa nâng phiên bản.

## 2026-12-01 · Phase 8 · Sidebar trái

- Làm lại CSS Dashboard và phần duyệt. Chrome kiểm tra 1320, 900 và 390 px, hai ngôn ngữ, duyệt thành công và duyệt lỗi, cùng link preview. `npm run check` đạt 61 bài, `npm run share:build` thành công.

## 2026-12-01 · Phase 8 · Web quản trị

- Giữ dashboard và duyệt trên cùng Worker preview. Kiểm tra Chrome ở 1320 và 390 px, callback PKCE mô phỏng, gia hạn phiên, từ chối tài khoản thường, duyệt thành công hoặc lỗi 503 mà vẫn giữ hàng chờ, preview chia sẻ và áp dụng từ extension. SQL cục bộ kiểm tra phân quyền và hạn mức. `npm run check` đạt 61 bài, `npm run share:build` thành công. Chưa deploy hoặc đăng nhập Google thật trên hostname Cloudflare.

## 2026-12-01 · Phase 8 · Giữ danh sách khi duyệt

- Chrome New Tab với PostgreSQL cục bộ kiểm tra duyệt thành công, gỡ khỏi Cộng đồng và lỗi HTTP 503. Mỗi thao tác chỉ gọi RPC ghi, không tải lại danh sách hoặc tự tải chi tiết mục kế tiếp. Khi lỗi, hàng chờ, theme đang xem và lý do nhập tay vẫn còn. `npm run check` đạt 61 bài.

## 2026-12-01 · Phase 8 · Chống gửi theme liên tục

- Thêm giới hạn 2 lượt trong 24 giờ và 10 lượt trong 30 ngày trên Supabase. SQL cục bộ xác nhận chặn, mở lại khi qua cửa sổ, tách theo tài khoản và gửi trùng không mất lượt. Chrome New Tab xác nhận dòng hướng dẫn, hai thông báo giới hạn và gửi thành công sau khi có lượt. `npm run check` đạt 61 bài.

## 2026-12-01 · Phase 8 · Cộng đồng

- Thư viện có tab Cộng đồng, tìm theo tên không dấu, tải 20 theme với Xem thêm và cache trong `chrome.storage.local`. Preview và Áp dụng dùng cấu hình đã duyệt và nội dung mẫu. Gửi theme cần Google, duyệt cần UUID trong danh sách quyền.
- Chủ dự án xác nhận SQL đã chạy trên Supabase thật. Tài khoản Google có quyền duyệt và luồng gửi, duyệt theme trên bản local đã chạy thành công.
- Kiểm tra SQL cục bộ với quyền ẩn danh, người gửi và người duyệt, dữ liệu ảnh tải lên hoặc widget riêng bị từ chối, quyền sở hữu, xung đột khi duyệt và phân trang. Chrome New Tab thử ba hồ sơ đi qua cùng SQL cục bộ, gồm cache sau reload, form 390 px và xác nhận bản sao vẫn dùng được sau khi gỡ công khai và khi API trả HTTP 402. `npm run check` đạt 61 bài.

## 2026-12-01 · Ảnh Store cho Chỉnh theme

- Phase 7. Mở `chrome://newtab/` với ZIP 1.4.0 đã giải nén và xác nhận version từ manifest đang chạy. Chụp bảng Chữ trên cùng bố cục ở EN và VI, xác minh JPEG 1280 × 800 RGB 24 bit, không alpha. Ảnh nằm trong `docs/chrome-web-store/screenshots/`. `npm run check` đạt 61 bài.

## 2026-12-01 · Chỉnh trực tiếp trên New Tab

- Phase 2/3/4/6. Từ New Tab hoặc Thư viện, mở Chỉnh theme với bảng nổi Bố cục, Chữ, Hình nền và Hiệu ứng. Thêm và kéo chữ trực tiếp, chỉnh ảnh và thử hiệu ứng trên cùng cảnh.
- Chrome New Tab đã xác nhận hình học ở 1440 × 960 và 390 × 844, kéo đồng hồ, chữ và lớp trang trí, đổi thứ tự widget trong Tự sắp xếp, chỉnh vùng cắt và bật mưa. Thoát rồi mở lại phục hồi bản nháp. Áp dụng ghi một lần và mở New Tab với bản đã chỉnh. `npm run check` đạt 61 bài.

## 2026-12-01 · Gộp Thư viện và Chỉnh theme

- Header có New Tab, Thư viện theme và Cài đặt. Menu nổi có Chỉnh theme, Theme của tôi, Cài đặt và đổi ngôn ngữ. Thư viện có Có sẵn/Của tôi và tìm theo tab. Lịch đổi theme chuyển vào Cài đặt.
- Hình nền, Chữ, Bố cục & tiện ích và Hiệu ứng dùng chung bản nháp, xem thử toàn khung và Áp dụng. Chrome New Tab xác nhận mọi phần còn sau mở lại, xem thử và áp dụng chung. Backup đọc thêm phần bản nháp bảng màu.
- Form lưu bản sao, đổi tên/chuyển và tạo Workspace dùng dialog với ô tên có viền. Chrome thử tên trống, Esc, tạo Workspace, lưu bản sao và đổi tên ở luồng thực. Kiểm tra kích thước hộp ở 1440 và 390 px. `npm run check` đạt 60 bài.

## 2026-12-01 · Thư viện theme và xem thử hình nền

- Phase 2. Tách trạng thái lưu bản nháp khỏi hàng điều khiển Background Studio. Chrome đo nút và khung xem trước/sau khi hiện trạng thái ở 1440 px VI và 390 px EN. `npm run check` đạt 59 bài.
- Phase 1/2. Gom nút tạo theme từ ảnh và ô tìm kiếm thành một nhóm. Background Studio thêm Xem như New Tab cạnh Áp dụng nền.
- Chrome xác nhận nhóm nút ở 1440, 820 và 390 px và thử tìm kiếm. Ảnh nền và vị trí cắt trong bản xem thử khớp New Tab sau khi áp dụng. Esc giữ bản nháp. `npm run check` đạt 59 bài.

## 2026-12-01 · Xem thử theo khung New Tab

- Phase 4. Popup theme có **Xem như New Tab**, Visual Editor dùng nút **Preview** để mở cùng hộp xem thử. Hộp đọc bản đang chỉnh, dùng lại renderer của New Tab và giữ các điều khiển widget ở chế độ xem.
- Chrome New Tab kiểm tra vùng nền phủ đúng 1440 × 960 và 390 × 844, vị trí Daily Quote và lớp canvas khớp sau áp dụng. Thoát bằng Esc hoặc nút thoát trả focus, bố cục, bảng màu và lớp đang chọn. Chỉ thao tác áp dụng mới ghi lại lựa chọn theme. `npm run check` đạt 59 bài.

## 2026-12-01 · Phối màu theo ảnh và bố cục cá nhân

- Phase 2. Ba bảng màu được tính từ ảnh tải lên trên thiết bị. Chọn bảng màu cập nhật Search và các thẻ widget trong bản xem trước. Theme mới lưu bảng màu và hiển thị lại khi áp dụng hoặc mở tab khác.
- Phase 4. Chỉnh tiện ích lưu bố cục tên riêng. Tạo theme từ ảnh dùng lại bố cục, vị trí và kích thước widget. Cấu hình riêng của ghi chú, liên kết và Countdown thuộc thiết kế gốc. Bản sao lưu đầy đủ chứa các bố cục đã lưu.
- `npm run check` đạt 59 bài, gồm đọc bản sao lưu cũ và xác minh loại dữ liệu riêng khỏi bố cục. Chrome headless qua New Tab thử EN/VI, 390 px, hai ảnh, lưu và dùng lại bố cục, áp dụng và tải lại.

## 2026-12-01 · Chuẩn bị bản 1.4.0

- Phase 2. Tạo theme từ ảnh có ô Tên với viền và gợi ý EN/VI. Chrome New Tab xác nhận nút Lưu theme mới báo khi chưa chọn ảnh hoặc khi tên chỉ có khoảng trắng, đưa con trỏ về ô tên, rồi lưu và hiển thị đúng ảnh sau khi áp dụng và tải lại.
- Chrome 1.4.0 xác nhận luồng Tạo theme từ ảnh → Tải ảnh lên → Lưu theme mới → Theme của tôi → Áp dụng theme. Ảnh cục bộ hiển thị lại sau tải lại và khi mở New Tab thứ hai. Hộp chia sẻ báo chỉ lưu trên thiết bị.
- Đồng bộ 1.4.0 trong manifest, package và lockfile. Changelog và chính sách quyền riêng tư EN/VI ghi luồng chia sẻ 7 ngày qua Supabase và Cloudflare. 58 bài kiểm thử đạt. Chrome nạp bản 1.4.0 qua New Tab và xác minh luồng chia sẻ với RPC mô phỏng. Chủ dự án tự đóng ZIP và cập nhật bản chính sách công khai trước khi gửi Store.

## 2026-12-01 · Phase 8 · Chia sẻ theme qua Cloudflare và Supabase

- Dùng chung kiểu ô nhập 44 px có viền cho tên và URL trong hộp Chia sẻ lẫn Nhập từ liên kết. Chrome xác nhận viền khi focus, chọn toàn bộ URL và bố cục 390 px. 58 bài kiểm thử đạt. Nạp lại extension để xem bản mới.
- Link mới từ theme có sẵn với tên gốc ghi cờ tùy chọn trong snapshot JSON. Khi đổi EN/VI, web dịch tên trên trang và nhãn tab. Tên tự đặt và link cũ dùng tên đã lưu. 58 bài kiểm thử đạt và Chrome kiểm tra riêng ba trường hợp. Cần cập nhật bản web trên Cloudflare và nạp lại extension để tạo link mới có cờ.
- Countdown mẫu mới nhập dùng cờ tùy chọn để dịch Năm mới / New Year lúc render. Tiêu đề nhập tay thắng cờ và các bản cũ lưu chữ nguyên văn giữ nguyên. Ô nhập link có chiều cao tối thiểu 44 px, viền, placeholder EN/VI, màu viền vàng khi tương tác. Chrome kiểm tra từ New Tab với RPC mô phỏng, đổi ngôn ngữ sau áp dụng, tải lại và nhập tay chính cụm New Year để xác nhận giữ tên.
- Đã thêm Chia sẻ vào thanh trái New Tab và cạnh Tìm theme trong popup. New Tab chia sẻ thiết kế đang áp dụng. Popup chia sẻ theme đang xem cùng bố cục, màu và hiệu ứng đang chọn, không ghi hoặc áp dụng theme. Hai điểm mở dùng chung hộp tạo link 7 ngày. Chrome kiểm tra với RPC mô phỏng rằng theme đang dùng giữ đủ 12 widget và gió, theme chưa áp dụng giữ bố cục Chỉ hình nền đã chọn ở 390 px, New Tab không đổi, Escape trả focus, và nhãn VI mở đúng hộp.
- Đếm ngược mẫu trong link đổi tiêu đề ngắn thành Năm mới / New Year. Chrome xác nhận cả hai nhãn và độ tương phản nút Sao chép link, đổi ngôn ngữ trên web. Bản web mới chờ cập nhật lên Cloudflare.
- Theme của tôi dùng cùng kiểu nút cho Tùy chỉnh và tăng ô Workspace lên 44 px với chữ 14 px. Hộp Chia sẻ tăng tương phản nút đóng, CTA Đồng bộ đám mây và ô nhập. Chrome kiểm tra từ New Tab, thao tác chọn trình sửa, bố cục ở 390 px và luồng khi chưa đăng nhập. Các kiểm tra chia sẻ mô phỏng tiếp tục đạt.
- Trang gốc preview dùng phương án B bằng EN/VI. Chrome xác minh hướng dẫn khi mở URL gốc và thông báo riêng cho link sai hoặc đã tắt. Bản `dist-share/` sẵn sàng cập nhật trên Worker đã deploy.
- Cloudflare đã phục vụ trang preview qua HTTPS (HTTP 200). Đã cấu hình origin trong môi trường local và build lại extension, 57 bài kiểm thử đạt. Supabase trả 404 PGRST202 cho RPC đọc link, cần chạy migration chia sẻ trên dự án hiện tại rồi kiểm tra lại.
- Thêm tạo, chép, mở, tắt và nhập link từ Theme của tôi. Snapshot giữ thiết kế đã lưu, hiệu ứng và cấu hình trình bày. Dữ liệu cá nhân của widget, chữ tùy chỉnh và ảnh tải lên không đi theo link. Đếm ngược dùng ngày 1/1 năm sau theo giờ địa phương. Bản nhập ghi ID theme và ID widget mới trong IndexedDB.
- Trang tĩnh từ `web/` và `wrangler.jsonc` dùng renderer New Tab chung và tài nguyên đóng gói. Tích hợp **Mở trong Mango** chỉ chấp nhận origin preview cấu hình lúc build. Supabase giữ quyền theo chủ tài khoản và chặn truy cập link sau 168 giờ. Tác vụ Cron mỗi 15 phút xóa bản hết hạn và cắt log của tác vụ sau 168 giờ.
- 57 bài kiểm thử, build extension và build web đạt. Chrome headless kiểm tra New Tab và trang web bằng RPC mô phỏng. Kiểm tra tạo link, 12 loại widget, số liệu mẫu, so sánh hai khung Canvas động và hiệu ứng mưa của Forest Hour, EN/VI, màn hình 390 px, mở trực tiếp vào Mango, áp dụng, tải lại và tắt link. PostgreSQL cục bộ kiểm tra quyền, hết hạn, xóa bản ghi và log bằng mô phỏng pg_cron.
- Chủ dự án chạy migration chia sẻ trên Supabase thật và nhận ID tác vụ Cron 1. API đọc link trả HTTP 200 và null cho token thử không tồn tại. Còn thử tạo, mở và tắt link thật qua phiên Google, và kiểm tra phát video mẫu tại origin triển khai. [Hướng dẫn](docs/SHARE_PREVIEW_DEPLOY.md)

## 2026-11-30 · Thời tiết hiện tại và vùng ảnh động

- Mẫu C liệt kê điều kiện hiện tại của sáu thành phố cùng Vị trí của tôi, loại bỏ bộ chọn và dự báo theo giờ. Dòng ghi nguồn chuyển thành biểu tượng thông tin ở tiêu đề. `npm run check` đạt 54 bài. Chrome xác nhận sáu thành phố dùng một yêu cầu, EN/VI, dữ liệu sau khi mở lại, dữ liệu thành phố vẫn hiện khi từ chối hoặc tắt vị trí. Sau khi tăng khoảng đệm và giãn dòng, kiểm tra đủ sáu hàng trong khung ở 1440 px và 390 px.
- Chrome kiểm tra vùng lá, đá, thân cây, cỏ, đồi, trời và mây theo cảnh ở Thung lũng qua kẽ lá, Mái chùa trong sương, Ruộng bậc thang trong sương, Dang tay trên thung lũng, Cú sút dưới nắng của Conan và Tiệc dưa hấu trên ngọn cây.

## 2026-11-30 · Phạm vi hiệu ứng và mẫu widget Thời tiết

- Phase 6. Bỏ tuyết tích và lá đọng khỏi lộ trình. Phase 5. Chuẩn bị ba mẫu thời tiết hiện tại cho nhiều thành phố hiển thị cùng lúc. Chờ chọn mẫu trước khi sửa widget.

## 2026-11-30 · Kiểm tra toàn bộ 51 hình nền trước khi đóng gói

- Sửa vùng trời ở Green Headland, Above the Valley và Town Beneath the Hill. Giữ đồi cố định ở Karst Lake Temple và dời vùng mây, cỏ ở Paper Planes at Sunset khỏi mặt trời và đường. Thu vùng lá ở Sea Through Pines, Basket Boats Bay, Hushed Coast và Copper Bluff. Pine Footpath dịch dải ảnh theo điểm neo và giữ kích thước gốc.
- Chrome New Tab bật gió mạnh trong 50 ảnh động rồi lấy mẫu hai khung hình. So khớp màu RGB ở 917.394 điểm nằm ngoài vùng vẽ, có chừa biên ba pixel. Mỗi cảnh có chuyển động trong vùng đã chọn. Làng mái rêu dùng ảnh tĩnh. Áp dụng Silver Headland, tải lại và bật giảm chuyển động để xác nhận đường chạy New Tab.
- `npm run check` đạt 54 bài. ZIP 1.3.0 chưa được tạo trong lượt rà soát.

## 2026-11-30 · Chọn thành phố, tinh thể tuyết và hiệu ứng theo vùng

- Thời tiết có Vị trí của tôi, TP. Hồ Chí Minh, Tokyo, Singapore, Paris, London và New York. Dữ liệu lưu trong hồ sơ Chrome. Giao diện EN/VI và dự báo dùng múi giờ của nơi đang chọn.
- `npm run check` đạt 54 bài. Chrome New Tab với phản hồi mô phỏng xác nhận chọn thành phố không gọi định vị, nạp lại từ cache, giờ mùa hè New York và London, mốc 00:00 của Tokyo, định vị và trường hợp bị từ chối, chọn thành phố thay thế, tắt dự báo và bố cục ở 360 px.
- So sánh khung hình cho Quảng trường làng đá, Đại lộ dưới mây nhạt, Tiệc dưa hấu trên ngọn cây, Conan ở ga ven biển, Đom đóm dưới trăng vàng, Ngắm hồ giữa rừng thông, Đồng cỏ giữa hai sườn núi, Mái ngói trong mây, Nhìn xuống thung lũng, Đại lộ lên đèn, Thung lũng qua kẽ lá và Đảo giữa biển xanh. Chrome cũng xác nhận Làng mái rêu dùng ảnh tĩnh và Alpine Air có tinh thể tuyết nhiều cỡ, lệch theo gió.
- Giữ phiên bản 1.3.0. ZIP chưa được tạo trong lượt này.

## 2026-11-30 · Sửa vùng mây, vải và lá trên sáu cảnh

- Moonlit Rooftop Rendezvous có mây trôi và vùng bay cho áo choàng, tóc. Conan’s Night Chase thêm mây, tóc Conan và Ran, vạt áo Conan. Village After Rain tách lá tiền cảnh và ngọn tre khỏi cổng, tường và mái. Stone Village Square chỉ làm động hai vùng trời. Roofs in the Clouds và Castle at Blue Hour giữ thân và cành chính, lay các cụm lá ở đầu cành.
- So sánh nhiều khung hình trên Chrome New Tab cho đủ sáu cảnh. Xác nhận chuyển động tại vùng được chọn và vùng đối chiếu của khuôn mặt, mái ngói, cổng, tường, thân và cành chính giữ nguyên. `npm run check` đạt 53 bài và xác minh MV3.
- Minh họa widget Thời tiết có thể chuyển giữa vị trí trình duyệt và danh sách thành phố. Mẫu dùng số liệu minh họa, phần chọn thành phố chờ duyệt.

## 2026-11-30 · Chuẩn bị phát hành 1.3.0

- Tăng phiên bản lên 1.3.0 và thêm loại trừ `.DS_Store` cùng `__MACOSX/` trong lệnh đóng gói. Catalog sử dụng toàn bộ 54 hình nền và 54 ảnh thu nhỏ được build.
- `npm run check` đạt 53 bài. Chrome xác nhận New Tab nạp đúng 1.3.0, ảnh mặc định và tìm theme trong dialog. Chế độ liệt kê của `zip` xác nhận manifest ở gốc và metadata macOS đã được loại. Chủ dự án tự tạo ZIP.

## 2026-11-30 · Điều hướng trong cửa sổ xem trước

- Thêm Trước, Tiếp theo và Tìm theme trong dialog. Duyệt giữ thứ tự danh sách mở. Tìm hỗ trợ tên tiếng Anh, tiếng Việt và chữ không dấu, hiển thị hình nhỏ cạnh tên. New Tab chỉ đổi khi áp dụng.
- `npm run check` đạt 53 bài và xác minh MV3. Chrome New Tab xác nhận tìm `mua` ở EN và `lanterns` ở VI, thao tác bàn phím, tiếp tục duyệt Conan sau khi chọn kết quả ngoài bộ lọc, co về 360 px, giữ nền hiện tại sau khi đóng xem thử, và lưu nền mới qua reload sau khi bấm Áp dụng theme. Đã chụp ảnh hai ngôn ngữ từ Chrome.

## 2026-11-30 · Chuyển động mây, lau, lá và vạt áo

- Alpine Air và Summit of Clouds giữ núi đứng yên. Mây trôi một chiều trên năm cảnh biển được nêu. Coastal Train tăng chuyển động ở ngọn lau, Figure by the Sea có vạt áo động khi có gió, Valley Through Leaves có lá bay và các cụm đầu lá lay riêng.
- Đối chiếu vùng chuyển động trên 51 ảnh với ảnh nguồn. Thu hẹp hoặc bỏ vùng ở Temple in Mist, Terraces in the Mist, Village After Rain, Conan Coastal Platform, Stone Village Square, Treetop Picnic và Rings Over Ice để giữ các chi tiết tĩnh sát vùng hiệu ứng.
- `npm run check` đạt 53 bài và xác minh MV3. Chrome New Tab kiểm tra 10 cảnh ưu tiên bằng so sánh nhiều khung hình ở vùng động và tĩnh. Ghi GIF từ Chrome cho Hushed Coast, Coastal Train và Figure by the Sea. Bộ kiểm tra hồi quy mở đủ 51 ảnh động, nạp lại Silver Headland và xác nhận chế độ giảm chuyển động.

## 2026-11-30 · Rà soát vùng nước và mở rộng gợn vũng

- Đối chiếu vùng nước với ảnh gốc ở 20 hình nền có vùng gợn. Chỉnh Boats at Low Tide, Ember Tide, Islands in Blue, Watching the Reservoir, Copper Bluff, Green Headland, Strata Shore, Sea Through Pines, Last Light on Rocks, Karst Lake Temple và Basket Boats Bay. Underwater Adventure có thêm chuyển động ở nửa phải và sát san hô.
- Chrome qua New Tab xác nhận sóng trên biển ở Boats at Low Tide và Ember Tide, sóng gần và xa ở Islands in Blue, nước gợn ở hai bên người trong Watching the Reservoir, và nước chuyển động quanh xe trong Underwater Adventure. So sánh nhiều khung hình cho thấy các vùng đối chiếu trên thuyền, bãi cát, tóc, áo, quần, mặt nhân vật và thân xe giữ nguyên trong từng cảnh tương ứng.
- Chrome ghi nhận hai điểm gợn trong vũng ở cả Forest Hour, Lanterns After Rain và Village After Rain. Vùng khô đối chiếu giữ nguyên. Tắt Ảnh động vẫn giữ giọt mưa. Áp dụng rồi tải lại Village After Rain giữ hiệu ứng Mưa và chế độ giảm chuyển động tắt lớp giọt.
- `npm run check` đạt 53 bài và xác minh MV3. Kiểm tra hồi quy trên Chrome qua New Tab mở đủ 51 màn xem trước ảnh động.

## 2026-11-30 · Gợn vũng do giọt rơi ở Forest Hour

- Forest Hour có hai vị trí đầu cành tụ giọt và tạo vòng gợn khi giọt chạm vùng đường ướt. Điểm rơi bám theo ảnh khi xem thử hoặc dùng trên New Tab.
- `npm run check` đạt 52 bài. Chrome qua New Tab xác nhận quá trình giọt rơi, hai vùng chạm, lưu và mở lại, chọn Tuyết, giảm chuyển động và kiểm tra Mưa trên ảnh khác. Ghi GIF cận cảnh từ 65 khung hình.

## 2026-11-30 · Ảnh động cho toàn bộ Thư viện

- Thêm 43 cảnh còn lại, gồm sóng cho Silver Headland và Hushed Coast, cùng chuyển động lá, mây hoặc ánh sáng theo cảnh. Tăng độ rõ trên Pine Footpath, Pine at the Shore, Evening Ferry và Coastal Train.
- `npm run check` đạt 51 bài. Chrome xác nhận vùng ảnh có chuyển động trong cả 51 mẫu và các vùng tĩnh đã chọn giữ nguyên trong sáu mẫu ưu tiên. Kiểm tra lưu và giảm chuyển động. Ghi sáu GIF khoảng 3,4 giây từ New Tab.

## 2026-11-30 · Sóng biển, gợn nước và lá lay theo hình nền

- Rà đủ 51 ảnh trong Thư viện. Thêm chuyển động riêng cho Islands in Blue, Cedar Path, Coastal Train, Pine Footpath, Evening Ferry và Pine at the Shore. Tổng 8 ảnh có Ảnh động. Ghi GIF của Islands in Blue và Cedar Path trên Chrome.
- `npm run check` đạt 51 bài. Chrome qua New Tab đối chiếu vùng động và tĩnh trên tám ảnh, lưu và nạp lại Islands in Blue, và kiểm tra giảm chuyển động.

## 2026-11-30 · Vệt gió tự nhiên hơn và lá Forest Hour

- Thay nét xoắn bằng vệt cong nhẹ và mờ ở hai đầu. Mức Mạnh cho vệt đi thành đợt. Giảm độ đậm vệt với mưa và tuyết. Forest Hour có lá tiền cảnh lay riêng theo gió.
- `npm run check` đạt 50 bài. Chrome qua New Tab xác nhận lá Forest Hour lay, đường và thân cây đứng yên trong các vùng đối chiếu, tùy chọn Ảnh động có thể tắt, và chế độ mưa hoặc tuyết giảm độ đậm của vệt. Hai GIF Lanterns After Rain dài khoảng 5,5 giây cùng kích thước 878 × 490.

## 2026-11-30 · Đối chiếu tốc độ gió giữa các theme

- Chrome qua New Tab xác nhận ba mức trên Forest Hour và Alpine Air có lần lượt hai, ba và bốn nét với chu kỳ 10, 7 và 4,5 giây. Mưa và tuyết nghiêng hơn khi tăng gió, giữ chu kỳ rơi tương ứng. Coastal Train có thể bật gió qua trình chỉnh Hiệu ứng.

## 2026-11-30 · Chuyển động cục bộ trên Lanterns After Rain

- Thay vùng ảnh chữ nhật bằng vùng bám theo tóc, vạt áo, tua đèn và các cụm lá. Chrome qua New Tab xác nhận tóc, vạt áo và lá chuyển động, đồng thời các vùng tai, cổ, gạch đường và cành chính giữ nguyên qua các mẫu kiểm tra. GIF mới lấy từ 42 khung hình thực. `npm run check` đạt 50 bài.

## 2026-11-30 · Nét gió cuộn và ảnh động rõ hơn

- Thêm nét gió mảnh chạy từ trái sang phải rồi mờ dần. Chỉnh vùng biến dạng trên tóc và vạt áo của Lanterns After Rain để thấy chuyển động rõ hơn. Công tắc Ảnh động và nút Xem riêng hình nền nằm dưới ảnh xem trước.
- `npm run check` đạt 50 bài. Chrome qua New Tab xác nhận nét gió di chuyển, tóc và áo đổi vị trí ở mức Nhẹ, nút xem riêng giữ bố cục đã chọn, chuyển động dừng khi tab ẩn và tùy chọn ảnh động được lưu.
- Ghi GIF mẫu gồm 42 khung hình từ Chrome, ở mức gió Mạnh. Kiểm tra định dạng GIF và kích thước 878 × 490.

## 2026-11-30 · Gió, ảnh động và tám bố cục

- Mở xem trước Forest Hour để thử mưa nhẹ kèm gió, Lanterns After Rain để thử tóc và vạt áo lay theo gió, và Alpine Air để thử tuyết nhẹ. Có điều khiển tốc độ gió độc lập và lưu lựa chọn xem thử hoặc bỏ qua khi áp dụng. Gió, Mưa và Tuyết dùng renderer hiệu ứng hiện có. Ảnh động dựng từ các vùng trên WebP cục bộ, giữ nền tĩnh khi giảm chuyển động.
- Thêm Bắt đầu ngày, Lên kế hoạch và Góc thư giãn. Thanh mẫu cuộn ngang với nút hai bên. Tám mẫu giữ Daily Quote. Hằng ngày là mặc định cho theme mới.
- `npm run check` đạt 50 bài và tạo `dist/`. Chrome qua New Tab xác minh luồng xem trước, lưu, mở lại, bỏ qua, mưa và tuyết lệch theo gió, vùng tóc và áo đổi theo thời gian, dừng khi mô phỏng trạng thái tab ẩn, giảm chuyển động, thao tác trên màn 390 px, trình chỉnh Hiệu ứng và tiếng Việt.

## 2026-11-29 · Gửi bản 1.2.0 để xét duyệt

- Chrome Web Store xác nhận đã nhận bản gửi của chủ tài khoản. Đang chờ kết quả xét duyệt trong Developer Dashboard.

## 2026-11-29 · Ảnh Chrome Web Store cho bố cục Hằng ngày

- Chụp từ gói 1.2.0 cài trong hồ sơ Chrome thử, mở New Tab và chọn bố cục Hằng ngày trên Forest Hour. Lưu hai ảnh tiếng Anh và tiếng Việt trong `docs/chrome-web-store/screenshots/`. Đã kiểm tra JPEG 1280 × 800 RGB 24 bit, không alpha, và `npm run check` đạt 49 bài. Ảnh sẵn sàng để chủ tài khoản tải lên.

## 2026-11-29 · Xem trước bố cục trên hình nền

- Thư viện và luồng tạo theme từ ảnh có năm bố cục EN/VI. Hằng ngày được chọn sẵn khi tạo theme mới. Cả năm mẫu đặt Daily Quote dưới bên phải, gồm Chỉ hình nền. Áp dụng mẫu khác cho theme đã có bố cục hoặc bản nháp canvas lưu thành bản sao.
- `npm run check` đạt 49 bài và build `dist/`. Kiểm tra Chrome qua `chrome://newtab/` xác nhận năm mẫu đổi trực tiếp trên cùng wallpaper, lưu và giữ bố cục sau khi mở lại, giữ mẫu nguồn khi tạo bản sao, hiển thị Daily Quote tại chiều rộng 390 px, lưu theme từ ảnh WebP tải lên và chuyển nhãn sang tiếng Việt. ZIP chờ chủ dự án đóng.

## 2026-11-29 · Search theo cài đặt Chrome

- Khôi phục Search qua Chrome Search API cho bản 1.2.0. Manifest khai báo quyền `search`, kèm giải trình và chính sách riêng tư trong repo. Không có lưu lịch sử truy vấn hoặc gợi ý trong widget.
- `npm run check` qua 48 bài. Hai hồ sơ Chrome thử mở đúng công cụ mặc định Google và DuckDuckGo sau khi gửi truy vấn từ New Tab.

## 2026-11-29 · Chốt số phiên bản 1.2.0

- Đồng bộ package, lockfile, manifest và tài liệu phát hành lên 1.2.0. Đối chiếu ZIP 1.1.0 để tách các mục đồng bộ, Thời tiết, Countdown, YouTube và cải tiến widget sang changelog 1.2.0.
- `npm run check` đạt 48 bài. Chrome thử xác nhận đăng ký bản 1.2.0 và widget YouTube trong `chrome://newtab/`. Còn xử lý Search theo yêu cầu Chrome Web Store và chuẩn bị khai báo quyền, chính sách riêng tư khi gửi.

## 2026-11-29 · Rà bản cập nhật có YouTube trước khi gửi Store

- Store công khai đang hiển thị 1.1.0. Manifest mã nguồn và manifest bản build cũng là 1.1.0. ZIP hiện có chưa chứa widget YouTube. Muốn gửi bản cập nhật cần tăng phiên bản và đóng ZIP mới.
- YouTube dùng cấu hình Canvas và cơ chế đồng bộ JSON hiện có. Không phát hiện thay đổi SQL, Supabase Auth hoặc RPC. Bản build xác nhận có cấu hình kết nối Supabase.
- Widget Search hiện mở Google theo mặc định từ link trực tiếp. Tài liệu Chrome yêu cầu dùng Chrome Search API và tôn trọng công cụ tìm kiếm người dùng đã đặt. Cần xử lý trước khi gửi lại. Cập nhật khai báo quyền YouTube và chính sách riêng tư công khai từ bản trong repo.

## Widget YouTube

- Thêm một widget YouTube mỗi theme với link video, vị trí và kích thước lưu cùng Canvas. Có trạng thái chờ, nút Phát tại đây, Đóng trình phát và Mở trên YouTube.
- `npm run check` đạt 48 bài và xác minh manifest. Chrome qua New Tab xác nhận kéo, đổi kích thước bằng chuột, bấm phát video trên mạng và thấy thời gian phát tăng. Mở tab mới giữ link và không khởi tạo iframe. Bản thử đã cấp quyền YouTube trước. Bản `dist/` xin quyền tùy chọn lúc bấm phát.

## 2026-11-28 · Kiểm tra tìm kiếm Chrome Web Store

- Kiểm tra khi chưa đăng nhập. Cửa hàng trả đúng listing Mango New Tab Studio Wallpapers & Widgets khi tìm theo ID, trang chi tiết có nút Add to Chrome và hiển thị bản 1.1.0 cập nhật ngày 28/11/2026. Tìm theo tên đầy đủ và tên ngắn Mango New Tab Studio đều trả về thông báo không có kết quả.
- Ảnh Developer Dashboard do chủ dự án cung cấp xác nhận **Công khai**, chọn tất cả khu vực và có Việt Nam. Kiểm tra lại sau đó vẫn thấy tìm theo tên ngắn trả về không có kết quả. Độ trễ lập chỉ mục là một khả năng, chưa xác nhận được nguyên nhân từ phía Chrome Web Store.
- Chủ dự án cho biết bản 1.0.0 xuất hiện sau vài lần tải thêm dưới tên cũ ngày 27/11. Tên đổi cùng bản 1.1.0 sáng 28/11. Kiểm tra lại tên cũ thấy 13 kết quả sau khi tải thêm, không có ID của Mango. Tên mới vẫn chưa có kết quả. Khi cần hỏi bộ phận hỗ trợ, nêu cả hai tên và thời điểm đổi.

## 2026-11-28 · Ẩn ngày giờ đích trên Countdown dạng vòng

- Kiểu Vòng tròn bỏ nhãn ngày giờ đích. Chrome xác nhận Thẻ tím và Tờ lịch vẫn hiển thị ngày đã chọn. `npm run check` đạt 46 bài.

## 2026-11-28 · Countdown gọn hơn khi xem và đổi kiểu trực tiếp

- Chuyển thao tác sửa Countdown đã lưu vào Chỉnh tiện ích. Canvas xem trước ngay kiểu đang chọn, kể cả khi chưa chọn ngày. Tăng nhẹ đường kính vòng tròn và giữ tiêu đề dài trong mặt vòng.
- `npm run check` đạt 46 bài. Chrome qua New Tab kiểm tra xem trước trước khi bấm Lưu, trạng thái đang chạy và đã đến hạn, vòng tròn và hiển thị ở 390 px.

## 2026-11-28 · Thẻ tím, vòng tròn và tờ lịch cho Countdown

- Thêm bộ chọn một trong ba kiểu cho từng Countdown. New Tab và Visual Editor hỗ trợ tối đa ba bộ trên mỗi theme. Nhãn **Sắp đến** đổi màu nhẹ trong 72 giờ cuối và vẫn hiển thị khi bật giảm chuyển động.
- `npm run check` đạt 46 bài. Chrome thử xác nhận kiểu, giới hạn, ngày và tên riêng, cảnh báo, lưu qua tab mới và phân trang ở 390 px. Bản kiểm tra nằm trong `dist/`.

## 2026-11-28 · Chọn ngày trên Countdown

- Countdown có biểu mẫu chọn ngày, giờ và tên sự kiện ngay trên thẻ. Nền và thanh chỉnh độ đục được bỏ khỏi Ngày và lời chào, Đồng hồ kim, Tìm kiếm và Liên kết nhanh. Timer và Pomodoro được bỏ khỏi bộ chọn và bố cục cũ tiếp tục mở.
- `npm run check` đạt 44 bài và kiểm tra gói `dist/`. Chrome qua `chrome://newtab/` xác minh biểu mẫu mới, ngày lưu, nút Đổi ngày, nền trong suốt và bộ chọn widget. Thử lại đồng bộ trên hai hồ sơ Chrome với dịch vụ mô phỏng.

## 2026-11-28 · Danh sách theme đã đồng bộ

- Cài đặt Đồng bộ đám mây hiển thị thiết kế đã khớp bản cloud và thiết kế có thay đổi đang chờ đồng bộ, kể cả với theme đang không dùng. Thêm mục **Đồng bộ những gì?** bằng tiếng Anh và tiếng Việt.
- `npm run check` đạt 43 bài và tạo `dist/`. Qua New Tab trên hai hồ sơ Chrome thử và API mô phỏng, di chuyển widget Ghi chú trong Dune Walk, chuyển sang Alpine Air, xác minh Dune Walk từ chờ đồng bộ sang đã đồng bộ và kiểm tra thiết bị thứ hai nhận đúng tọa độ.

## 2026-11-28 · Theme từ ảnh riêng, Thời tiết, Đếm ngược và trạng thái đồng bộ

- Thêm luồng **Tạo theme từ ảnh** trong thư viện, Theme của tôi và menu tùy chỉnh. Ảnh tải lên được lưu với ID theme riêng, giữ nguyên theme đang dùng. Nền gốc vẫn có thể được áp dụng cho preset từng có ảnh tải lên.
- Thời tiết hiển thị nhiệt độ, tình trạng và bốn mốc dự báo sau mốc hiện tại. Widget chỉ lấy vị trí sau khi người dùng bật, dùng tọa độ đã làm tròn và lưu dự báo gần nhất trên thiết bị. Đếm ngược nhận ngày, giờ và tên sự kiện, giữ mốc qua các tab. Hẹn giờ theo phút tiếp tục dùng dữ liệu đã lưu.
- Đồng bộ đám mây hiển thị tên theme hiện tại và chỉ xác nhận lựa chọn đã đồng bộ khi máy chủ đã ghi nhận. Danh sách theme có ảnh riêng vẫn được hiển thị riêng theo hồ sơ.
- `npm run check` đạt 42 bài và build `dist/`. Chrome thử qua `chrome://newtab/` xác nhận tải ảnh thật vào theme riêng, giữ nguyên Forest Hour, lưu ngày đếm ngược, định vị thử trong Chrome, dự báo mô phỏng và cache. Hai hồ sơ Chrome với API mô phỏng nhận cùng lựa chọn theme đủ điều kiện trong khi Forest Hour vẫn nằm trong danh sách lưu trên máy. Open-Meteo trả HTTP 200 và cho phép CORS với yêu cầu tọa độ mẫu. Google OAuth thật còn cần xác minh trên tài khoản người dùng.

## 2026-11-28 · Đăng nhập Google và đồng bộ dữ liệu cá nhân

- Thêm mục Đồng bộ đám mây song ngữ trong Cài đặt New Tab. Tài khoản Google đồng bộ theme đủ điều kiện, ghi chú và Quick Links đã lưu. Khi có xung đột, giao diện cho chọn bản trên thiết bị hoặc bản đám mây.
- Theme dùng ảnh tự tải lên chỉ lưu trên máy. Hiển thị thông báo trong luồng tạo và chỉnh sửa theme, trên thẻ theme và trong mục Đồng bộ đám mây.
- Chủ dự án đã chạy SQL trên Supabase. API thật xác nhận Google đã bật và chặn yêu cầu đồng bộ chưa đăng nhập. PostgreSQL cục bộ xác minh phân tách dữ liệu hai tài khoản và chặn ba trường hợp ảnh tự tải lên.
- `npm run check` đạt 39 bài và tạo `dist/`. Chrome kiểm tra luồng New Tab với hai hồ sơ độc lập và đăng nhập mô phỏng. Còn lượt xác minh OAuth đầu cuối bằng tài khoản Google thật.

## 2026-11-28 · Đồng bộ Daily Quote qua Supabase

- Daily Quote tải danh sách đã xuất bản qua Supabase tối đa một lần mỗi 24 giờ cho cả hồ sơ Chrome. Danh sách lưu trong `chrome.storage.local` và các câu seed dùng UUID ổn định để khớp với bản đóng gói.
- `npm run check` đạt 36 bài và dựng `dist/`. Chrome headless nhận 36 dòng từ API thật, thấy câu thơ mới trong widget, và xác minh tab tiếp theo dùng cache mà không tải lại. ZIP chờ chủ dự án đóng từ bản hiện tại.

## 2026-11-28 · Tệp SQL nhập 34 châm ngôn

- Chuẩn bị `docs/supabase/import-quotes.sql` từ bộ châm ngôn song ngữ hiện tại. Ánh xạ mã nguồn sang UUID ổn định và giữ nguyên nguồn trích dẫn.
- Xác minh nội dung và thao tác nhập lại trong cơ sở dữ liệu thử cục bộ. `npm run check` đạt 33 bài. Việc tiếp theo là chạy file trên bảng `public.quotes` của chủ dự án.

## 2026-11-28 · Logo Quick links

- Đóng gói chín logo cho danh sách mẫu, thêm Facebook, ChatGPT, Instagram, LinkedIn và Steam. Tiện ích hiển thị nhãn đầy đủ hoặc xuống dòng khi cần.
- Lối tắt tự thêm có thể hiển thị favicon từ hồ sơ Chrome sau khi người dùng bật tùy chọn. Đã cập nhật tài liệu quyền riêng tư cho bản gửi Store.
- `npm run check` đạt 33 bài. Chrome headless xác minh ở 1280 × 800 và 390 × 844, gồm đọc favicon có thật từ hồ sơ thử đã cấp quyền và hiển thị dự phòng khi chưa cấp quyền.

## 2026-11-28 · Tinh chỉnh giao diện và Daily Quote tự chuyển

- New Tab dùng thẻ kính có chiều sâu, nút và ô nhập bo góc rõ hơn, điểm nhấn vàng ấm và chữ widget dễ đọc hơn.
- Daily Quote tự chuyển sau 12 giây, đoạn dài sau 20 giây. Thanh thời gian và nút tạm dừng nằm cùng hàng với hai nút chuyển câu. Đoạn dài vẫn cuộn trong thẻ.
- `npm run check` đạt 32 bài. Chrome headless xác minh thời gian tự chuyển thực, tạm dừng và tiếp tục, rê chuột, giảm chuyển động, chuyển thủ công EN/VI và bố cục hẹp qua `chrome://newtab/`. Ảnh xem thử chụp từ `dist/`.

## 2026-11-28 · Đồng hồ, Search và Quick links trên New Tab

- Widget Clock thay kiểu hiển thị Digital clock bằng giờ chữ lớn và ngày, mặc định ở bên trái New Tab. Bật, ẩn, di chuyển và lưu qua Chỉnh tiện ích. Bỏ điều khiển kiểu nền và độ đục cho riêng Đồng hồ.
- Preset chưa chỉnh canvas có Search phía trên Quick links ở bên phải, bốn lối tắt mẫu và Daily quote ở góc dưới phải. Viewport hẹp gom các widget thành thẻ xếp dọc. Canvas đã lưu giữ vị trí, dữ liệu và trạng thái ẩn.
- `npm run check` đạt 32 bài. Chrome headless xác minh hiển thị và trạng thái qua `chrome://newtab/` ở kích thước 1280 × 800 và 390 × 844, gồm đổi EN/VI, giữ Clock ẩn qua tab mới và bật lại. Bản build đã có trong `dist/`.

## 2026-11-27 · Mô tả cửa hàng cho 1.1.0

- Cập nhật mô tả dài EN/VI trong `docs/chrome-web-store/LISTING.md` để nêu Châm ngôn mỗi ngày. Tóm tắt trong gói đã ghi đúng 51 hình nền. Đối chiếu nội dung với mã và kiểm tra `git diff --check`. Thay đổi nằm trong tài liệu cửa hàng.

## 2026-11-27 · More by the Creator và widget mặc định

- New Tab có nút More by the Creator ↗ ở góc dưới bên trái. Bảng tiếng Anh hiển thị Share Ups and Downs, Developer Toolkit, 3D Football Manager với biểu tượng quả bóng và Learning Games for Kids. Mỗi liên kết mở một tab riêng.
- Daily quote xuất hiện sẵn ở góc dưới bên phải cho preset chưa có canvas đã lưu. Người dùng vẫn có thể di chuyển, đổi kích thước hoặc ẩn widget.
- `npm run check` đạt 31 bài. Chrome headless xác minh bố cục ở 1366 và 390 px, trạng thái ẩn qua tab mới, bốn địa chỉ liên kết, nút có mũi tên, biểu tượng quả bóng và nội dung tiếng Anh trong giao diện EN/VI. Bản build ở `dist/`, ZIP 1.1.0 chờ chủ dự án đóng lại.

## 2026-11-27 · Mango New Tab Studio và bảy đoạn châm ngôn

- Tên gói 1.1.0 là Mango New Tab Studio Wallpapers & Widgets. Nhãn tab và giao diện dùng Mango New Tab Studio. Đã cập nhật nội dung Chrome Web Store trong kho mã.
- Thêm sáu mục và cập nhật mục Mc 7,20–23 sẵn có. Giữ nguyên câu chữ tiếng Việt người dùng gửi và bổ sung tiếng Anh từ World English Bible. Vòng Châm ngôn mỗi ngày có 34 mục, gồm 26 đoạn Kinh Thánh.
- `npm run check` đạt 30 bài và tạo `dist/` bản 1.1.0. Chrome headless qua `chrome://newtab/` xác minh tên tiện ích, tiêu đề tab, nhãn nút tiện ích, vòng 34 câu, bảy trích dẫn yêu cầu ở cả hai ngôn ngữ và vị trí nút qua mọi câu. ZIP chờ chủ dự án đóng lại.

## 2026-11-27 · Chuyển câu trong widget Châm ngôn mỗi ngày

- Thêm nút mũi tên xem câu trước và câu tiếp theo bằng EN/VI. Bỏ hậu tố WEB khỏi trích dẫn và giữ tên sách, chương và câu. Widget dùng câu của ngày hiện tại khi mở tab mới hoặc sang ngày mới.
- Hai nút nằm ở đáy widget trong Canvas tự do và bố cục thẻ. Thẻ giữ chiều cao và nội dung dài cuộn riêng.
- `npm run check` đạt 30 bài. Chrome headless qua `chrome://newtab/` xác minh vòng 28 câu, 20 trích dẫn, chuyển ngôn ngữ, đặt lại khi đổi ngày và vị trí nút qua các câu ngắn và dài trong Canvas tự do và thẻ ở 390 px. Chủ dự án sẽ đóng lại ZIP 1.1.0.

## 2026-11-27 · Kéo widget tới mép và mặc định tiếng Anh

- Widget Canvas tự do trên New Tab dùng cả vùng nội dung bên cạnh thanh công cụ. Khung Visual Editor và các lớp trang trí giữ tỷ lệ 16:9. Tọa độ và dữ liệu đã lưu dùng cùng định dạng.
- Bản cài mới dùng tiếng Anh. Lựa chọn EN/VI được giữ trong tùy chọn của hồ sơ Chrome.
- `npm run check` đạt 30 bài kiểm thử và build bản 1.1.0. Chrome headless qua `chrome://newtab/` xác minh kéo và lưu vị trí sát các mép ở 1780 × 650, vùng chỉnh sửa ở 390 × 844, bố cục thẻ hẹp, tỷ lệ của lớp trang trí, tiếng Anh khi trình duyệt dùng tiếng Việt và lựa chọn tiếng Việt qua tab khác. ZIP chờ chủ dự án đóng lại.

## 2026-11-27 · Đồng bộ bản phát hành 1.1.0

- Đồng bộ phiên bản 1.1.0 trong package, lockfile, manifest và tài liệu. Changelog ghi chung các thay đổi hiện tại trong mốc 1.1.0.
- `npm run check` đạt 30 bài kiểm thử và build `dist/`. Chrome headless mở New Tab, xác minh manifest 1.1.0, 51 hình nền, năm ảnh Doraemon ở EN/VI, ảnh xem thử và giữ nền khi mở tab khác.
- Chủ dự án sẽ đóng lại ZIP từ bản hiện tại.

## 2026-11-27 · Wallpaper và bộ lọc Doraemon

- Thêm năm wallpaper vẽ lại bằng ImageGen từ ảnh nguồn người dùng cung cấp. Các bản mới mở rộng phố, đồi, rừng và biển theo khung ngang. Thêm bộ lọc Doraemon song song với Anime và Phong cảnh. Thư viện có 51 ảnh. [Ảnh và prompt](docs/ANIME_WALLPAPERS.md)
- Đã xác minh năm ảnh WebP 1600 × 900 và năm ảnh thu nhỏ 480 × 270 trong gói thử cục bộ. `npm run package` chạy `npm run check`, đạt 30 bài kiểm thử. Chrome headless mở `chrome://newtab/`, kiểm tra số ảnh, bộ lọc EN/VI, ảnh thu nhỏ, xem thử, áp dụng và giữ ảnh khi mở tab khác.
- ImageGen chặn cảnh hòa nhạc ngoài vũ trụ và ngắm trăng trên mái nhà. Hồ sơ Chrome sử dụng hằng ngày chưa được nạp lại trong đợt này.

## 2026-11-27 · Xác minh icon trên thanh tab Chrome

- Khai báo icon màu của nút tiện ích ở 16/32 px, với nhãn EN/VI. Nút mở NewTab Studio trong tab mới bằng service worker cục bộ. [Cách Chrome dùng icon của nút tiện ích](https://developer.chrome.com/docs/extensions/reference/api/action)
- Sau khi bật và nạp lại tiện ích, Chrome có giao diện hiển thị logo Xoài thuôn màu vàng cam và lá xanh trên nhãn NewTab Studio ở `chrome://newtab/` và trên nút cạnh thanh địa chỉ. Bấm nút mở đúng trang NewTab Studio.
- `npm run package` đạt 30 bài kiểm thử. Chrome headless xác minh thêm hành vi mở tab và các tệp favicon 16/32 px.

## 2026-11-27 · Biển tên Học viện và favicon màu

- Thêm hàng chữ đỏ Học viện Phụ nữ Việt Nam dọc cạnh mái nghiêng theo ảnh chụp, giữ VWA xanh ở cạnh bên kia. Thay WebP 1600 × 900 và ảnh thu nhỏ 480 × 270. [Ảnh và prompt ImageGen](docs/ANIME_WALLPAPERS.md)
- Tăng độ phủ và độ tương phản màu cho mẫu Xoài thuôn, đồng bộ icon PNG 16/32/48/128 px và khai báo hai kích thước favicon New Tab. Chrome headless tải và giải mã cả hai favicon, kiểm tra điểm ảnh vàng cam và xanh lá. Chưa xác minh màu trên thanh tab của hồ sơ Chrome người dùng.
- `npm run package` đạt 30 bài kiểm thử. Chrome New Tab kiểm tra ảnh thu nhỏ, xem thử, áp dụng và giữ nền qua tab khác.

## 2026-11-27 · Khôi phục chữ VWA trên Đại lộ dưới mây nhạt

- Đối chiếu ảnh gốc `assets/img_2.png` và phục hồi chữ VWA màu xanh trên mái tòa nhà cao bên phải bằng ImageGen. Xuất WebP 1600 × 900 và ảnh thu nhỏ 480 × 270. [Ảnh và prompt](docs/ANIME_WALLPAPERS.md)
- `npm run package` chạy `npm run check`, đạt 30 bài kiểm thử. Chrome headless mở `chrome://newtab/`, kiểm tra ảnh thu nhỏ trong Phong cảnh, xem thử, áp dụng và giữ nền khi mở tab mới.

## 2026-11-27 · Thay ảnh vũ trụ và thêm bộ lọc Conan

- Gỡ Trái Đất xanh, Cồn cát sao Hỏa và Vách đá vũ trụ khỏi Thư viện preset. ID và ảnh vẫn được đóng gói để mở lại theme, nền và lịch đã lưu.
- Bầu trời có ba ảnh ImageGen mới trong Thư viện, xuất WebP 1600 × 900 và ảnh thu nhỏ 480 × 270. Conan có bốn ảnh và các ảnh này vẫn có trong Anime. Tổng số preset là 46. [Ảnh và prompt](docs/WALLPAPERS.md#cảnh-vũ-trụ--110)
- `npm run package` chạy `npm run check`, đạt 30 bài kiểm thử, xác minh Manifest V3. Chrome headless trong hồ sơ tạm mở `chrome://newtab/` để kiểm tra 46 thẻ, ba thẻ cũ đã ẩn, bốn thẻ Conan, ba ảnh mới ở EN/VI, preview 1600 × 900, áp dụng ảnh và giữ ảnh khi mở tab khác.
- ImageGen chặn đầu ra Doraemon.

## 2026-11-26 · Wallpaper anime và bộ lọc Phong cảnh

- Vẽ lại 12 ảnh nguồn và thêm cảnh Conan ở ga ven biển. Thư viện tại mốc này có 46 hình nền. Ảnh mới dùng WebP 1600 × 900 và ảnh thu nhỏ 480 × 270. ImageGen không xuất cảnh Doraemon. [Bảng đối chiếu ảnh nguồn](docs/ANIME_WALLPAPERS.md)
- Bộ lọc có Anime 40, Phong cảnh 43, Thiên nhiên 29, Hoài niệm 4, Bầu trời 9. Một ảnh có thể xuất hiện trong nhiều nhóm.
- `npm run package` chạy `npm run check`, đạt 30 bài kiểm thử. Chrome xác minh danh mục EN/VI, tìm kiếm tiếng Việt không dấu, tải preview 1600 × 900, áp dụng và giữ ảnh ở tab mới, cùng bố cục thư viện ở 390 px.

## 2026-11-26 · Đổi kích thước widget, đồng hồ và châm ngôn

- Có thể kéo góc dưới phải hoặc dùng phím để đổi kích thước widget trên New Tab. Cài đặt mặt đồng hồ có bốn màu, chữ số/vạch/chấm và kim giây. Đồng hồ kim tự vừa khung và đã bỏ thanh cuộn ngang, dọc.
- Widget dùng Be Vietnam Pro cục bộ. Phần nội dung châm ngôn dùng Lora. Vòng 28 ngày gồm 8 câu sẵn và 20 đoạn Kinh Thánh. Tiếng Việt giữ lời người dùng gửi, tiếng Anh trích từ World English Bible theo thứ tự sách Công giáo. Đoạn dài cuộn trong widget Châm ngôn. [Nguồn bản Anh](https://ebible.org/Scriptures/details.php?id=eng-web-c)
- `npm run package` đạt 30 bài kiểm thử. Chrome kiểm tra đổi kích thước bằng chuột, bàn phím và cảm ứng, giữ kích thước khi mở tab khác, bốn mặt đồng hồ, cả hai trục cuộn bị tắt trong canvas và thẻ hẹp, phông đã tải và đoạn Kinh Thánh dài ở EN/VI.
- Đã chuẩn bị mô tả và ảnh minh họa widget cho Store Listing. Bản cục bộ chờ chủ tài khoản gửi.

## 2026-11-26 · Phase 7 · Theme cá nhân và sao lưu

- Bản 1.1.0 thêm My Themes, nhóm workspace, bản nháp tự lưu, Settings, xuất theme kèm ảnh, nhập bản sao và khôi phục toàn bộ. ZIP và mô tả Chrome Web Store đã cập nhật. [Chi tiết triển khai](docs/phases/PHASE_07_RELEASE.md)
- `npm run package` đạt 28 bài kiểm thử và xác minh Manifest V3 trong gói thử tại mốc triển khai Phase 7. Chrome 158 kiểm tra nâng IndexedDB v2 lên v3 với theme cũ, theme và bản sao lưu chuyển giữa hai hồ sơ, ảnh tải lên, ghi chú, bản nháp, workspace và tùy chọn. Xác minh bỏ tệp ảnh sai SHA-256, giữ nguyên dữ liệu khi giả lập hết dung lượng, thử lại thành công, đọc dữ liệu offline, nhân bản/chuyển/xóa theme và giao diện VI ở 390 px.
- Đo trong Chrome headless hồ sơ tạm trên máy hiện tại. New Tab qua `chrome://newtab/` có ảnh nền giải mã sau khoảng 385–484 ms theo phép thăm dò. Khi mở trực tiếp trang extension, DOMContentLoaded khoảng 79 ms và ảnh nền báo tải xong khoảng 128 ms tính từ điều hướng.

## 2026-11-26 · Đồng bộ cấu hình với cách làm của DevPocket

- Đưa lệnh nén vào `package.json`, bỏ script đóng gói riêng và thêm `npm run test:watch` bằng Node. Đồng bộ metadata lockfile với 1.0.0.
- Manifest thêm tên ngắn **New Tab** và CSP cho tài nguyên cục bộ, cho phép ảnh tải lên qua `blob:`.
- `npm run package` đạt 25 bài kiểm thử và tạo [ZIP 1.0.0](newtab-studio-1.0.0.zip). Lỗi nén mô phỏng giữ nguyên ZIP cũ và dọn file tạm. Chế độ test watch chạy trên máy. Chrome nạp ZIP đã giải nén, áp dụng ảnh tải lên và kiểm tra điều hướng tìm kiếm với yêu cầu được chặn trong hồ sơ thử nghiệm.

## 2026-11-26 · Mô tả Chrome Web Store 1.0.0

- Cập nhật mô tả ngắn EN/VI trong gói và mô tả dài theo nhóm chức năng trong [LISTING.md](docs/chrome-web-store/LISTING.md). Tên trong manifest do chủ dự án chọn là **New Tab with Wallpapers & Widgets**.
- `npm run package` đạt 25 bài kiểm thử, build và ZIP. Chrome 158 nạp gói giải nén, xác minh tên, version, mô tả tiếng Anh trong manifest và mở New Tab. Hai mô tả ngắn khớp nội dung Store, dài 97 ký tự tiếng Anh và 84 ký tự tiếng Việt.
- [ZIP 1.0.0](newtab-studio-1.0.0.zip) sẵn cho bước upload. Chủ tài khoản cập nhật Gist và điền Developer Dashboard.

## 2026-11-26 · Đóng gói gửi Chrome Web Store

- Thêm `npm run package` để chạy `npm run check`, tạo ZIP theo phiên bản manifest và kiểm tra ZIP trước khi thay thế bản cùng phiên bản. Đã tạo [ZIP 0.6.8](newtab-studio-0.6.8.zip) với manifest ở gốc.
- 25 bài kiểm thử và build đạt. Chrome 158 nạp thư mục giải nén trong hồ sơ tạm, mở New Tab, tìm ảnh tiếng Việt và áp dụng theme từ Thư viện.
- Gist công khai đọc được và chưa có mục quyền lịch sử Chrome. Trước khi gửi duyệt, chủ tài khoản cập nhật bằng [PRIVACY.md](docs/chrome-web-store/PRIVACY.md) và dùng giải trình quyền trong [LISTING.md](docs/chrome-web-store/LISTING.md). Hộp thoại cấp quyền lịch sử vẫn cần kiểm tra bằng Chrome có giao diện.

## 2026-11-26 · Widget lối tắt trên New Tab

- Bản 0.6.8 mở rộng Liên kết nhanh thành các ô lối tắt. Thêm, sửa và gỡ trang ngay trên New Tab. Cài đặt widget chọn Đã lưu, Hay truy cập hoặc Mới truy cập. Giữ danh sách từ thiết kế cũ và lưu chỉnh sửa mới trong IndexedDB theo ID widget.
- Lịch sử chỉ được đọc sau khi người dùng chọn nguồn lịch sử và Chrome cấp quyền `history` tùy chọn. Sắp xếp trên thiết bị và cập nhật khi lịch sử thay đổi. Bản đóng gói giữ quyền bắt buộc `storage`.
- `npm run check` đạt 25 bài kiểm thử, build Manifest V3 và [ZIP 0.6.8](newtab-studio-0.6.8.zip) đạt. Chrome 158 xác minh bật widget và thêm, sửa, xóa qua hai New Tab trên bản đóng gói. Bản kiểm thử được cấp quyền lịch sử trong hồ sơ tạm xác minh truy vấn Chrome thật, thứ tự Hay truy cập và Mới truy cập, cập nhật sau khi xóa lịch sử và chuyển về Đã lưu. Hộp thoại xác nhận quyền của Chrome chưa được chấp thuận thủ công trong lần chạy headless.
- Đã cập nhật [mô tả Store và lý do quyền history](docs/chrome-web-store/LISTING.md) cùng [chính sách quyền riêng tư](docs/chrome-web-store/PRIVACY.md). Chủ tài khoản cập nhật bản Gist trước khi gửi v0.6.8. Phase 7 còn quản lý theme và backup/restore.

## 2026-11-26 · Phân loại wallpaper trong Thư viện

- Giữ đủ các bộ lọc. Gắn thêm nhãn theo nội dung ảnh. Thiên nhiên có 21 ảnh, Anime 27 ảnh, Hoài niệm 3 ảnh, Bầu trời 5 ảnh và Tất cả 33 ảnh.
- `npm run check` đạt 24 bài kiểm thử và build Manifest V3. Chrome 158 xác minh số ảnh ở từng bộ lọc, tìm kiếm tiếng Việt không dấu và áp dụng Bờ đá tầng lớp từ Thiên nhiên về New Tab. [ZIP 0.6.7](newtab-studio-0.6.7.zip) đã qua kiểm tra.
- Phase 7 tiếp tục với quản lý theme, backup/restore và Developer Dashboard.

## 2026-11-26 · Chỉnh widget trực tiếp trên New Tab

- Bản 0.6.6 thêm nút **Chỉnh tiện ích** ở thanh trái. Chọn một trong 11 loại, kéo bằng chuột hoặc cảm ứng, dùng phím mũi tên, hoặc chỉnh độ đậm của nền kính mờ. Mặc định nền kính 26%. Ẩn rồi hiện lại giữ ID, vị trí và dữ liệu widget.
- Khi lưu vị trí trên theme Tự sắp xếp, theme chuyển sang Canvas tự do. Thay đổi hiển thị giữ chế độ hiện tại. Ở 390 px, có thể kéo trong trình chỉnh và dùng thẻ phân trang khi đóng trình chỉnh.
- `npm run check` đạt 24 bài kiểm thử và build Manifest V3. Chrome 158 trong hồ sơ tạm xác minh kéo chuột và cảm ứng, di chuyển bằng phím, chỉnh nền, Lưu/Hủy, giữ việc cần làm và ghi chú khi mở tab khác, ẩn và bật lại, giao diện tiếng Việt, cùng chuyển đổi Tự sắp xếp sang Canvas tự do. Kiểm tra lại 33 wallpaper, lịch Dune Walk, năm ảnh Store và [ZIP 0.6.6](newtab-studio-0.6.6.zip).
- Còn lại trong Phase 7 là quản lý theme, backup/restore và thao tác Developer Dashboard. Weather tiếp tục chờ đánh giá nguồn.

## 2026-11-26 · Bộ wallpaper anime từ 22 ảnh tham chiếu

- Vẽ lại 22 ảnh trong `assets/` bằng ImageGen, xuất WebP và thumbnail 480 px, đưa vào nhóm Anime. Thư viện có 33 theme. Ảnh gốc vẫn ở `assets/`. [Bảng đối chiếu ảnh gốc và WebP](docs/ANIME_WALLPAPERS.md)
- `20180324_103009.jpg` tương ứng với Bờ đá tầng lớp. Đã sửa Ánh chiều trên ghềnh đá từ `20180326_143940.jpg`: thân và chân hướng ra trước, mặt nhìn nhẹ sang trái theo ảnh gốc. Đã cập nhật cả wallpaper, thumbnail và bảng xem.
- `npm run check` đạt 24 bài kiểm thử và build MV3. Chrome xác minh 33 theme, bộ lọc Anime có 27 kết quả, hai ảnh được hỏi tải được và ảnh đã sửa phủ khung ở 390 px. Đã chụp lại năm ảnh Store và kiểm tra [ZIP 0.6.5](newtab-studio-0.6.5.zip) chứa 22 wallpaper mới cùng thumbnail.

## 2026-11-26 · Thư viện 11 theme có wallpaper

- Gỡ Dune Walk, Pacific Tide, Moss Valley, Clay Coast, Film Club, Radio Days và Postcard khỏi danh mục chọn mới. ID cũ vẫn đọc được khi có thiết kế hoặc lịch đã lưu.
- Chụp lại năm screenshot Store. Xác minh năm ảnh JPEG 1280×800, hai ảnh quảng cáo đúng kích thước và biểu tượng PNG trong suốt. [LISTING.md](docs/chrome-web-store/LISTING.md) có các khối văn bản riêng cho từng trường mô tả và Privacy.
- `npm run check` đạt 24 bài kiểm thử và build MV3. Chrome xác minh 11 wallpaper và lịch cũ Dune Walk. Đã kiểm tra [ZIP 0.6.4](newtab-studio-0.6.4.zip).

## 2026-11-26 · Thu gọn Thư viện theme

- Bản 0.6.3 gỡ 27 mẫu minh họa được chỉ ra trong hai ảnh khỏi Thư viện, tìm kiếm và bộ chọn lịch mới. Thư viện còn 18 mẫu, gồm 11 wallpaper. Nhóm Tối giản, Trừu tượng và Đêm không còn mẫu hiển thị nên đã bỏ bộ lọc tương ứng.
- Thiết kế và lịch đã lưu vẫn đọc được bằng ID cũ. Lịch ngày/đêm mới mặc định dùng Chuyến tàu ven biển vào buổi tối.
- `npm run check` đạt 24 bài kiểm thử và build Manifest V3. Chrome 158 xác minh đầy đủ 27 mẫu đã gỡ, 11 wallpaper và lịch cũ dùng Midnight Orbit. Đã chụp lại năm ảnh Store, cập nhật [LISTING.md](docs/chrome-web-store/LISTING.md) và kiểm tra [ZIP 0.6.3](newtab-studio-0.6.3.zip).

## 2026-11-26 · Logo đã chọn và nội dung Chrome Web Store

- Bản 0.6.2 dùng logo 04 Xoài thuôn cho icon 16/32/48/128 px, favicon và đầu trang trong trình chỉnh sửa. Tóm tắt EN/VI trong gói đồng bộ với mô tả Store Listing.
- [File điền Developer Dashboard](docs/chrome-web-store/LISTING.md) gom mô tả EN/VI, Privacy, quyền `storage`, khai báo mã từ xa, nguồn ảnh và ghi chú review. Gist do chủ dự án cung cấp trả HTTP 200 khi không đăng nhập và hiển thị chính sách song ngữ.
- `npm run check` đạt 23 bài kiểm thử, Vite build và kiểm tra Manifest V3. Chrome headless xác nhận logo mới và favicon, chụp năm ảnh 1280×800 và tạo lại hai ô quảng cáo. [ZIP 0.6.2](newtab-studio-0.6.2.zip) đã được kiểm tra với manifest ở gốc.

## 2026-11-26 · Vòng hai thiết kế logo

- Thêm mẫu 04 Xoài thuôn, 05 X rỗng và 06 Nét bút. Bảng xem hiển thị các mẫu ở 16, 24 và 32 px trên nền sáng và tối. Đã xác minh cả ba PNG 128×128 có nền trong suốt. [Bảng xem vòng hai](docs/chrome-web-store/logo-preview-v2.png)
- Bộ icon trong extension chờ chọn mẫu. `npm run check` đạt 23 bài kiểm thử và build Manifest V3, Chrome xác nhận New Tab mở được trong hồ sơ tạm.
- Chủ dự án sẽ tự đăng [chính sách riêng tư](docs/chrome-web-store/PRIVACY.md) lên GitHub Gist.

## 2026-11-26 · Logo và bản nháp Chrome Web Store

- Vẽ ba mẫu logo xoài chữ X và xuất SVG cùng PNG trong suốt 128×128. [Bảng xem mẫu](docs/chrome-web-store/logo-preview.png)
- Chụp năm ảnh giao diện thật 1280×800 trong hồ sơ Chrome tạm với dữ liệu mẫu. Xuất ô quảng cáo 440×280 và marquee 1400×560. Xác minh kích thước và định dạng của từng ảnh. `npm run check` đạt 23 bài kiểm thử, Vite build và xác minh Manifest V3.
- [Nội dung Store Listing EN/VI](docs/chrome-web-store/LISTING.md) có mục đích duy nhất và giải trình quyền `storage`. [Chính sách riêng tư EN/VI](docs/chrome-web-store/PRIVACY.md) đã được chuẩn bị để chủ dự án đăng trên GitHub Gist.
- Mẫu logo chờ chọn. Bản build 0.6.1 đang dùng bộ biểu tượng hiện tại.

## 2026-11-26 · Tinh chỉnh New Tab đầu Phase 7

- Bản 0.6.1 gom thao tác vào thanh trái, mở tùy chỉnh theo yêu cầu. Widget Trong mờ dùng nền bán trong suốt. New Tab phân trang widget tự sắp xếp theo diện tích khả dụng. Vị trí Canvas tự do vẫn được đọc từ design đã lưu.
- Background Studio thêm **Phủ khung (cắt viền)**, **Đặt lại khung cắt giữa** và **Vừa khung (giữ toàn ảnh)**. Ảnh mới bắt đầu ở giữa. Vừa khung giữ đúng tỷ lệ và giữ nguyên kích thước ảnh nhỏ. Theme cũ giữ cách phủ trước đó.
- Thêm [Đèn làng sau mưa](docs/WALLPAPERS.md#đèn-làng-sau-mưa), ảnh nguyên bản tạo bằng ImageGen. Gallery có 45 preset và 11 theme dùng wallpaper.
- `npm run check` đạt 23 bài kiểm thử, Vite build và Manifest V3. Chrome headless 158 xác minh không cuộn toàn trang hoặc chồng widget ở 3440×1440, 1366×768, 1024×620, 390×844 và 320×480 với chín widget Tự sắp xếp. Kiểm tra phím Escape, đổi trang giữ nội dung Search nháp, Canvas tự do, Chế độ tập trung, tiếng Việt và việc tải PNG 128×128 rồi lưu Vừa khung qua reload đều đạt.
- Tiện ích kết nối đã nhận diện trang NewTab Studio trong hồ sơ Chrome đang mở. Kiểm thử bản 0.6.1 thực hiện riêng trong hồ sơ tạm.

## 2026-11-26 · Phase 6 hoàn thành

- Bản 0.6.0 mở **Hiệu ứng** từ New Tab và bản xem thử trong thư viện. Mỗi theme có thể lưu tuyết, lá rơi, sao, mưa, hạt, chuyển màu hoặc parallax cho nền, cùng hiệu ứng chữ/widget với tốc độ, cường độ và cách phát. Cấu hình xuất cùng JSON bố cục nếu theme có hiệu ứng.
- Lịch hỗ trợ ngày/đêm và tối đa tám khung theo giờ thiết bị, kể cả qua nửa đêm. Khi trùng, khung đầu tiên được ưu tiên. Ngoài khung dùng Forest Hour mặc định. Áp dụng thủ công khi lịch bật chỉ ưu tiên trong tab hiện tại. Chế độ tập trung và hiệu năng lưu cục bộ theo hồ sơ.
- `npm run check` đạt trên Node 22.23.3 với 22 unit test, Vite build và kiểm tra gói Manifest V3. Bản 0.6.0 sẵn trong `dist/`.
- Chrome headless 158.0.8127.89 chạy trang New Tab thật với **Tự sắp xếp** và **Canvas tự do**. Đã thử bảy hiệu ứng nền, chữ/widget, phát một lần/lặp lại, chế độ tập trung, hiệu năng, mô phỏng `prefers-reduced-motion` và chuyển tab thật để kiểm tra tạm dừng và tiếp tục. Lịch đã qua kiểm tra ranh giới ngày/đêm, nửa đêm, khung trùng, giờ trống, ưu tiên thủ công qua reload và trở lại theo lịch. Đã kiểm tra giao diện EN/VI.
- Mẫu Chrome headless với 64 lớp canvas và 24 hạt trong 2,1 giây ghi nhận 0 lần layout mới, 0,3 ms thực thi script và 37,3 ms task qua CDP. Đây là số đo trên máy hiện tại; Phase 7 tiếp tục đo cold start và tải ảnh.
- Hồi quy hai bố cục đạt ở 3440, 1366, 1024 và 390 px. Bộ Phase 5 xác nhận cả 11 widget, dữ liệu IndexedDB cũ, undo/redo, timer sau khởi động lại, xuất thiết kế và Canvas tự do offline ở 320 px.
- Bước tiếp theo là [Phase 7 · Theme Management, Optimization & Publishing](docs/phases/PHASE_07_RELEASE.md).

## 2026-11-26 · Tự sắp xếp widget theo theme

- Bản 0.5.3 thêm lựa chọn **Tự sắp xếp** trong Visual Editor, thứ tự ưu tiên bằng mũi tên, và xem thử trong editor và thư viện. New Tab xếp các widget hiển thị thành hàng với thứ tự ưu tiên đã lưu. Canvas tự do dùng lại tọa độ, kích thước, góc xoay và thứ tự lớp đã lưu. Chế độ và thứ tự nằm trong `canvas.widgetLayout` của từng theme.
- `npm run check` đạt trên Node 22.23.3 với 20 unit test, Vite build và xác minh gói MV3. Bản mới nằm trong `dist/`.
- Chrome headless 158.0.8127.89 mở New Tab thật bằng extension trong hồ sơ tạm. Cùng một theme có sáu widget hiển thị 5, 4, 3 và 1 widget ở hàng đầu tại 3440×1440, 1366×768, 1024×768 và 390×844. Không thấy tràn ngang. Nền phủ vùng hiển thị và ô Search giữ nội dung nháp cùng focus qua các lần đổi chiều rộng.
- Đã xác minh thứ tự ưu tiên, lớp ẩn, chế độ riêng theo theme, giao diện EN/VI, đồng bộ Todo và Notes giữa hai tab và submit Search với dữ liệu mã hóa qua chặn yêu cầu trước khi gửi. Canvas cũ giữ nguyên ID và hình học sau khi đổi chế độ. Mở lại tab vẫn giữ thiết lập và ghi chú.
- Hồi quy Phase 5 trên Chrome đạt với cả 11 loại widget, preset, undo/redo, nâng IndexedDB v1 lên v2, timer sau khi khởi động lại, xuất thiết kế và Canvas tự do ở 320 px khi offline.
- Bước tiếp theo là Phase 6 · Animation & Advanced Customization.

## 2026-11-26 · Đánh giá feedback SuperStart

- Đối chiếu bố cục, dữ liệu cục bộ và 11 widget với feedback. Ghi đề xuất ưu tiên bố cục thích ứng, chuyển cấu hình giữa máy và tích hợp lịch theo từng bước trong [HANDOVER.md](HANDOVER.md#đánh-giá-feedback--26112026).
- Đợt này chỉ đánh giá và cập nhật tài liệu trên bản 0.5.2.

## 2026-11-26 · Wallpaper phong cảnh, Anime và Hoài niệm

- Bản 0.5.2 bổ sung bảy cảnh ImageGen, gồm đường xuyên rừng, người đứng nhìn từ đỉnh núi và hai cảnh quê Việt xưa. Gallery có 44 preset, ưu tiên 10 preset có wallpaper. Forest Hour và Alpine Air dùng ảnh mới với ID cũ.
- Ảnh và thumbnail WebP đóng gói cục bộ. Xem prompt và từng tệp trong [bộ wallpaper](docs/WALLPAPERS.md).
- `npm run check` đạt 19 unit test và build. Chrome kiểm tra bộ lọc Anime và Hoài niệm, preview, áp dụng toàn khung nhìn, 320 px, offline, dùng lại ảnh từ Background Studio và hồi quy widget.

## 2026-11-26 · Nền New Tab phủ toàn khung nhìn

- Bản 0.5.1 đặt nền phủ viewport phía sau điều hướng, chữ, canvas và widget. Ảnh giữ tỷ lệ và dùng cách hiển thị cover. Công cụ chỉnh sửa tiếp tục dùng khung xem riêng.
- Áp dụng từ thư viện mở ngay New Tab và phục hồi nền tùy chỉnh khi chọn lại theme đã lưu. [Nguồn ảnh và vị trí lưu](docs/phases/PHASE_02_BACKGROUND.md#nguồn-và-vị-trí-lưu-nền)
- `npm run check` đạt 19 unit test và build. Chrome xác nhận phủ viewport cho preset, ảnh, màu đơn, gradient, ở màn hình desktop, ultrawide và 320 px. Kiểm tra chọn lại nền, tải offline, đồng bộ tab và hồi quy widget đã pass.

## 2026-11-26 · Phase 5 hoàn thành

### Đã triển khai

- Bản 0.5.0 có 11 widget EN/VI gồm đồng hồ số/kim, ngày và lời chào, tìm kiếm, liên kết nhanh, lịch, Todo, Notes, châm ngôn mỗi ngày, Pomodoro và đếm ngược.
- Thêm ba bố cục Tối giản, Công việc và Học tập vào Visual Editor. Mỗi lần chèn cấp ID mới và được hoàn tác trong một bước. Khi vùng mặc định bận, thử dời hoặc thu nhỏ cụm widget.
- Canvas giữ cấu hình trình bày. IndexedDB v2 thêm kho widgetData cho Todo, Notes và timer, đồng bộ theo ID lớp qua các tab. New Tab ở màn hình hẹp dồn widget thành thẻ. Tệp JSON xuất ra chứa thiết kế và tham chiếu ảnh.
- Sửa thao tác kéo canvas khi Chrome nhả pointer capture dù con trỏ còn nhấn. Weather là phần tùy chọn và để lại sau khi đánh giá nguồn phù hợp.

### Đã xác minh

- `npm run check` pass trên Node 22.23.3. Mười chín unit test pass, Vite build thành công và gói Manifest V3 vượt kiểm tra.
- Smoke test Chrome headless 158.0.8127.89 kiểm tra New Tab thật, nâng IndexedDB v1 lên v2, giữ canvas cũ, chèn preset, undo, 11 loại widget, kiểm tra HTTP/HTTPS và bắt submit tìm kiếm đã mã hóa trước khi gửi ra mạng.
- Hai tab tạo Todo đồng thời, đồng bộ đánh dấu và Notes. Lịch đổi đúng khi mô phỏng qua nửa đêm, timer giữ mốc đích sau khởi động lại và báo hết giờ. JSON tải xuống giữ cấu hình, tách Todo, Notes và timer. Kiểm tra tải lại offline và bố cục 320 px.
- Chạy lại hồi quy Chrome Phase 1–4 với mất pointer capture có chủ đích khi kéo, hủy pointer và cảm ứng 320 px. `dist/` chứa bản 0.5.0 sẵn sàng để nạp local.

Phase 6 · Animation & Advanced Customization là bước tiếp theo trong [lộ trình](ROADMAP.md).

## 2026-11-26 · Bàn giao trước Phase 5

- Thiết lập [bộ tài liệu bối cảnh](PROJECT_CONTEXT.md) và [hướng dẫn tiếp tục với tài khoản Codex khác](HANDOVER.md). Cập nhật quy tắc làm việc cho Codex và Claude Code.
- Kiểm tra trạng thái thư mục. Chưa có repo Git tại đường dẫn hiện tại. Đã đối chiếu checksum mã nguồn, tài nguyên, test và công cụ build khi bàn giao.
- Chạy lại `npm run check` trên Node 22.23.3. Cả 14 unit test pass, Vite build 0.4.0 thành công và gói Manifest V3 vượt kiểm tra. Kết quả Chrome New Tab của bản 0.4.0 nằm ở mục Phase 4 bên dưới.
- Mốc tiếp tục là Phase 5 · Widgets & Layout Presets. Công việc bàn giao lần này chỉ cập nhật tài liệu.

## 2026-11-26 · Phase 4 hoàn thành

### Đã triển khai

- Bản 0.4.0 thêm Visual Editor EN/VI và Free Canvas 1.200 × 675. Chèn hình chữ nhật, elip, khung viền, sticker/emoji, ảnh từ thư viện và chữ.
- Kéo thả, đổi kích thước và xoay bằng chuột hoặc cảm ứng. Có chọn nhiều, bám lưới, đường căn, căn lớp, nhập tọa độ/kích thước và phím tắt.
- Bảng layer hỗ trợ đổi tên, sắp xếp thứ tự, nhóm/tách nhóm, khóa, ẩn/hiện, nhân bản và xóa. Có menu ngữ cảnh và chế độ xem thử.
- Undo/redo giữ tối đa 80 bước trong phiên chỉnh sửa, mỗi thao tác kéo hoàn tất tạo một bước. IndexedDB lưu canvas theo preset, đọc được dữ liệu Phase 1–3 và bảo vệ ảnh được nền hoặc canvas tham chiếu.

### Đã xác minh

- `npm run check` pass trên Node 22.23.3. Mười bốn unit test pass, Vite build thành công và kiểm tra gói Manifest V3 đạt yêu cầu.
- Chrome headless 158.0.8127.89 với hồ sơ tạm kiểm tra New Tab thật và các luồng Phase 1–3. Đã thử kéo, đổi kích thước, xoay, hủy pointer, dịch bằng phím, undo/redo, nhóm, nhân bản, ẩn/khóa, xếp thứ tự, menu ngữ cảnh và xem thử.
- Canvas đồng bộ qua hai tab sau khi áp dụng, giữ nền và chữ đã lưu, chặn xóa ảnh canvas đang dùng và hiển thị lại offline sau khi khởi động Chrome với cùng hồ sơ. Kiểm tra kéo lớp bằng cảm ứng mô phỏng ở 320 px.
- `dist/` chứa bản 0.4.0 sẵn sàng để nạp local.

Phase 5 · Widgets & Layout Presets là bước tiếp theo trong [lộ trình](docs/ROADMAP.md).

## 2026-11-26 · Phase 3 hoàn thành

### Đã triển khai

- Bản 0.3.0 thêm Text Editor EN/VI từ thanh điều hướng và popup xem thử theme. Thêm, sửa hoặc xóa tối đa tám khối chữ cho mỗi preset, đặt trên hoặc dưới đồng hồ.
- Thư viện có 14 mẫu song ngữ gồm lời chào, thơ và châm ngôn. Có châm ngôn ngẫu nhiên và châm ngôn theo ngày địa phương. Chữ nhập hoặc chèn trực tiếp có thể chỉnh sửa.
- Đóng gói Lora và Noto Sans cùng giấy phép; có tùy chọn đơn cách dùng font hệ thống. Chỉnh cỡ, độ đậm, màu, giãn dòng/ký tự, căn lề, bóng, độ đục và góc xoay. Preview và New Tab dùng cùng renderer.
- Theme document v2 lưu các khối chữ trong IndexedDB. Đọc được bản ghi Phase 2 và giữ phần hình nền hoặc chữ khi cập nhật phần còn lại.

### Đã xác minh

- `npm run check` pass trên Node 22.23.3. Mười unit test pass, build Vite thành công và kiểm tra bundle gồm font, giấy phép và hình nền. Đã kiểm tra điểm mã tiếng Việt trong cả hai font.
- Trên Chrome headless 158.0.8127.89, mở New Tab từ extension, kiểm tra các luồng Phase 1–2 và nâng cấp bản ghi nền Phase 2. Chữ nhiều dòng, ký hiệu HTML dạng văn bản, thơ, châm ngôn và các thiết lập typography hiển thị đúng trong preview rồi đồng bộ qua hai tab sau khi áp dụng.
- Kiểm tra đổi ngôn ngữ châm ngôn theo ngày, chỉnh nền giữ chữ, xóa một khối giữ các khối còn lại, lưu qua khởi động lại Chrome với cùng hồ sơ, tải font offline và ngắt dòng cho 1.200 ký tự ở 320 px. Khối xoay được kiểm tra nằm trong khung.
- `dist/` chứa bản 0.3.0 sẵn sàng để nạp local.

## 2026-11-26 · Phase 2 hoàn thành

### Đã triển khai

- Bản 0.2.0 thêm Background Studio EN/VI. Chỉnh nền gốc, màu đơn, gradient, ảnh hoặc trình chiếu với bản xem trước trực tiếp.
- Thư viện có ba hình nền đóng gói kèm nguồn và khu ảnh cá nhân. Tải lên hoặc kéo thả JPG, PNG, WebP tĩnh tối đa 15 MB và 32 megapixel.
- IndexedDB lưu ảnh gốc, metadata, thumbnail và một nền tùy chỉnh cho mỗi preset. Cập nhật nền và lựa chọn đang dùng trong một transaction. Ảnh đang được dùng trong nền đã lưu được bảo vệ khỏi thao tác xóa.
- Thêm chỉnh khung ảnh bằng vị trí/zoom, độ mờ, độ sáng, tương phản, độ bão hòa, độ đục và lớp phủ. Trình chiếu hỗ trợ sắp thứ tự và tạm dừng khi tab ẩn.
- Giữ khả năng đọc lựa chọn cũ từ Phase 1 và cập nhật nền sau commit qua các tab.

### Đã xác minh

- `npm run check` pass trên Node 22.23.3. Sáu unit test pass, build Vite thành công và kiểm tra asset đóng gói đạt yêu cầu.
- Smoke test Chrome headless 158.0.8127.89 trong hồ sơ tạm. Xác minh New Tab thực sự mở trang extension, đọc lựa chọn Phase 1, hiển thị nền tùy chỉnh và đồng bộ hai tab. Ảnh tải lên và zoom còn sau khi khởi động lại Chrome với cùng hồ sơ và nạp lại extension cùng đường dẫn.
- Kiểm tra tệp hỏng và quá dung lượng, mô phỏng hết quota ở bước ghi thumbnail, xác minh rollback ảnh gốc, chặn xóa ảnh đang dùng và xóa được sau khi thay nền. Kiểm tra thứ tự và tạm dừng slideshow, hiển thị offline, locale vi và chiều rộng 320 px.
- `dist/` chứa bản 0.2.0 sẵn sàng để nạp local.

## 2026-11-26 · Phase 1 hoàn thành

### Đã triển khai

- Tạo 20 tệp tài liệu, gồm hướng dẫn Codex/Claude Code, đặc tả, kiến trúc, thiết kế, dữ liệu, kiểm thử, phát hành và đặc tả 9 Phase.
- Tạo New Tab extension Manifest V3 bằng React, Vite, JavaScript, Tailwind và Zustand. Có đồng hồ, ngày và điều hướng sang Theme Gallery.
- Thêm 36 theme, 6 nhóm, tìm kiếm EN/VI có hoặc không dấu, yêu thích, xem thử, chỉnh màu nền và điểm nhấn, áp dụng theme.
- Lưu và đồng bộ ngôn ngữ, theme đang dùng và yêu thích qua chrome.storage.local. Bản Vite phát triển dùng localStorage. Đóng gói theme, icon và metadata en/vi cục bộ.

### Đã xác minh

- 20 tệp Markdown và toàn bộ liên kết nội bộ được kiểm tra.
- `npm run check` pass trên Node 22.23.3. Ba unit test pass, Vite build thành công và bộ kiểm tra xác nhận manifest MV3, đường dẫn New Tab, bundle, icon, metadata en/vi.
- Smoke test Chrome headless 158.0.8127.89 trong profile tạm. New Tab chạy từ extension, Gallery có 36 theme, bộ lọc/tìm kiếm/yêu thích chạy, Escape trả focus, đóng preview giữ nguyên theme, đổi màu và ngôn ngữ đồng bộ qua hai tab, reload offline giữ tùy chọn, Gallery 320 px không tràn ngang và nút xóa bộ lọc khôi phục kết quả.
- Thư mục `dist/` sẵn sàng cho Load unpacked. Chưa gửi Chrome Web Store.

