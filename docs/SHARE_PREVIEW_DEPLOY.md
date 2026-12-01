# Triển khai liên kết chia sẻ Mango

## Tạo tài khoản Cloudflare

[Đăng ký Cloudflare](https://dash.cloudflare.com/sign-up), xác nhận email rồi mở **Workers & Pages**. Có thể thử với địa chỉ `workers.dev` được Cloudflare cấp. [Hướng dẫn tài khoản](https://developers.cloudflare.com/fundamentals/account/create-account/) · [Địa chỉ workers.dev](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/)

## Thiết lập Supabase và build web

1. Trong dự án Supabase hiện tại, mở **SQL Editor → New query**, dán cả tệp [theme-sharing.sql](supabase/theme-sharing.sql) và chạy một lần. Tab **Cron** sẽ có tác vụ `mango-theme-share-cleanup`. Hạn 168 giờ dùng thời điểm trên Supabase. Tác vụ mỗi 15 phút xóa bản hết hạn và chỉ cắt log cũ của chính nó.
2. Giữ `VITE_SUPABASE_URL` và `VITE_SUPABASE_PUBLISHABLE_KEY` trong `.env.local`. Để dùng một ID extension khác với bản Chrome Web Store mặc định, đặt `VITE_SHARE_EXTENSION_ID` trước khi build web. Chỉ cần khóa publishable của Supabase.
3. Trên máy dùng Bash và kích hoạt Node từ hồ sơ như lệnh dưới đây. Khi Wrangler mở trang cấp quyền, đăng nhập Cloudflare và xác nhận.

```bash
source "$HOME/.bash_profile"
npm run share:build
npx wrangler login
npx wrangler deploy
```

Chạy từ gốc repo. `wrangler.jsonc` tải thư mục `dist-share/` và định tuyến `/share` về ứng dụng React. Trang thử qua `npm run share:dev` hoặc `npm run share:preview`. [Cloudflare Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/)

## Kết nối bản extension với trang preview

Sau khi Cloudflare in địa chỉ deploy, đặt `VITE_SHARE_PREVIEW_URL` trong `.env.local` thành origin HTTPS đầy đủ. Chỉ đặt giao thức và tên miền, không thêm đường dẫn `/share`. Build lại extension bằng `npm run check` và nạp lại `dist/` từ `chrome://extensions`. Bản build cấp quyền gửi yêu cầu mở theme cho đúng origin đó. Khi chưa đặt origin, thao tác chia sẻ và nhập từ link chưa xuất hiện.

Để thử **Mở trong Mango** với Load unpacked, sao chép ID của bản dev từ `chrome://extensions`, đặt `VITE_SHARE_EXTENSION_ID` rồi build và deploy lại web, hoặc dùng một bản web thử riêng. Khi phát hành web, dùng ID Chrome Web Store. Bất kỳ bản Mango nào cấu hình cùng origin preview vẫn có thể dùng **Nhập từ liên kết**.

Kiểm tra sau khi deploy bằng cách đăng nhập Google, tạo link cho theme có ảnh đi kèm, mở link bằng một hồ sơ khác, lưu bản sao, rồi thử tắt link. Việc tắt link chỉ chặn lượt đọc tiếp theo. Bản đã lưu vẫn có trong Theme của tôi.

## Triển khai Dashboard quản trị Cộng đồng

1. Trong Supabase của Mango, mở **Authentication → URL Configuration → Redirect URLs**. Thêm đúng `https://<preview-host>/admin/auth/callback`, giữ các URL hiện có của extension. Lấy tên miền từ Worker đang phục vụ trang chia sẻ.
2. Trong Google Auth Platform, mở OAuth Client loại **Web application** đang nối với Supabase. Thêm `https://<preview-host>` vào **Authorized JavaScript origins**. **Authorized redirect URIs** giữ callback `https://<project-ref>.supabase.co/auth/v1/callback` mà mục Google provider của Supabase hiển thị. Dùng lại Client ID và secret đang lưu trong Supabase. [Google OAuth với Supabase](https://supabase.com/docs/guides/auth/social-sign-in/auth-google) · [Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls)
3. Từ gốc repo, build và deploy lại Worker hiện tại. Nếu phiên Wrangler đã hết hạn, đăng nhập bằng `npx wrangler login`.

```bash
bash -c 'source "$HOME/.bash_profile" && npm run share:build && npx wrangler deploy'
```

4. Mở **/admin** để vào tổng quan hoặc **/admin/community** để duyệt. Đăng nhập đúng tài khoản Google có UUID trong `mango_private.community_reviewers`. Phiên web tách khỏi extension và được giữ trong tab quản trị khi tải lại. Cộng đồng và nút gửi vẫn chạy trên bản extension được build từ mã mới. [Cấu hình quyền duyệt](phases/PHASE_08_COMMUNITY.md#bật-trên-supabase)

Web gọi các RPC duyệt bằng phiên của tài khoản đang đăng nhập. Supabase kiểm tra UUID trên từng thao tác. Bản web dùng khóa publishable, không chứa Google client secret, khóa Supabase secret hoặc service role. Nếu SQL Cộng đồng và quyền duyệt đã thiết lập, thay đổi này không yêu cầu chạy lại migration.

Mục **/admin/reports** cần migration [theme-community-reports.sql](supabase/theme-community-reports.sql) sau khi Cộng đồng đã hoạt động. Trang dùng cùng callback Google và quyền duyệt hiện có.

Nếu đăng nhập quay về `http://localhost:3000`, kiểm tra **Redirect URLs** trong đúng dự án Supabase của build web. URL `https://<preview-host>/admin/auth/callback` phải khớp đầy đủ và được lưu ở danh sách này. `Site URL` là URL mặc định cho các luồng không có đích hợp lệ. Sau khi cập nhật, bắt đầu lượt đăng nhập mới từ trang quản trị để trình duyệt dùng mã PKCE của lượt mới.
