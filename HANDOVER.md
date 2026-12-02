# Bàn giao phiên làm việc

## 02/12/2026 · Chuẩn bị gói 1.6.0

- Đồng bộ phiên bản 1.6.0 trong package, lockfile, manifest nguồn và manifest sau build. `npm run check` đạt 69 bài. Kiểm tra Chrome New Tab đạt với bản build mới. Có thể chạy `npm run package` để đóng ZIP.

## 02/12/2026 · reCAPTCHA cho form Contact

- Phase 9, hỗ trợ web. `web/contactCaptcha.js` chạy reCAPTCHA v3 khi bấm Send request. `web/contactWorker.js` xác minh ở Worker, sau đó tạo ticket qua Supabase. `docs/supabase/support-recaptcha.sql` thu hồi quyền tạo ticket trực tiếp. Trang theo dõi và nhắn lại tiếp tục dùng link riêng và không tải reCAPTCHA.
- Kiểm tra 67 bài, build web, Worker chạy cục bộ, phân quyền PostgreSQL, hồi quy New Tab và Chrome với Google mô phỏng đều đạt. Chưa xác minh bằng site key thật hoặc deploy. Cần tạo khóa theo `docs/SHARE_PREVIEW_DEPLOY.md`, chạy migration và deploy Worker với secrets.
- Đã tạo khóa Google giới hạn cho reCAPTCHA Enterprise API và khóa Supabase riêng cho Worker. Đã xác nhận đủ năm biến trong tệp cấu hình cục bộ bị Git bỏ qua. Bước triển khai còn lại là chạy migration và deploy Worker.
- Đã gộp cấu hình vào `.env.local`, dùng chung `VITE_SUPABASE_URL` cho web và Worker. Lệnh `npm run share:deploy` lọc năm biến cho Wrangler. Kiểm tra 67 bài, New Tab trên Chrome, Wrangler dry run và kiểm tra khóa backend vắng mặt trong hai bản build đều đạt.
- Đã xác nhận migration trên Supabase thật và deploy bản vá Worker. Worker hiện nhận đúng Site key, từ chối mã CAPTCHA giả và dùng chế độ chuyển hướng tương thích. Supabase chặn hai RPC tạo ticket gọi từ trình duyệt và khóa backend vượt qua kiểm tra quyền. Đã chạy 68 bài, Chrome hồi quy và đối chiếu Cloudflare thật. Kiểm tra thật không tạo bản ghi ticket.
- Đã tái hiện và sửa lỗi khi thư viện Google tải bất đồng bộ trên Chrome. Bản vá chờ `enterprise.ready()` trước khi kiểm tra `execute()`. Đã deploy Cloudflare và xác nhận Google thật cấp token, Worker xác minh xong, Supabase từ chối nội dung thử cố ý không hợp lệ. Không cần migration thêm. Kiểm tra 69 bài và hồi quy New Tab đạt.

## 02/12/2026 · Hộp thư và phản hồi hai chiều cho ticket

- Phase 9, hỗ trợ web. `web/SupportTickets.jsx` và `web/Admin.jsx` có nhóm Chưa đọc/Đã đọc, bộ đếm ở sidebar, hội thoại và nút Đánh dấu đã xử lý. `web/ProSupportTicket.jsx` có ô gửi phản hồi qua link riêng khi ticket đang mở. `docs/supabase/support-inbox.sql` thêm mốc đọc theo tài khoản và RPC phản hồi của khách.
- Đã thử PostgreSQL với dữ liệu cũ và Chrome với hai phía, gồm quyền truy cập, tải lại, phản hồi mới làm ticket chưa đọc, gửi lại khi mất phản hồi, đóng và mở lại. Build web, 63 bài và hồi quy New Tab đạt. Cần áp dụng migration inbox rồi deploy Cloudflare. Chưa triển khai Realtime, thông báo đẩy, CAPTCHA hay bắt buộc đăng nhập khách.

## 02/12/2026 · Các trang chính sách và Contact của Mango PRO

- Phase 9, web PRO. `web/ProInfoPage.jsx`, `web/ProFooter.jsx` và `web/main.jsx` định tuyến bốn trang tiếng Anh `/pro/privacy`, `/pro/terms`, `/pro/refund`, `/pro/contact`. Form Contact giữ luồng Supabase và đường dẫn theo dõi hiện có. Xem thử theme vẫn là popup.
- Đã kiểm tra Chrome desktop và mobile, mở trực tiếp và tải lại bốn trang, popup theme, luồng gửi và theo dõi ticket qua PostgreSQL cục bộ, và hồi quy New Tab. Hai lệnh build đạt. Còn deploy bản web. Nếu migration Support đã áp dụng, việc tách trang không thêm SQL.

## 02/12/2026 · Privacy trên Mango PRO

- Phase 9, web PRO. Nút Privacy ở cuối `/pro` mở popup cùng kiểu với Terms và Refund Policy. `web/ProPolicies.jsx` dùng phần tiếng Anh của `docs/chrome-web-store/PRIVACY.md`. Chrome kiểm tra nội dung khớp nguồn, hành vi đóng và cuộn trên điện thoại. Build web và kiểm tra New Tab đạt. Còn deploy Cloudflare.

## 02/12/2026 · Link theo dõi và phản hồi ticket

- Phase 9, hỗ trợ web. `web/ProContact.jsx` cấp link riêng sau khi gửi, `web/ProSupportTicket.jsx` hiển thị yêu cầu và phản hồi, `web/SupportTickets.jsx` đăng phản hồi trong Dashboard. `docs/supabase/support-tickets.sql` nâng cấp bảng cũ và giới hạn phạm vi đọc của khách.
- Chrome với PostgreSQL cục bộ đã thử sao chép link, trạng thái và phản hồi phía khách, quyền truy cập, gửi lại khi mất phản hồi và link sai. `npm run check` và `npm run share:build` đạt. Cần chạy lại SQL trên Supabase thật rồi deploy Worker hiện có. Dùng quyền Support đã cấp nếu có. Ticket cũ chưa có link và vẫn đọc được trong Dashboard.
- Khi người dùng gặp lỗi SQL `42601` ở đầu hàm `support_submit`, kiểm tra lại tệp hiện tại trên cơ sở dữ liệu trống và khi nâng cấp đều đạt. Có thể tái hiện lỗi nếu bản dán mất dấu chấm phẩy sau index `support_replies_ticket`. Hướng dẫn đã ghi rõ cách dán nguyên tệp vào query mới.

## 02/12/2026 · Contact và Support tickets

- `/pro` có form gửi ticket và mã xác nhận. `/admin/support` có hàng chờ, chi tiết, ghi chú nội bộ, lưu trạng thái và mở lại ticket. Quyền Support cấp riêng theo UUID. Cần chạy `docs/supabase/support-tickets.sql` và cấp quyền trước khi deploy web. Xem hướng dẫn trong `docs/SHARE_PREVIEW_DEPLOY.md`.
- Đã thử Chrome với RPC chạy trên PostgreSQL cục bộ và OAuth mô phỏng. Gửi lại khi mất phản hồi giữ đúng một ticket, tài khoản thường bị chặn, lưu trạng thái không tải lại danh sách. Đã chạy đủ 63 bài kiểm tra và build web. Chưa chạy SQL thật hoặc deploy.

## 02/12/2026 · Điều khoản và hoàn tiền đã lên web PRO

- `/pro` có Terms & Conditions, Refund Policy và Contact bằng tiếng Anh. Hoàn tiền 14 ngày kể từ lần mua đầu cho cả hai gói. Gia hạn không mở chu kỳ hoàn tiền mới. Hoàn toàn bộ gói năm hủy subscription liên quan. Contact dùng kênh FastSpring cho thanh toán và đang chờ chốt kênh sản phẩm Mango. Checkout chưa mở.
- Chrome kiểm tra ba popup, cuộn trên điện thoại và hồi quy chia sẻ/quản trị. Bản web đã deploy qua Wrangler và HTML công khai khớp bản build. Form ticket mới ở mức đề xuất.

## 02/12/2026 · Carousel đã lên Cloudflare

- Đã đối chiếu HTML công khai của `/pro` sau bản deploy với `dist-share/index.html`, kết quả khớp. Web vẫn là trang giới thiệu. Hai nút gói chỉ mở hộp thông báo, quyền PRO hiện được cấp thử qua Supabase. Chờ FastSpring trước khi triển khai thanh toán thật.

## 02/12/2026 · Carousel trang Mango PRO

- Trang `/pro` và popup dùng cùng mục đang xem và URL WebP 1.200 px. Hai ảnh kề và dải ảnh trong popup dùng thumbnail. `web/static/pro-previews/` chỉ có ảnh xem trước cho web, cấu hình Cloudflare cache 24 giờ. Ảnh gốc tiếp tục dùng bucket riêng tư.
- Chrome xác nhận một lượt tải ảnh 1.200 px lúc mở đầu, không tải lại khi mở popup hoặc quay về ảnh đã xem, và mỗi ảnh mới chỉ tải một lần. Đã thử bàn phím, màn hẹp, trang chia sẻ và quản trị. `npm run check` đạt 63 bài, `npm run share:build` thành công. Chủ dự án sẽ deploy `dist-share/`.

## 02/12/2026 · Xác nhận deploy web Mango PRO

- Chủ dự án đã deploy. Trang `/pro` công khai trả đúng bundle JavaScript của bản `dist-share/` vừa kiểm tra. Extension có thể mở trang qua nút Tìm hiểu Mango PRO. Checkout vẫn chưa mở.

## 02/12/2026 · Kiểm tra bản web trước khi deploy

- Đã build `dist-share/` và kiểm tra `/pro`, `/share`, `/admin/community` trên Chrome. Cloudflare đang trả bundle khác bản local mới. Bản xem trước sẵn sàng deploy qua cấu hình `wrangler.jsonc`. Checkout, điều khoản và hoàn tiền vẫn ở trạng thái dự thảo. Chưa deploy.

## 02/12/2026 · Tab Mango PRO trong thư viện

- Tab Mango PRO nằm sau Cộng đồng và có bộ tìm kiếm riêng trên bảy cảnh. Tab Có sẵn hiển thị 47 theme miễn phí trước, rồi đến nhóm bảy theme PRO. Trước/Tiếp theo giữ đúng thứ tự của kết quả đang xem. Chrome đã kiểm tra Anh/Việt và màn hẹp, gồm thứ tự, tìm không dấu và xem thử. `npm run check` đạt 63 bài, build sẵn trong `dist/`.

## 02/12/2026 · Màu thông báo Mango PRO

- Popup khi thiếu quyền PRO dùng nền hồng nhạt, viền đỏ bên trái và chữ đỏ đậm theo mẫu duyệt. Nút tìm hiểu giữ màu xanh. Chrome xác nhận màu, độ đậm và nội dung EN/VI bằng phiên mô phỏng. `npm run check` đạt 63 bài. Reload `dist/` để thấy giao diện mới.

## 02/12/2026 · Dùng lại kết quả kiểm tra PRO

- Kết quả quyền PRO có hạn 5 phút theo phiên Google, dùng chung các New Tab trong hồ sơ qua `chrome.storage.session`. Đổi theme và Áp dụng dùng lại kết quả trong hạn. Ảnh riêng tư vẫn lấy qua Storage khi chưa có ảnh trong bộ nhớ của tab. Chrome mô phỏng đếm một RPC cho nhiều theme, thao tác áp dụng và tab thứ hai, rồi đúng một RPC sau khi hết hạn. `npm run check` đạt 63 bài.

## 02/12/2026 · Đăng nhập Google dùng chung

- Popup PRO đăng nhập tại chỗ. Cài đặt có nút bật/tắt đồng bộ riêng. Phiên cũ đang đồng bộ tiếp tục hoạt động khi tài khoản khớp chủ hồ sơ. Tài khoản khác đăng nhập dùng PRO được, còn thao tác bật đồng bộ bị chặn trước khi gửi dữ liệu.
- Chrome localhost dùng hai phiên Google mô phỏng và đếm request `mango_sync`: đăng nhập, tắt đồng bộ và bật đồng bộ với tài khoản khác không gửi request. Bật đồng bộ đúng chủ hồ sơ và Đồng bộ ngay trên phiên cũ đều gửi đúng tài khoản. `npm run check` đạt 63 bài. Reload `dist/` để thử tài khoản thật.

## 02/12/2026 · Phase 9 · Thông báo khóa trong bản xem trước

- Thông báo PRO nằm trên ảnh xem thử. Chờ đọc phiên trước khi hiện nút đăng nhập. Tài khoản đã đăng nhập và chưa có PRO chỉ thấy nút tìm hiểu. Áp dụng, áp dụng bản sao và chỉnh theme có nền xám khi bị khóa. `npm run check` đạt 63 bài. Chrome với phiên mô phỏng xác nhận cả ba trạng thái tài khoản và màu nút. Bản `dist/` đã sẵn sàng để reload.

## 02/12/2026 · Phase 9 · Thử PRO từ Thư viện theme

- Thư viện gắn nhãn bảy theme PRO và giữ bốn ID preset cũ. New Tab kiểm tra quyền thử qua RPC và lấy ảnh đầy đủ từ bucket Supabase riêng tư bằng phiên người dùng. Khi mất quyền, màn New Tab giữ thiết kế và dùng nền màu trong lúc khóa ảnh. Hai bản build chỉ chứa ảnh thu nhỏ cho bảy cảnh.
- `npm run check` đạt 63 bài. `npm run share:build` thành công. Chrome trên localhost dùng phiên và Supabase mô phỏng đã kiểm tra nhãn, tài khoản thường bị chặn, PRO tải và áp dụng, mất quyền rồi cấp lại. Chrome cũng kiểm tra `/pro`, `/share` và `/admin/community`. Chủ dự án cần thử với hai hồ sơ Chrome và Supabase thật. Chưa deploy hoặc nối thanh toán.

## 02/12/2026 · Phase 9 · Quyền đọc ảnh PRO thử nghiệm

- `docs/supabase/pro-wallpaper-trial.sql` tạo quyền thử theo UUID và thời điểm hết hạn, bảo vệ bucket riêng tư bằng RLS. Đã kiểm tra SQL trên PostgreSQL cục bộ với policy rộng, tài khoản PRO, tài khoản thường, khách và quyền hết hạn. `npm run check` đạt 63 bài. Chủ dự án chạy SQL và thử tải qua phiên Google trên New Tab trước khi tích hợp extension.

## 02/12/2026 · Phase 9 · Ảnh PRO đã tải lên

- Chủ dự án xác nhận đã tải ảnh lên bucket riêng tư `mango-pro-wallpapers`. Chưa kiểm tra bucket trực tiếp. Kho mã chưa có quyền Mango PRO để dùng làm điều kiện đọc ảnh. Giữ bốn ID hiện có khi chuyển sang PRO. Sau khi kiểm thử quyền đọc, theme đã lưu và ảnh xem trước, gỡ bốn tệp đầy đủ khỏi `public/backgrounds`.

## 02/12/2026 · Phase 9 · Tệp tải lên Supabase Storage

- `web/art/` có đủ bảy ảnh để chủ dự án tải lên bucket riêng tư `mango-pro-wallpapers`. Bốn ảnh chép từ `public/backgrounds/` khớp từng byte với bản gốc và bản gốc vẫn phục vụ New Tab. `npm run check` đạt 63 bài và xác nhận tài nguyên New Tab trong gói. Chờ xác nhận tải lên trước khi tích hợp.

## 02/12/2026 · Phase 9 · Danh sách bảy cảnh Mango PRO

- Chốt ba ảnh mới và bốn ảnh có sẵn theo thứ tự trong `web/Pro.jsx`. Chrome tải đủ bảy ảnh và chuyển vòng hai chiều trong bộ xem `/pro`. `npm run check` và `npm run share:build` thành công. Bật quyền PRO và deploy vẫn thuộc bước sau.

## 02/12/2026 · Phase 9 · Trang giới thiệu Mango PRO

- Route web `/pro` trong `web/main.jsx`, giao diện `web/Pro.jsx` và `web/pro.css` với ba ảnh WebP từ ImageGen. Đã kiểm tra Chrome ở 1536 và 390 px, điều hướng ảnh, hai lựa chọn gói, quay lại bằng Esc, và hồi quy route chia sẻ và quản trị. `npm run check` và `npm run share:build` thành công. Trang hiện là bản xem thử cục bộ, chờ FastSpring trước khi nối thanh toán.
- Đã ghi yêu cầu Phase 9 chỉ tài khoản PRO còn hiệu lực mới được tạo liên kết chia sẻ hoặc gửi theme lên Cộng đồng. Đây là yêu cầu hoạch định.

## 02/12/2026 · Phase 7 · Quyền riêng tư cho 1.5.0

- Đã soạn mục Cộng đồng và báo cáo EN/VI trong `docs/chrome-web-store/PRIVACY.md` và câu giải trình `identity` trong `LISTING.md`, đối chiếu luồng Auth cùng dữ liệu Supabase. Chủ dự án cần cập nhật chính sách công khai và ô giải trình trong Chrome Web Store Dashboard trước khi gửi xét duyệt.

## 02/12/2026 · Phase 9 · Theme PRO trong Cộng đồng

- Đã ghi yêu cầu về thiết kế dùng tài nguyên PRO được gửi lên Cộng đồng trong [lộ trình Phase 9](docs/phases/PHASE_09_MONETIZATION.md). Khi chốt quyền PRO, cần đối chiếu luồng áp dụng từ Cộng đồng và nhập liên kết. Đây là ghi chú hoạch định.

## 01/12/2026 · Phase 7 · Chuẩn bị bản 1.5.0

- Đồng bộ phiên bản trong package, lockfile và manifest. `npm run check` đạt 63 bài. Manifest trong `dist/` là 1.5.0. Chrome New Tab qua kiểm tra nhóm Liên kết nhanh và hiệu ứng Trượt lên. Chủ dự án sẽ chạy `npm run package` để tạo ZIP.

## 01/12/2026 · Phase 6 · Hiệu ứng tiện ích khi rời focus

- `SceneEffects.jsx` và `styles.css` giữ hoạt ảnh phát một lần qua hover/focus và dùng trạng thái tạm dừng cho chế độ lặp. Chrome New Tab tái hiện lỗi Trượt lên trước khi sửa và xác nhận bản sửa trên Tìm kiếm, Thêm lối tắt và Châm ngôn mỗi ngày. `npm run check` đạt 63 bài. Reload `dist/` để thử. Phiên bản 1.4.0.

## 01/12/2026 · Phase 5 · Nhóm Liên kết nhanh

- `Shortcuts.jsx`, `Widgets.jsx`, `styles.css` và `i18n.js` thêm bộ chọn nhóm trên New Tab. Tạo nhóm đầu tiên qua Cài đặt lối tắt. Dữ liệu IndexedDB cũ trở thành nhóm Mặc định. Nhóm mới mở ngay, nút + thêm vào nhóm đang xem.
- `widgetModel.js`, `cloudModel.js` và `cloudRepository.js` giữ dữ liệu từng widget, cho đồng bộ nội dung nhóm bằng RPC sẵn có và giữ nhóm đang mở ở hồ sơ. Chrome đã kiểm tra tải lại, bàn phím, khung hẹp và hai ngôn ngữ. `npm run check` đạt 63 bài. `npm run share:build` thành công. Bước còn lại để thử cá nhân là reload `dist/`. Chưa kiểm tra đồng bộ nhóm trên Supabase thật. Phiên bản 1.4.0.

## 01/12/2026 · Phase 8 · Xem như New Tab trong Dashboard

- `CommunityReviewPreview` dùng ảnh nền thu nhỏ ở hai màn admin, mở `NewTabPreview` với bản chụp đang xem và widget mẫu. Chrome đối chiếu tọa độ, kích thước widget với New Tab thật ở 1320 × 850, xác nhận phủ khung ở 390 × 844, Esc giữ mục đang xem và lý do, không phát sinh RPC khi mở hoặc đóng. Chờ deploy lại web Cloudflare.

## 01/12/2026 · Phase 8 · Báo cáo theme

- Extension mở form Báo cáo theme từ menu trên thẻ. Tái dùng phiên Google hiện có hoặc đăng nhập riêng ngay trong form. `docs/supabase/theme-community-reports.sql` ràng buộc một báo cáo mỗi tài khoản/theme và kiểm tra quyền duyệt. Dashboard có `/admin/reports` để đọc, bỏ qua hoặc gỡ theo quyết định của người duyệt.
- Chrome và PostgreSQL cục bộ kiểm tra đăng nhập mô phỏng, phiên có sẵn, chống gửi trùng, báo lỗi, bỏ qua và xác nhận gỡ. Để thử Supabase thật, chạy migration mới, reload `dist/` và deploy bản web. Phiên bản package và manifest vẫn là 1.4.0.

## 01/12/2026 · Phase 8 · Giao diện Dashboard

- `web/admin.css`, `web/Admin.jsx` và `src/CommunityReviewQueue.jsx` chuyển điều hướng sang trái và gọn lại trang tổng quan, bộ lọc, thẻ và thông báo duyệt. Chrome xác nhận điều hướng bên trái ở 1320/900 px, phía trên ở 390 px, cùng hồi quy đăng nhập, duyệt và xem preview. Bước phát hành là deploy lại Worker Cloudflare.

## 01/12/2026 · Phase 8 · Dashboard trên Cloudflare

- Dashboard tại `/admin`, hàng duyệt tại `/admin/community` và callback Google tại `/admin/auth/callback`. `web/Admin.jsx` dùng hàng duyệt chung, `web/adminAuth.js` xử lý OAuth PKCE trong tab. Extension giữ tab Cộng đồng và gửi theme. Dữ liệu và quyền duyệt giữ cùng RPC Supabase.
- Chrome và PostgreSQL cục bộ xác nhận tài khoản thường bị từ chối, OAuth mô phỏng, gia hạn và đăng xuất, hàng chờ không tải lại khi duyệt, lỗi lưu, sidebar và tab Cộng đồng. Việc còn lại là thêm callback trên Supabase và deploy Worker theo [hướng dẫn](docs/SHARE_PREVIEW_DEPLOY.md#triển-khai-dashboard-quản-trị-cộng-đồng), sau đó thử Google thật.

## 01/12/2026 · Phase 8 · Hàng chờ duyệt

- `Community.jsx` cập nhật hàng chờ tại chỗ sau khi Supabase xác nhận duyệt, từ chối hoặc gỡ. Giữ các theme còn lại và con trỏ phân trang. Nếu lưu lỗi, hiện cảnh báo và giữ bản đang xem cùng lý do đã nhập. Chrome xác nhận mỗi lần xử lý chỉ gửi một RPC và còn xem được theme kế tiếp. Nạp lại bản `dist/`.

## 01/12/2026 · Phase 8 · Hạn mức gửi theme

- `theme-community.sql` kiểm tra 2 lượt trong 24 giờ và 10 lượt trong 30 ngày theo tài khoản. `Community.jsx` hiện giới hạn trong hộp gửi, `communityApi.js` ánh xạ từng cảnh báo EN/VI. PostgreSQL cục bộ và Chrome đã qua kiểm thử. Để bật trên dự án đã triển khai, chạy lại toàn bộ SQL và reload `dist/`. Bộ đếm bắt đầu từ lúc chạy SQL mới.

## 01/12/2026 · Phase 8 · Cộng đồng

- Tab Cộng đồng, gửi theme từ Của tôi và màn duyệt riêng trong Cài đặt đã có trong mã nguồn. Các tệp chính là `Community.jsx`, `communityApi.js` và `docs/supabase/theme-community.sql`. API công khai trả 20 thẻ mỗi lượt, ứng dụng giữ cache danh sách 15 phút. Xem và áp dụng không cần đăng nhập.
- PostgreSQL cục bộ và Chrome New Tab đã kiểm tra quyền theo vai trò, ảnh đóng gói, nội dung mẫu, phân trang 20 + 2, cache qua tải lại, duyệt và giữ bản sao sau khi gỡ. Chủ dự án xác nhận đã chạy SQL trên Supabase thật, cấp quyền đúng tài khoản Google và thử gửi, duyệt thành công từ bản local. Gói 1.4.0 đã gửi Store thuộc lần phát hành trước.

## 01/12/2026 · Ảnh Chrome Web Store 1.4.0

- Phase 7. Hai file `docs/chrome-web-store/screenshots/1.4.0-direct-theme-editor-{en,vi}.jpg` chụp từ New Tab trong Chrome nạp ZIP 1.4.0. Cùng cảnh Quảng trường làng đá, bảng Chữ mở và có chữ mẫu. Đã kiểm tra JPEG RGB 1280 × 800, không có alpha. Chủ dự án tải lên thay ảnh Visual Editor ở hai bản địa hóa.

## 01/12/2026 · Chỉnh theme trực tiếp trên New Tab

- Phase 2/3/4/6. `App.jsx` và `ThemeEditor.jsx` mở trình chỉnh toàn khung từ New Tab hoặc Thư viện. `NewTab.jsx` dựng cùng cảnh với các bảng nổi từ `BackgroundStudio.jsx`, `TextEditor.jsx`, `VisualEditor.jsx` và `EffectsStudio.jsx`. `TextLayers.jsx` hỗ trợ kéo chữ và lưu tọa độ tương đối qua `typography.js`.
- Chrome kiểm tra tọa độ widget khi thu bảng ở 1440 × 960 và 390 × 844. Đã kéo đồng hồ, chữ, hình trang trí, đổi thứ tự widget trong Tự sắp xếp, chỉnh vùng cắt và thử mưa. Thoát giữ bản nháp, Áp dụng ghi bản đã chỉnh. Bản `dist/` có thể nạp lại trong Chrome.

## 01/12/2026 · Gộp Thư viện và Chỉnh theme

- Phase 1–7. `App.jsx`, `MyThemes.jsx` và `ThemeEditor.jsx` gộp điều hướng và dùng cùng bản nháp qua bốn tab. Repository đọc các bản nháp cũ và mới, ghi áp dụng chung và giữ bản nháp khác nội dung đã áp dụng. Lịch đổi theme chuyển vào Cài đặt.
- Form bản sao, đổi tên/chuyển và Workspace dùng hộp riêng có viền, lỗi tên trống và trả focus khi thoát. Chrome New Tab kiểm tra tìm kiếm riêng từng tab, lưu bản sao vào Workspace mới, đổi tên và form ở 1440/390 px. Kiểm tra lại nhập/chia sẻ link với RPC mô phỏng.
- Chrome xác nhận nền, bảng màu, chữ, bố cục cá nhân, lớp canvas và hiệu ứng theo cùng bản nháp qua lần mở lại. Xem thử và một lần áp dụng cho cùng thiết kế. `npm run check` đạt 60 bài. Nạp lại bản local từ `dist/` để dùng.

## 01/12/2026 · Thư viện theme và xem thử hình nền

- Phase 2. `BackgroundStudio.jsx` và `styles.css` đặt trạng thái lưu bản nháp vào một dòng dành sẵn dưới hàng nút. Chrome xác nhận nút và khung xem giữ nguyên vị trí ở 1440 px tiếng Việt và 390 px tiếng Anh.
- Phase 1/2. `App.jsx` và `styles.css` gom nút tạo theme từ ảnh với ô tìm kiếm trong Thư viện. `BackgroundStudio.jsx` mở renderer New Tab bằng bản nháp nền hiện tại.
- Chrome kiểm tra khoảng cách ở 1440, 820 và 390 px, lọc theme bằng ô tìm kiếm, rồi đối chiếu ảnh và vùng cắt của Background Studio trước và sau khi áp dụng. Esc giữ giá trị đang chỉnh và trả focus. Nạp lại bản local để dùng.

## 01/12/2026 · Xem thử theo khung New Tab

- Phase 4. `App.jsx` và `VisualEditor.jsx` dùng chung `NewTabPreview.jsx` để xem bản đang chỉnh theo vùng nội dung Chrome và cách hiển thị của `NewTab.jsx`. Esc/Thoát xem trước trả về nút mở cùng bản nháp.
- Chrome headless so vị trí Daily Quote ở 1440 × 960 và vị trí lớp canvas trong bố cục Tự sắp xếp ở 390 × 844 với New Tab sau khi áp dụng. Cả hai luồng giữ lựa chọn theme trong IndexedDB tới khi bấm áp dụng. `npm run check` đạt 59 bài. Nạp lại bản local để dùng.

## 01/12/2026 · Phối màu theo ảnh và bố cục cá nhân

- Phase 2/4. `BackgroundStudio.jsx`, `photoPalette.js` và `styles.css` thêm gợi ý màu theo ảnh tải lên và xem thử trên widget. `TabWidgetEditor.jsx` lưu bố cục đang chỉnh, `LayoutPicker.jsx` mở lại bố cục đó khi tạo theme từ ảnh. Repository và transfer giữ bố cục trong IndexedDB và bản sao lưu đầy đủ.
- Chrome New Tab xác nhận ba bảng màu trên hai ảnh, tên bố cục, vị trí widget, ngày riêng được bỏ khi dùng lại và bảng màu còn sau reload. Kiểm tra EN/VI và khung 390 px. `npm run check` đạt 59 bài. Nạp lại bản local từ `dist/` để dùng.

## 01/12/2026 · Chuẩn bị bản 1.4.0

- Phase 2. `BackgroundStudio.jsx`, `i18n.js` và `styles.css` làm rõ ô Tên khi tạo theme từ ảnh và báo thiếu tên hoặc ảnh khi bấm lưu. Chrome New Tab đã xác nhận cả hai lỗi, lưu và áp dụng theme, sau đó tải lại và mở tab khác. Nạp lại extension từ `dist/` để dùng bản sửa.
- Chrome 1.4.0 xác nhận luồng Tạo theme từ ảnh → Tải ảnh lên → Lưu theme mới → Theme của tôi → Áp dụng theme. Ảnh cục bộ hiển thị lại sau tải lại và khi mở New Tab thứ hai. Hộp chia sẻ báo chỉ lưu trên thiết bị.
- Đồng bộ 1.4.0 trong manifest, package và lockfile. Changelog và chính sách quyền riêng tư EN/VI ghi luồng chia sẻ 7 ngày qua Supabase và Cloudflare. 58 bài kiểm thử đạt. Chrome nạp bản 1.4.0 qua New Tab và xác minh luồng chia sẻ với RPC mô phỏng. Chủ dự án tự đóng ZIP và cập nhật bản chính sách công khai trước khi gửi Store.

## 01/12/2026 · Phase 8 · Chia sẻ theme qua link

- Dùng chung kiểu ô nhập 44 px có viền cho tên và URL trong hộp Chia sẻ lẫn Nhập từ liên kết. Chrome xác nhận viền khi focus, chọn toàn bộ URL và bố cục 390 px. 58 bài kiểm thử đạt. Nạp lại extension để xem bản mới.
- Link mới từ theme có sẵn với tên gốc ghi cờ tùy chọn trong snapshot JSON. Khi đổi EN/VI, web dịch tên trên trang và nhãn tab. Tên tự đặt và link cũ dùng tên đã lưu. 58 bài kiểm thử đạt và Chrome kiểm tra riêng ba trường hợp. Cần cập nhật bản web trên Cloudflare và nạp lại extension để tạo link mới có cờ.
- Countdown mẫu mới nhập dùng cờ tùy chọn để dịch Năm mới / New Year lúc render. Tiêu đề nhập tay thắng cờ và các bản cũ lưu chữ nguyên văn giữ nguyên. Ô nhập link có chiều cao tối thiểu 44 px, viền, placeholder EN/VI, màu viền vàng khi tương tác. Chrome kiểm tra từ New Tab với RPC mô phỏng, đổi ngôn ngữ sau áp dụng, tải lại và nhập tay chính cụm New Year để xác nhận giữ tên.
- Đã thêm Chia sẻ vào thanh trái New Tab và cạnh Tìm theme trong popup. New Tab chia sẻ thiết kế đang áp dụng. Popup chia sẻ theme đang xem cùng bố cục, màu và hiệu ứng đang chọn, không ghi hoặc áp dụng theme. Hai điểm mở dùng chung hộp tạo link 7 ngày. Chrome kiểm tra với RPC mô phỏng rằng theme đang dùng giữ đủ 12 widget và gió, theme chưa áp dụng giữ bố cục Chỉ hình nền đã chọn ở 390 px, New Tab không đổi, Escape trả focus, và nhãn VI mở đúng hộp.
- Đếm ngược mẫu trong link đổi tiêu đề ngắn thành Năm mới / New Year. Chrome xác nhận cả hai nhãn và độ tương phản nút Sao chép link, đổi ngôn ngữ trên web. Bản web mới chờ cập nhật lên Cloudflare.
- Theme của tôi dùng cùng kiểu nút cho Tùy chỉnh và tăng ô Workspace lên 44 px với chữ 14 px. Hộp Chia sẻ tăng tương phản nút đóng, CTA Đồng bộ đám mây và ô nhập. Chrome kiểm tra từ New Tab, thao tác chọn trình sửa, bố cục ở 390 px và luồng khi chưa đăng nhập. Các kiểm tra chia sẻ mô phỏng tiếp tục đạt.
- Trang gốc preview dùng phương án B bằng EN/VI. Chrome xác minh hướng dẫn khi mở URL gốc và thông báo riêng cho link sai hoặc đã tắt. Bản `dist-share/` sẵn sàng cập nhật trên Worker đã deploy.
- Cloudflare đã phục vụ trang preview qua HTTPS (HTTP 200). Đã cấu hình origin trong môi trường local và build lại extension, 57 bài kiểm thử đạt. Supabase trả 404 PGRST202 cho RPC đọc link, cần chạy migration chia sẻ trên dự án hiện tại rồi kiểm tra lại.
- Cài đặt luồng tạo, vô hiệu hóa, xem và nhập link. Supabase chạy RPC từ `docs/supabase/theme-sharing.sql`. Trang `web/` dùng cùng `NewTab.jsx` với extension, kèm dựng cảnh và widget mẫu. `wrangler.jsonc` triển khai `dist-share/` dưới dạng tệp tĩnh.
- 57 bài kiểm thử và hai bản build đạt. Chrome headless dùng RPC mô phỏng xác minh New Tab, 12 loại widget, Forest Hour động, EN/VI, giao diện hẹp, nhập, áp dụng và tắt link. PostgreSQL cục bộ kiểm tra quyền, hết hạn và xóa log với mô phỏng pg_cron.
- Cloudflare đã được cấu hình. Chủ dự án chạy SQL chia sẻ, nhận ID tác vụ Cron 1 và API Supabase thật đã trả HTTP 200 cùng giá trị null cho token thử không tồn tại. Còn kiểm tra tạo, mở và tắt link thật bằng tài khoản Google. Quy trình trong [hướng dẫn triển khai](docs/SHARE_PREVIEW_DEPLOY.md).

## 30/11/2026 · Thời tiết mẫu C và sáu cảnh được chỉnh

- Phase 5. `Weather.jsx` hiển thị sáu thành phố và Vị trí của tôi trên cùng thẻ. `weather.js` gửi yêu cầu theo lô cho thành phố, tách phần định vị và giữ dữ liệu thời tiết hiện tại cũ khi nâng cấp. Biểu tượng nguồn ở tiêu đề.
- Phase 6. `galleryMotionRegions.js` thu vùng đá, đồi, cành, trời và tách vùng lá hoặc mây ở sáu cảnh. Chrome New Tab đối chiếu nhiều khung hình.
- `npm run check` đạt 54 bài. Chrome thử dữ liệu thời tiết mô phỏng với EN/VI, bộ nhớ đệm sau khi tải lại, bật và tắt định vị, và tình huống từ chối quyền. Kiểm tra bố cục sau khi tăng khoảng đệm ở 1440 px và 390 px. Chủ dự án tự đóng ZIP.

## 30/11/2026 · Phạm vi hiệu ứng và mẫu widget Thời tiết

- Phase 6. Bỏ tuyết tích và lá đọng khỏi lộ trình. Phase 5. Chuẩn bị ba mẫu thời tiết hiện tại cho nhiều thành phố hiển thị cùng lúc. Chờ chọn mẫu trước khi sửa widget.

## 30/11/2026 · Rà lại toàn bộ ảnh động trên bản 1.3.0

- Phase 6. Đối chiếu các vùng hiệu ứng với toàn bộ 51 hình nền gốc. Chỉnh 10 cảnh trong `galleryMotionRegions.js` và `wallpaperMotionRegions.js` để giữ vùng núi, sườn đồi, thân cây, đường và mặt trời nằm ngoài hiệu ứng.
- `npm run check` đạt 54 bài. Chrome New Tab mở đủ 51 ảnh. So hai khung hình với WebP gốc ở 50 ảnh động khi bật gió mạnh, xác nhận Làng mái rêu dùng ảnh tĩnh, và thử lại Silver Headland sau khi áp dụng, reload và bật giảm chuyển động. Chủ dự án tự nén ZIP.

## 30/11/2026 · Bộ chọn thời tiết, tuyết và tinh chỉnh Ảnh động

- Phase 5. `Weather.jsx` thêm hộp chọn vị trí cạnh widget, có đủ sáu thành phố và hai ngôn ngữ. `weather.js` lưu ID vị trí cùng dự báo, nâng trạng thái định vị cũ thành Vị trí của tôi và định dạng theo múi giờ địa phương.
- Phase 6. `galleryMotionRegions.js`, `wallpaperMotionRegions.js` và `LiveWallpaper.jsx` chỉnh vùng lá, tóc và mây theo cảnh. Làng mái rêu dùng ảnh tĩnh. Tài nguyên `snow-crystal.svg` dùng cho tuyết rơi.
- `npm run check` đạt 54 bài. Chrome New Tab thử bộ chọn thời tiết với phản hồi dự báo và định vị mô phỏng, kiểm tra 12 ảnh động, một ảnh tĩnh và tuyết trên Alpine Air. Chủ dự án tự chạy `npm run package` cho 1.3.0.

## 30/11/2026 · Giữ chi tiết cố định trên sáu hình nền

- Phase 6. `galleryMotionRegions.js` thu vùng chuyển động theo ảnh gốc. `LiveWallpaper.jsx` hỗ trợ nâng và hạ nhẹ các dải vải, tóc. `effects.js` thêm gợi ý gió cho hai cảnh Conan và Ngõ làng sau mưa.
- `npm run check` đạt 53 bài. Chrome qua New Tab kiểm tra vùng động và tĩnh trên sáu ảnh. Village After Rain vẫn có lớp giọt mưa.
- Phase 5 có bản minh họa bộ chọn **Vị trí của tôi** và sáu thành phố, chờ chốt trước khi triển khai. Chủ dự án sẽ tự đóng ZIP 1.3.0 sau các chỉnh sửa.

## 30/11/2026 · Chuẩn bị gói 1.3.0

- Phase 7. Đồng bộ version trong package, lockfile và manifest. Cập nhật changelog và hướng dẫn đóng gói. ZIP lấy từ `dist/` và loại metadata macOS.
- `npm run check` đạt 53 bài và xác minh MV3. Chrome với hồ sơ thử tải New Tab 1.3.0, hình nền mặc định và ô tìm theme trong xem trước. Đã kiểm tra danh sách tệp dự kiến của ZIP. Chủ dự án sẽ tự chạy `npm run package`.

## 30/11/2026 · Duyệt và tìm theme trong xem trước

- Phase 1. `ThemePreviewDialog.jsx` giữ nguyên dialog khi đổi theme. `App.jsx` và `MyThemes.jsx` truyền danh sách duyệt theo bộ lọc hoặc workspace. `themeCatalog.js` dùng chung cách tìm tên hai ngôn ngữ và bỏ dấu. Điều khiển và thông báo có EN/VI.
- `npm run check` đạt 53 bài, build và xác minh MV3. Chrome New Tab kiểm tra thứ tự Conan, tìm cả hai ngôn ngữ, ảnh nhỏ, bàn phím, chiều rộng 360 px, cùng quy trình áp dụng và nạp lại. Bản build nằm trong `dist/`.

## 30/11/2026 · Mây trôi, ngọn lau và vạt áo theo gió

- Phase 6. `LiveWallpaper.jsx` dùng lớp mây dịch ngang cùng một chiều và hòa giữa hai lượt. Tán lá, lau và vạt áo dùng lớp cục bộ neo theo gốc hoặc đường may với mép mờ nằm trong vùng khoanh. Sóng giữ trình vẽ riêng.
- Rà vùng động trên 51 ảnh. Chỉnh `galleryMotionRegions.js` và `wallpaperMotionRegions.js` cho 10 cảnh ưu tiên cùng một số cảnh có mái, núi, nhân vật hoặc hành tinh nằm sát vùng động. `effects.js` gợi ý gió để thử vạt áo Figure by the Sea và lá ở Valley Through Leaves.
- `npm run check` đạt 53 bài và xác minh MV3. Kiểm tra Chrome New Tab qua nhiều khung hình ở đủ 10 cảnh ưu tiên. Ghi ba GIF cận mây, lau, vạt áo. Bộ kiểm tra hồi quy mở đủ 51 ảnh động, nạp lại Silver Headland và xác nhận chế độ giảm chuyển động.

## 30/11/2026 · Gợn mặt nước và giọt mưa theo cảnh

- Phase 6. `wallpaperRain.js` và `WallpaperRain.jsx` dùng vùng vũng riêng cho Forest Hour, Lanterns After Rain và Village After Rain. Lớp chạy theo hiệu ứng Mưa trên màn xem trước và New Tab.
- `galleryMotionRegions.js` và `wallpaperMotionRegions.js` chỉnh ranh giới sóng và hồ theo ảnh. Watching the Reservoir chia vùng nước hai bên nhân vật. Underwater Adventure thêm tia sáng, bong bóng và chuyển động nước ở nửa phải qua `LiveWallpaper.jsx`.
- `npm run check` đạt 53 bài, build và xác minh MV3. Chrome thử qua New Tab mở đủ 51 ảnh động, lưu và nạp lại Silver Headland, xác nhận WebP tĩnh khi bật giảm chuyển động. Các phép đo vùng nước và chi tiết cần đứng yên nằm trong PROGRESS.md.

## 30/11/2026 · Mẫu giọt nước và gợn vũng Forest Hour

- Phase 6. `ForestRain.jsx` và `forestRain.js` vẽ hai điểm nhỏ giọt từ đầu cành và các vòng gợn trên đoạn đường ướt. Lớp dùng chung khung cắt với nền, bật theo Mưa và tạm dừng theo trạng thái chuyển động của New Tab.
- `npm run check` đạt 52 bài. Chrome qua New Tab xác nhận đúng thứ tự tụ giọt, rơi và chạm nước, lớp có riêng ở Forest Hour, tiếp tục chạy khi tắt Ảnh động và biến mất trong giảm chuyển động. Đã ghi GIF cận cảnh 65 khung hình.

## 30/11/2026 · Hoàn tất Ảnh động cho 51 hình nền

- Phase 6. `galleryMotionRegions.js` thêm 43 cấu hình theo ảnh, ưu tiên vùng biển, hồ và lá. `wallpaperMotionRegions.js` tăng chuyển động cho Pine Footpath, Pine at the Shore, Evening Ferry và Coastal Train. `LiveWallpaper.jsx` làm gợn nước, dịch mây và điều biến ánh sáng theo vùng, giữ nguồn WebP. Mốc giọt nước và gợn vũng vẫn ở phần kế hoạch lúc đó.
- `npm run check` đạt 51 bài. Chrome qua New Tab mở và đo thay đổi khung hình trên 51 ảnh, kiểm tra vùng tĩnh ở sáu ảnh ưu tiên, lưu Silver Headland qua reload và xác nhận WebP khi bật giảm chuyển động. Đã xuất sáu GIF mẫu.

## 30/11/2026 · Rà 51 hình nền và mở rộng ảnh động

- Phase 6. `wallpaperMotionRegions.js` lưu vùng nước và thực vật theo ảnh. `LiveWallpaper.jsx` thêm biến dạng gợn nước theo chiều sâu. Sáu ảnh mới là Islands in Blue, Cedar Path, Coastal Train, Pine Footpath, Evening Ferry và Pine at the Shore. Hai ảnh cũ tiếp tục hoạt động. Ghi GIF mẫu Islands in Blue và Cedar Path.
- `npm run check` đạt 51 bài. Chrome qua New Tab xác minh đủ 51 thẻ, tám ảnh động, mẫu chi tiết cần đứng yên, lưu Islands in Blue qua reload và chuyển lại WebP khi giảm chuyển động. Mốc thời tiết tương tác với cảnh vẫn ở phần kế hoạch.

## 30/11/2026 · Vệt gió mềm và lá trên Forest Hour

- Phase 6. `WindTrails.jsx` dùng vệt thuôn, cong nhẹ, khác đường lướt theo từng vệt. Gió Mạnh gom các vệt thành đợt. Vệt mờ thêm khi có mưa hoặc tuyết. Forest Hour dùng vùng lá riêng trong `LiveWallpaper.jsx`, bật mặc định khi có gió nếu chưa đặt tùy chọn Ảnh động.
- `npm run check` đạt 50 bài. Chrome thử xác nhận hai cụm lá Forest Hour thay đổi trong khi mẫu thân cây và đường giữ nguyên, tắt Ảnh động giữ mưa, và vệt nhạt khi có mưa hoặc tuyết. Ghi hai GIF Lanterns After Rain ở mức Nhẹ và Mạnh, mỗi GIF 52 khung hình.
- Giọt trên lá và gợn vũng nằm trong mốc mở rộng miễn phí của Phase 6.

## 30/11/2026 · Kiểm tra gió trên các hình nền khác

- Phase 6. Chrome qua New Tab xác nhận Forest Hour có mưa kèm gió, Alpine Air có tuyết kèm gió và Coastal Train áp dụng gió thủ công qua Hiệu ứng. Ba mức gió thay đổi chu kỳ nét gió và độ lệch của mưa hoặc tuyết. Chu kỳ rơi giữ nguyên. Kiểu nét gió tự nhiên hơn đang ở bước đề xuất.

## 30/11/2026 · Giữ đầu và đường đá đứng yên trong Lanterns After Rain

- Phase 6. `LiveWallpaper.jsx` giới hạn vùng chuyển động theo hình tóc, nếp vạt áo, tua đèn và vài cụm lá. Chuyển động trên lá tập trung ở đầu lá và giữ cành chính cố định.
- `npm run check` đạt 50 bài. Kiểm tra New Tab trên Chrome lấy mẫu qua 42 khung hình, xác nhận tóc, áo và lá đổi theo thời gian còn vùng tai, cổ, đường đá và cành chính giữ nguyên. Ghi lại GIF mẫu ở mức gió Mạnh.

## 30/11/2026 · Nét gió cuộn và chuyển động Lanterns After Rain

- Phase 6. `SceneEffects.jsx` vẽ nét gió cuộn lướt qua cảnh, dùng cùng tốc độ với gió và chạy được cùng mưa, tuyết hoặc lá. `LiveWallpaper.jsx` tăng độ lay của tóc, áo và đèn lồng. `App.jsx` có công tắc Ảnh động ngay dưới ảnh và chế độ Xem riêng hình nền giúp thấy nhân vật rõ hơn.
- `npm run check` đạt 50 bài. Chrome thử qua New Tab xác nhận nét gió di chuyển, đo vùng tóc và vạt áo ở mức gió Nhẹ, kiểm tra tạm ẩn tiện ích khi xem riêng ảnh, lưu bật tắt ảnh động, hiệu ứng mưa tuyết và giảm chuyển động.
- Đã ghi GIF mẫu 4,7 giây từ chính New Tab trên Chrome, bật Ảnh động và gió Mạnh, dùng Xem riêng hình nền để thấy nhân vật.

## 30/11/2026 · Gió, ảnh động, gợi ý theo cảnh và thêm bố cục

- Phase 5 và 6. `effects.js`, `SceneEffects.jsx` và `WeatherEffectControls.jsx` thêm tốc độ gió độc lập, tương tác với Mưa và Tuyết, và gợi ý khi mở Forest Hour, Lanterns After Rain hoặc Alpine Air. `LiveWallpaper.jsx` làm tóc, áo và đèn lồng lay từ ảnh WebP có sẵn. Cấu hình mới dùng trường tùy chọn trong effects. Áp dụng hoặc bỏ qua lưu cùng theme, giữ dữ liệu đã cấu hình và bản nháp.
- `LayoutPicker.jsx` cuộn ngang cho tám mẫu. Bắt đầu ngày, Lên kế hoạch và Góc thư giãn đều có Daily Quote. Hằng ngày vẫn chọn sẵn cho theme mới.
- `npm run check` đạt 50 bài. Chrome thử qua New Tab xác nhận mức gió với mưa và tuyết, lưu và bỏ qua gợi ý, chuyển động vùng tóc và áo, tạm dừng khi nhận trạng thái tab ẩn, chế độ giảm chuyển động, trình chỉnh Hiệu ứng và cuộn ngang ở 390 px. Build thử ở `dist/`. Gói 1.2.0 đã gửi Store là mốc riêng.

## 29/11/2026 · Đã gửi 1.2.0 để xét duyệt

- Phase 7. Chủ tài khoản nhận xác nhận từ Chrome Web Store rằng tiện ích đã được gửi để xem xét. Kết quả xét duyệt đang chờ. Theo dõi trạng thái trong Developer Dashboard.

## 29/11/2026 · Ảnh bố cục cho Chrome Web Store

- Phase 7. Đã chụp hộp thoại xem trước Forest Hour với mẫu Everyday/Hằng ngày qua New Tab trong Chrome từ ZIP 1.2.0. Hai bản EN/VI nằm trong `docs/chrome-web-store/screenshots/`, tên `1.2.0-everyday-layout-en.jpg` và `1.2.0-everyday-layout-vi.jpg`.
- Xác minh hai ảnh JPEG 1280 × 800 màu 24 bit, không alpha. `npm run check` đạt 49 bài. Chủ tài khoản tải ảnh lên Store Listing và dán mô tả tiếng Anh.

## 29/11/2026 · Bố cục có sẵn

- Phase 2, 5 và 7. `App.jsx`, `BackgroundStudio.jsx` và `LayoutPicker.jsx` xem trước Thoáng, Hằng ngày, Tập trung, Sắp tới và Chỉ hình nền. `widgetLayouts.js` khởi tạo Canvas với Daily Quote ở góc dưới phải và ID riêng khi lưu. `studioRepository.js` giữ thiết kế nguồn và lưu bản sao cùng lựa chọn áp dụng trong một transaction khi theme đã có Canvas hoặc bản nháp. Dùng schema hiện tại.
- `npm run check` đạt 49 bài. Chrome hồ sơ thử qua New Tab xác minh cả năm bố cục, giữ hình nền khi đổi mẫu, lưu qua lần mở lại, tạo bản sao an toàn, Daily Quote ở khung 390 px, tải ảnh riêng và giao diện tiếng Việt. Bản build 1.2.0 ở `dist/`. Chủ dự án có thể nạp lại để xem và đóng ZIP.

## 29/11/2026 · Khôi phục Chrome Search cho 1.2.0

- Phase 5 và 7. Widget Search dùng `chrome.search.query` ở tab hiện tại. Quyền `search` và văn bản giải trình cho Store đã được cập nhật. Thiết kế cũ giữ widget và bố cục. Phạm vi không gồm gợi ý hoặc lưu truy vấn.
- `npm run check` đạt 48 bài. Chrome thử qua New Tab xác nhận truy vấn tiếng Việt chuyển đúng tới Google hoặc DuckDuckGo theo lựa chọn trong cài đặt của từng hồ sơ. Bản build 1.2.0 nằm ở `dist/`.

## 29/11/2026 · Phiên bản 1.2.0

- Phase 7. Đổi version trong package, lockfile, manifest. Changelog 1.2.0 ghi các tính năng mới sau ZIP 1.1.0. Tài liệu phát hành đã chỉ tới tên gói 1.2.0.
- `npm run check` đạt 48 bài. Chrome trên hồ sơ thử đọc được version 1.2.0 và widget YouTube trong New Tab. Việc còn lại trước khi gửi là cập nhật Search sang Chrome Search API, chốt khai báo quyền và đóng ZIP.

## Widget YouTube trên New Tab

- Phase 5. `YouTube.jsx`, `youtube.js`, hai trình chỉnh và bộ chuẩn hóa Canvas lưu tối đa một widget YouTube mỗi theme. Kéo và đổi kích thước theo luồng widget hiện có. Bản lưu gồm mã video và bố cục, có thể đồng bộ cùng theme đủ điều kiện. Trình phát chỉ tải khi bấm Phát tại đây.
- Manifest cho phép nhúng YouTube và xin quyền host tùy chọn lúc phát. Quy tắc phiên DNR nhận diện Mango với YouTube trong đúng khung nhúng. Đã cập nhật hướng dẫn khai báo và quyền riêng tư trong tài liệu Store.
- `npm run check` đạt 48 bài và tạo `dist/`. Chrome thử qua `chrome://newtab/` xác minh kéo bằng chuột, đổi kích thước, không tải iframe trước khi bấm, video YouTube thật chạy, đóng trình phát và tab mới trở lại trạng thái chờ. Hồ sơ thử đã cấp sẵn quyền YouTube để bỏ qua hộp thoại.

## 28/11/2026 · Ngày đích trên Countdown

- Phase 5. `Countdown.jsx` chỉ hiện ngày giờ đích trên Thẻ tím và Tờ lịch. Kiểu Vòng tròn hiện tên, thời gian còn lại và cảnh báo sắp đến. Đã kiểm tra ba kiểu trên New Tab. `npm run check` đạt 46 bài và dựng `dist/`.

## 28/11/2026 · Xem trước kiểu Countdown

- Phase 5. Thẻ Countdown đã lưu không có nút sửa ở New Tab, kể cả sau khi đến hạn. Chọn widget trong Chỉnh tiện ích để sửa. Đổi kiểu cập nhật Canvas lập tức và dùng ngày minh họa khi chưa nhập ngày. Kiểu Vòng tròn rộng hơn và xuống dòng tựa đề bên trong.
- `npm run check` đạt 46 bài. Chrome thử xác nhận cả ba kiểu đổi trực tiếp trước khi lưu, thẻ đã lưu và đã đến hạn không có nút sửa, kiểm tra tựa dài và phân trang hẹp. Bản build ở `dist/`.

## 28/11/2026 · Ba kiểu Countdown và cảnh báo sắp đến

- Phase 5. `Countdown.jsx` và `styles.css` có thẻ tím, vòng tròn và tờ lịch. Chọn một kiểu cho mỗi sự kiện, lưu kiểu cùng ngày giờ. Theme cũ mặc định dùng thẻ tím. Trong 72 giờ cuối hiện nhãn **Sắp đến**, với hiệu ứng đổi màu nhẹ khi chuyển động được phép.
- `TabWidgetEditor.jsx`, `VisualEditor.jsx`, `widgetLayouts.js` và `canvasModel.js` cho tối đa ba Countdown trên mỗi theme, gồm cả widget đang ẩn. Có thể bật từng bộ đếm theo nhu cầu.
- `npm run check` đạt 46 bài và tạo `dist/`. Chrome qua `chrome://newtab/` xác nhận thêm đủ ba, chặn thêm bộ thứ tư, lưu từng kiểu và ngày, giữ cảnh báo tĩnh khi bật giảm chuyển động, và hiển thị đủ qua phân trang ở 390 px.

## 28/11/2026 · Countdown trên New Tab và widget trong suốt

- Phase 5. `Countdown.jsx` cho chọn ngày, giờ và tên ngay trên thẻ New Tab. Nút **Đổi ngày** cập nhật cấu hình qua luồng lưu Canvas. `canvasModel.js` và trình chỉnh chuẩn hóa nền, độ đục của Đồng hồ kim, Ngày và lời chào, Tìm kiếm và Liên kết nhanh. Timer và Pomodoro rời danh sách widget. Khi mở bố cục cũ, giữ các lớp còn lại và bỏ qua widget đã gỡ.
- `npm run check` đạt 44 bài và dựng `dist/`. Hồ sơ Chrome thử xác nhận bốn thẻ trong suốt, không có thanh chỉnh độ đục, bỏ hai mục hẹn giờ, lưu ngày trên thẻ và đổi ngày sau khi mở tab mới. Kiểm tra đồng bộ qua hai hồ sơ với API mô phỏng cũng đạt.

## 28/11/2026 · Danh sách thiết kế đã đồng bộ

- Phase 8. `CloudSyncPanel.jsx`, `cloudModel.js`, `cloudRepository.js` và `cloudSync.js` hiển thị thiết kế đã được xác nhận và thay đổi đang chờ, độc lập với lựa chọn theme đang dùng. Mục giải thích song ngữ nêu phạm vi đồng bộ. Không cần chạy lại SQL.
- `npm run check` đạt 43 bài. Chrome qua `chrome://newtab/` với hai hồ sơ và máy chủ mô phỏng đã xác minh panel khi theme đang dùng khác theme vừa chỉnh, cùng tọa độ widget sau đồng bộ. Bản `dist/` sẵn sàng cho hồ sơ đã cài bản unpacked.

## 28/11/2026 · Theme ảnh cá nhân và widget mới

- Phase 2, 5, 7 và 8. `BackgroundStudio.jsx`, `AssetLibrary.jsx`, `MyThemes.jsx` và `studioRepository.js` tách tạo theme bằng ảnh tải lên khỏi chỉnh nền preset. Theme mới tự lưu trong workspace Cá nhân. Từ đó có thể áp dụng riêng. Preset mang ảnh từ phiên bản cũ giữ dữ liệu và cho khôi phục qua Nền gốc của theme.
- `Weather.jsx` và `weather.js` lấy vị trí sau thao tác bật trong widget, gửi tọa độ làm tròn tới Open-Meteo, lưu dự báo cục bộ và xóa cache khi tắt. Manifest thêm `geolocation` và đúng origin Open-Meteo vào CSP. `Countdown.jsx` dùng bộ đếm từ ngày và giờ địa phương đã chọn, với trường tên tùy chọn trong chỉnh nhanh. Thiết kế cũ giữ bộ hẹn giờ phút.
- `CloudSyncPanel.jsx` và `cloudRepository.js` phân biệt theme hiện tại và các theme chỉ lưu trên thiết bị. Xác nhận lựa chọn dùng phản hồi ghi nhận của Supabase. Bản phát hành vẫn là 1.1.0.
- `npm run check` đạt 42 bài. Chrome qua hai bộ kiểm tra New Tab xác minh tạo theme độc lập, đếm ngược, thời tiết với vị trí thử và dữ liệu mô phỏng, đồng bộ hai hồ sơ và cảnh báo Forest Hour. API dự báo thật xác nhận HTTP 200 và CORS. Tài liệu quyền riêng tư và khai báo quyền Store đã cập nhật trong repo. Bước còn lại là tải lại bản `dist/` ở hồ sơ người dùng và thử Google OAuth thật khi cần.

## 28/11/2026 · Đồng bộ bằng tài khoản Google

- Phase 8 theo phạm vi được chủ dự án duyệt. New Tab → Cài đặt → Đồng bộ đám mây mở đăng nhập Google qua Supabase. `src/cloudAuth.js`, `src/cloudSync.js`, `src/cloudRepository.js` và `src/cloudModel.js` đồng bộ theme đủ điều kiện, ghi chú và Quick Links đã lưu. Thiết bị dùng cùng tài khoản sẽ nhận các bản cập nhật. Nếu hai thiết bị sửa cùng bản ghi, người dùng chọn phiên bản giữ lại.
- Theme có ảnh tự tải lên chỉ lưu trên thiết bị. Thông báo xuất hiện khi chọn ảnh nền, thêm ảnh vào Canvas, lưu bản sao trong Theme của tôi và mở Đồng bộ đám mây. IndexedDB nâng lên v4 để lưu trạng thái đồng bộ. Phiên đăng nhập lưu trong `chrome.storage.local`.
- Chủ dự án đã chạy `docs/supabase/cloud-sync.sql`. API thật xác nhận Google đã bật và trả 401 cho yêu cầu đồng bộ chưa đăng nhập. Kiểm thử PostgreSQL cục bộ xác minh phân tách hai tài khoản và chặn ảnh tự tải lên ở nền, slideshow và Canvas.
- `npm run check` đạt 39 bài và tạo `dist/`. Chrome qua `chrome://newtab/` với hai hồ sơ và nhà cung cấp đăng nhập mô phỏng đã xác minh callback PKCE, đồng bộ dữ liệu, thông báo, xử lý xung đột và đăng xuất. Bước còn lại là đăng nhập bằng tài khoản Google thật trên bản đã tải lại để xác minh cấu hình OAuth đầu cuối.

## 28/11/2026 · Supabase cho Daily Quote

- Phase 5. `src/quoteFeed.js`, `src/useDailyQuoteCatalog.js` và `src/Widgets.jsx` nối Daily Quote với API `public.quotes` đang có. Vite đọc cấu hình từ `.env.local` và thêm chính xác origin Supabase vào CSP của bản build.
- Một yêu cầu đọc danh sách công khai mỗi 24 giờ trên mỗi hồ sơ Chrome. Các tab dùng chung bản lưu gần nhất. API lỗi vẫn dùng dữ liệu đã lưu. Bản build khi thiếu cấu hình dùng 34 câu đóng gói.
- `npm run check` đạt 36 bài. Chrome headless qua `chrome://newtab/` nhận HTTP 200 và lưu 36 dòng công khai. Câu thơ mới hiện trong carousel. Mở tab thứ hai không tải lại. Kiểm tra thêm dữ liệu cache hiện được trong Chrome mà không có lượt tải. Bản build ở `dist/`. Đã cập nhật nội dung Privacy trong repo. Chủ tài khoản cập nhật trang chính sách công khai nếu gửi bản có kết nối.

## 28/11/2026 · Nhập châm ngôn vào Supabase

- Phase 3 và 5. `docs/supabase/import-quotes.sql` nhập 34 châm ngôn từ `src/typography.js`, gồm nội dung và nguồn EN/VI. File giả định đã có bảng `public.quotes`. Mặc định nhập bản nháp. ID UUID ổn định giúp chạy lại và giữ các chỉnh sửa đã lưu.
- Đối chiếu đủ 34 dòng với mã nguồn. Nhập thử hai lần trong SQLite với cú pháp ép UUID được điều chỉnh. Giữ câu mẫu và thay đổi đã lưu. `npm run check` đạt 33 bài và build. Chủ dự án chạy file trên Supabase. Phần kết nối extension sẽ thực hiện sau.

## 28/11/2026 · Logo Quick links và favicon Chrome

- Phase 5. `src/shortcutCatalog.js`, `src/Shortcuts.jsx` và `public/shortcut-icons/` cung cấp chín logo cục bộ với URL chính thức. Tám favicon lấy từ bộ favicon công khai của Google theo tên miền. Gmail dùng favicon từ `ssl.gstatic.com` để đúng logo. Nhãn lối tắt cho phép xuống dòng.
- `src/studioData.js` mở rộng danh sách mặc định hoặc danh sách mẫu nguyên vẹn. Giữ liên kết người dùng đã sửa. Lối tắt tự thêm dùng favicon trong hồ sơ Chrome khi có quyền tùy chọn `favicon`. Mô tả quyền và chính sách EN/VI đã có trong tài liệu Store. Chủ tài khoản cập nhật Gist trước khi gửi.
- `npm run check` đạt 33 bài. Chrome headless qua `chrome://newtab/` xác minh chín logo và URL, Wikipedia đủ chữ, lưới hai hàng, nút cấp quyền và lối tắt tự nhập. Favicon thực được kiểm tra với quyền cấp sẵn trong bản thử và trang fixture cục bộ. Bản build nằm ở `dist/`.

## 28/11/2026 · Giao diện New Tab và Daily Quote tự chuyển

- Phase 5. `src/styles.css` tinh chỉnh thanh công cụ, thẻ kính, ô tìm kiếm, nút bấm, chữ và lối tắt trên New Tab. Giao diện giữ các tùy chọn bề mặt và bố cục đã lưu.
- `src/Widgets.jsx`, `src/App.jsx`, `src/CanvasScene.jsx`, `src/ThemeScene.jsx` và `src/i18n.js` thêm Daily Quote tự chuyển sau 12 giây, tăng lên 20 giây nếu đoạn đang đọc dài hơn 220 ký tự. Có nút tạm dừng, tiếp tục và thanh thời gian. Tự chuyển dừng khi rê chuột, đọc bằng bàn phím, chuyển tab, bật giảm chuyển động hoặc Chế độ hiệu năng. Trạng thái tạm dừng riêng cho phiên hiển thị của widget.
- `npm run check` đạt 32 bài và build `dist/`. Chrome headless trên `chrome://newtab/` xác minh tự chuyển theo thời gian thực, tạm dừng và chuyển tay, vị trí nút, giảm chuyển động, giao diện EN/VI và bố cục 1280 × 800, 390 × 844. ZIP bản cập nhật chờ chủ dự án đóng.

## 28/11/2026 · Widget Đồng hồ và bố cục New Tab mặc định

- Phase 5. `src/Clock.jsx`, `src/App.jsx` và `src/ThemeScene.jsx` dùng chung đồng hồ chữ lớn và ngày cho widget Đồng hồ. Vị trí gốc vẫn nằm bên trái. `Chỉnh tiện ích` lưu được thao tác ẩn, hiện và di chuyển. Đồng hồ không có nền hoặc điều khiển độ đục.
- `src/studioData.js` và `src/styles.css` đặt Search ở trên Quick links bên phải cho preset chưa có Canvas riêng, với lối tắt mẫu chỉnh được. Bố cục hẹp xếp thẻ dọc. Daily quote mặc định vẫn ở dưới bên phải.
- Canvas cũ dùng đồng hồ từ lớp phủ sẽ có widget tương ứng khi đọc. `clockManaged` xác định canvas đã dùng widget để Canvas rỗng hoặc đồng hồ bị ẩn được giữ qua lần mở tiếp theo. Tệp xuất theme và bản nháp giữ cờ này.
- `npm run check` đạt 32 bài kiểm thử và build `dist/`. Chrome headless qua `chrome://newtab/` kiểm tra bố cục 1280 × 800 và 390 × 844, giờ kèm ngày, bốn lối tắt mặc định cùng hàng trên desktop, ẩn và hiện đồng hồ qua tab mới, giao diện EN/VI và quyền lịch sử chưa được cấp. ZIP phát hành vẫn cần đóng lại cho bản build mới.

## 27/11/2026 · Mô tả Chrome Web Store · 1.1.0

- Phase 7. `docs/chrome-web-store/LISTING.md` có bản mô tả dài EN/VI cập nhật tính năng châm ngôn mỗi ngày và hai nút chuyển câu. Đối chiếu tên, số hình nền và tóm tắt với manifest và metadata EN/VI. Chủ tài khoản dán mô tả vào Store listing của mục hiện có.

## 27/11/2026 · More by the Creator và Daily quote mặc định · 1.1.0

- Phase 1 và 5. `src/CreatorProjects.jsx`, `src/App.jsx` và `src/styles.css` thêm nút More by the Creator ở góc dưới bên trái New Tab. Nút và các liên kết có mũi tên chéo. Bảng giữ nhãn tiếng Anh trong cả hai ngôn ngữ, gồm mục thơ Share Ups and Downs và ba dự án theo ảnh duyệt. 3D Football Manager có biểu tượng quả bóng.
- `src/studioData.js`, `src/studioRepository.js` và `src/preferences.js` cấp widget Daily quote ở góc dưới bên phải cho preset chưa lưu canvas. Bố cục đã lưu, kể cả widget bị ẩn hoặc canvas đã xóa hết lớp, được giữ. New Tab hẹp đặt thẻ mặc định sát mép phải trên hàng cuối.
- `npm run check` đạt 31 bài và build `dist/`. Chrome headless qua `chrome://newtab/` xác minh tên và biểu tượng trong bảng, bốn URL, đóng qua Escape và nhấp bên ngoài, EN/VI, vị trí câu mặc định ở 1366 và 390 px, cùng tùy chọn ẩn lưu qua tab mới. Chủ dự án sẽ đóng lại ZIP 1.1.0.

## 27/11/2026 · Tên Mango và châm ngôn song ngữ · 1.1.0

- Phase 1, 3 và 5. Đổi tên công khai trong `public/manifest.json` và tài liệu Chrome Web Store. `index.html`, `src/App.jsx` và các nhãn EN/VI dùng tên gọn Mango New Tab Studio. Tên rút gọn trong manifest là Mango Studio.
- `src/scriptureQuotes.js` thêm sáu đoạn và cập nhật Mc 7,20–23 theo lời tiếng Việt do người dùng gửi, giữ ID mục cũ. Bảy đoạn có tiếng Anh World English Bible và trích dẫn EN/VI. Widget và thư viện chữ dùng chung 34 châm ngôn.
- `npm run check` đạt 30 bài và build `dist/`. Chrome headless xác minh tên trong manifest, tiêu đề tab, nhãn nút tiện ích và vòng 34 câu trên `chrome://newtab/`, gồm bảy trích dẫn yêu cầu trong cả EN/VI. Nút trước/sau giữ nguyên vị trí với nội dung ngắn và dài, kể cả ở 390 px. Chủ dự án sẽ đóng lại ZIP 1.1.0.

## 27/11/2026 · Điều hướng Châm ngôn mỗi ngày · 1.1.0

- Bỏ hậu tố WEB trên trích dẫn trong widget và thêm nút câu trước, câu tiếp theo bằng EN/VI. Widget mở ở câu của ngày hiện tại. Khi đổi ngày hoặc mở tab mới, widget trở về câu của ngày đó.
- Ghim hai nút vào đáy widget. Thẻ trong bố cục tự sắp xếp và màn hình hẹp có chiều cao ổn định, phần trích dẫn dài cuộn riêng. Mã thay đổi ở `src/Widgets.jsx`, `src/i18n.js` và `src/styles.css`.
- `npm run check` đạt 30 bài. Chrome headless xác minh vòng 28 câu, 20 trích dẫn bỏ hậu tố WEB, chuyển EN/VI, trở về câu của ngày và vị trí nút qua cả 28 câu ở Canvas tự do và thẻ rộng 390 px. Bản build 1.1.0 ở `dist/`, ZIP chờ chủ dự án đóng.

## 27/11/2026 · Vùng kéo widget và ngôn ngữ mặc định · 1.1.0

- New Tab dùng toàn bộ vùng nội dung để kéo và đổi kích thước widget. Các lớp trang trí trên New Tab và khung Visual Editor giữ cách bố trí 16:9. Tọa độ lưu tiếp tục dùng mặt phẳng thiết kế 1.200 × 675.
- Lần cài mới mặc định tiếng Anh. Lựa chọn tiếng Việt đã lưu tiếp tục được đọc. Mã chính ở `src/CanvasScene.jsx`, `src/styles.css`, `src/TabWidgetEditor.jsx`, `src/useCanvasGesture.js` và `src/preferences.js`.
- `npm run check` đạt 30 bài kiểm thử. Chrome headless xác minh kéo tới các mép và lưu qua tab mới, vùng chỉnh sửa hẹp, khung trang trí 16:9 và tiếng Anh trên hồ sơ mới có ngôn ngữ trình duyệt tiếng Việt. Chuyển sang tiếng Việt qua menu giữ được qua tab khác. Bản build ở `dist/`. ZIP chờ chủ dự án đóng lại.

## 27/11/2026 · Chốt phiên bản 1.1.0

- Gộp toàn bộ tính năng hiện tại vào mốc phát hành 1.1.0. Đã đồng bộ `package.json`, `package-lock.json`, `public/manifest.json`, changelog và tài liệu phát hành.
- `npm run check` đạt 30 bài kiểm thử. Chrome headless xác minh manifest 1.1.0 qua `chrome://newtab/`, 51 hình nền, bộ lọc Doraemon EN/VI và áp dụng nền qua hai tab.
- Bản build 1.1.0 ở `dist/`. Chủ dự án sẽ đóng lại ZIP từ mã nguồn hiện tại bằng `npm run package`.

## 27/11/2026 · Wallpaper Doraemon sau Phase 7

- Đã xem bảy ảnh nguồn trong `assets/`, gồm phố dưới chân đồi, cảnh trăng, picnic trên cây và các cảnh phiêu lưu. Ảnh nguồn Doraemon dùng lại tên tệp `img.png` đến `img_6.png` của đợt trước.
- Đã chọn năm bản vẽ ngang 16:9 của ImageGen, thêm vào `public/backgrounds/` và bộ lọc Doraemon trong `src/themeCatalog.js` qua danh mục `src/animeWallpapers.js`. Đã cập nhật mô tả EN/VI và Store Listing theo tổng số 51 ảnh.
- `npm run check` đạt 30 bài kiểm thử qua `npm run package`. Chrome headless trong hồ sơ tạm xác minh bộ lọc EN/VI, ảnh thu nhỏ, xem thử và áp dụng qua hai New Tab. [Tiến độ](PROGRESS.md)
- ImageGen chặn cảnh hòa nhạc ngoài vũ trụ và ngắm trăng trên mái nhà. Hồ sơ Chrome sử dụng hằng ngày chưa được nạp lại trong đợt này.

## 27/11/2026 · Nút NewTab Studio trên thanh công cụ Chrome

- Cấu hình `action.default_icon` dùng icon Xoài thuôn 16/32 px cho nút cạnh thanh địa chỉ. Nút mở trang NewTab Studio bằng `public/open-studio.js`. Favicon của nhãn tab được khai báo trong `index.html`.
- Đã bật và nạp lại tiện ích theo xác nhận của người dùng. Quan sát trực tiếp trên Chrome thấy logo màu vàng cam và lá xanh trên nhãn NewTab Studio và trên nút cạnh thanh địa chỉ. Bấm nút mở đúng trang trong tab riêng.
- `npm run package` đạt 30 bài kiểm thử, kiểm tra Manifest V3. Chrome headless trong hồ sơ tạm xác minh hành vi của nút và hai tệp favicon màu.

## 27/11/2026 · Biển tên Học viện và icon Chrome

- Đã bổ sung hàng chữ đỏ trên cạnh mái hẹp của ảnh Đại lộ dưới mây nhạt, dựa vào ảnh cận cảnh và giữ chữ VWA trên cạnh mái dài. Xuất lại WebP 1600 × 900 và ảnh thu nhỏ 480 × 270.
- Đã tăng độ phủ và độ tương phản màu của mẫu Xoài thuôn, đồng bộ PNG 16/32/48/128 px và khai báo favicon 16/32 px trong `index.html`. Chrome headless xác minh các tệp favicon New Tab có màu vàng cam và xanh lá. Thanh tab của hồ sơ Chrome người dùng chưa được quan sát.
- `npm run check` đạt 30 bài qua `npm run package`. New Tab xác minh xem thử, áp dụng và giữ nền qua tab khác.

## 27/11/2026 · Chữ VWA trên Đại lộ dưới mây nhạt

- Đối chiếu `assets/img_2.png` và khôi phục chữ VWA trên mái tòa nhà cao bên phải. Đã cập nhật ảnh 1600 × 900 và ảnh thu nhỏ 480 × 270 trong `public/backgrounds/`. Giữ ID preset để Thư viện và theme đã lưu dùng ảnh mới.
- `npm run check` đạt 30 bài kiểm thử qua `npm run package`. Chrome New Tab xác minh ảnh thu nhỏ, xem thử, áp dụng và giữ nền khi mở tab mới. Tệp ảnh trong gói thử của mốc này khớp với nguồn đóng gói.

## 27/11/2026 · Thư viện sau Phase 7

- Đã đối chiếu ảnh chụp từ chat cũ và gỡ Trái Đất xanh, Cồn cát sao Hỏa, Vách đá vũ trụ khỏi Thư viện preset. Giữ ID và tài nguyên để theme và lịch đã lưu vẫn hoạt động.
- Thêm bộ lọc Conan với bốn ảnh và bổ sung ba cảnh vũ trụ vào Bầu trời. Mã và ảnh ở `src/themeCatalog.js`, `src/animeWallpapers.js`, `src/spaceWallpapers.js`, `src/background.js` và `public/backgrounds/`.
- Ba ảnh vũ trụ đã xuất WebP 1600 × 900 và ảnh thu nhỏ 480 × 270. `npm run check` đạt 30 bài kiểm thử qua `npm run package`. Chrome headless xác minh bộ lọc EN/VI, preview, áp dụng và giữ ảnh qua hai New Tab. [Tiến độ](PROGRESS.md)
- ImageGen chặn đầu ra Doraemon ở đợt này.

## 26/11/2026 · Bổ sung wallpaper sau Phase 7

| Mục | Trạng thái |
| --- | --- |
| Công việc phiên này | Thêm 13 wallpaper anime, đưa Thư viện lên 46 hình nền, thêm bộ lọc Phong cảnh và gắn nhãn Thiên nhiên theo nội dung |
| Tệp chính | [animeWallpapers.js](src/animeWallpapers.js), [themeCatalog.js](src/themeCatalog.js), [bảng đối chiếu ảnh nguồn](docs/ANIME_WALLPAPERS.md) |
| Kiểm tra | 30 bài kiểm thử đạt. Chrome xác minh bộ lọc EN/VI, preview, áp dụng wallpaper và giữ ảnh khi mở tab khác. [PROGRESS.md](PROGRESS.md) |
| Việc tiếp theo | ImageGen không xuất cảnh Doraemon. Chủ tài khoản rà tài nguyên, cập nhật [Store Listing](docs/chrome-web-store/LISTING.md) và gửi ZIP khi phát hành. Phase 8–9 dành cho hoạch định. |

## Đánh giá feedback · 26/11/2026

1. **Bố cục widget thích ứng.** Đã triển khai ở 0.5.3. Visual Editor lưu `canvas.widgetLayout` theo theme, gồm chế độ và thứ tự ưu tiên riêng. New Tab tự xuống hàng ở mọi chiều rộng khi chọn Tự sắp xếp. Các theme cũ dùng Canvas tự do với cách chuyển thành thẻ ở 720 px trở xuống. Cả hai chế độ đã qua hồi quy với hiệu ứng Phase 6.
2. **Chuyển và đồng bộ cấu hình.** Phase 7 đã dự kiến backup/restore với ảnh và dữ liệu cá nhân. Thử nghiệm riêng tính năng đồng bộ tùy chọn nhẹ qua Chrome Sync sau khi có quy tắc xử lý thay đổi từ hai máy. Phạm vi ban đầu là ngôn ngữ, yêu thích, preset và bố cục gọn dùng ảnh có sẵn. [Hạn mức Chrome Storage Sync](https://developer.chrome.com/docs/extensions/reference/api/storage#storage_areas)
3. **Lịch và ứng dụng bên ngoài.** Đề xuất widget lịch 7 ngày, đọc tệp `.ics` cục bộ trước. Nếu cần lịch tự cập nhật, thử Google Calendar đọc lịch với quyền tối thiểu rồi đánh giá Outlook qua Microsoft Graph. Chọn tích hợp Notes/Todo dựa trên ứng dụng người dùng dùng thường xuyên. [Google Calendar Export](https://support.google.com/calendar/answer/37111) · [Google Calendar OAuth](https://developers.google.com/workspace/calendar/api/auth) · [Microsoft Graph](https://learn.microsoft.com/en-us/graph/api/calendar-list-events?view=graph-rest-1.0)

## Chuyển sang tài khoản Codex còn lại

1. Lưu công việc và dừng phiên đang sửa cùng thư mục. Chuyển sang tài khoản có quyền làm việc với dự án.
2. Trong Codex, mở đúng thư mục `/Users/user/Sites/theme-studio`, tạo chat mới và chọn môi trường **Local** để làm trực tiếp trên thư mục. [Môi trường Codex](https://learn.chatgpt.com/docs/environments/modes)
3. Dán lời nhắn dưới đây và thêm yêu cầu bạn muốn thực hiện.

> Đọc AGENTS.md, PROJECT_CONTEXT.md, HANDOVER.md và PROGRESS.md. Kiểm tra Git status và mã hiện tại, giữ các thay đổi có sẵn rồi tiếp tục theo yêu cầu của tôi. Mốc bàn giao là bản 1.1.0 đã hoàn thành Phase 1–7, có trình chỉnh widget ngay trên New Tab, Thư viện 51 theme với nhóm Conan và Doraemon, logo Xoài thuôn và bộ Store Listing.

Mỗi tài khoản ChatGPT Business có lịch sử Codex riêng. Tính năng Share của Codex desktop tạo bản chụp chỉ đọc, có thể đính kèm để tham khảo trong chat mới. Quy trình trên dùng mã và tài liệu trong thư mục chung để tiếp tục công việc. [Quyền xem lịch sử Business](https://help.openai.com/en/articles/8798634-managing-data-sharing-and-privacy-in-chatgpt-business) · [Chia sẻ bản chụp Codex](https://learn.chatgpt.com/docs/use-chatgpt#share-a-read-only-snapshot-of-a-codex-thread)
