# Phát hành Chrome Web Store

Phase 7 tạo bản phát hành. Kiểm tra chính sách và yêu cầu dashboard tại thời điểm gửi. [Publish in the Chrome Web Store](https://developer.chrome.com/docs/webstore/publish) · [Program Policies](https://developer.chrome.com/docs/webstore/program-policies/policies)

## Chuẩn bị

1. Đồng bộ version package và manifest, chạy `npm ci` và `npm run check`.
2. Cài dist vào hồ sơ sạch. Kiểm tra lần đầu, cập nhật từ bản trước, EN/VI, offline, clock, restore và các chức năng theo TESTING.md.
3. Kiểm tra icon, screenshot, mô tả EN/VI, giấy phép asset và thông tin hỗ trợ.
4. Chuẩn bị chính sách riêng tư phù hợp các tính năng thực tế, mô tả storage, tệp nhập/xuất, cách xóa dữ liệu và trường hợp mở công cụ tìm kiếm hoặc lối tắt bên ngoài.
5. Giải trình quyền `storage` để lưu tùy chọn và quyền tùy chọn `history` cho Liên kết nhanh. Kiểm tra mục đích duy nhất là cá nhân hóa New Tab và rà toàn bộ mã/asset chạy local.

## Tài liệu và ảnh bản 1.2.0

- [Store Listing EN/VI và nội dung điền Privacy](chrome-web-store/LISTING.md)
- [Logo xoài chữ X mẫu 01–03](chrome-web-store/logo-preview.png), [mẫu 04–06](chrome-web-store/logo-preview-v2.png) và [tệp SVG/PNG](chrome-web-store/logos/)
- [Ảnh chụp giao diện Chrome](chrome-web-store/screenshots/), [ô quảng cáo nhỏ](chrome-web-store/small-promo.png) và [marquee](chrome-web-store/marquee.png)
- Chủ dự án đã cung cấp Gist cho [chính sách riêng tư EN/VI](chrome-web-store/PRIVACY.md). URL để điền và trạng thái xác minh nằm trong [Store Listing](chrome-web-store/LISTING.md#url-chính-sách-riêng-tư).

## Đóng gói và gửi

Để build có cập nhật Daily Quote từ Supabase, đặt `VITE_SUPABASE_URL` và `VITE_SUPABASE_PUBLISHABLE_KEY` trong `.env.local`. Lấy ở Connect trong Dashboard và dùng khóa bắt đầu bằng `sb_publishable_`. Bảng `public.quotes` cấp quyền đọc với RLS giới hạn các dòng đã xuất bản. Vite thêm đúng nguồn Supabase vào CSP khi dựng bản cài. [Khóa API Supabase](https://supabase.com/docs/guides/getting-started/api-keys#find-your-keys)

Đồng bộ cá nhân dùng cùng cấu hình trên. Chạy [cloud-sync.sql](supabase/cloud-sync.sql) trong Supabase, bật nhà cung cấp Google và thêm URL chuyển hướng `https://EXTENSION_ID.chromiumapp.org/auth/callback` cho từng ID cài đặt. Trước khi gửi lên Chrome Web Store, cập nhật phần khai báo `identity` và chính sách quyền riêng tư theo [Store Listing](chrome-web-store/LISTING.md).

Bản chia sẻ 1.4.0 dùng cùng dự án Supabase và đọc `VITE_SHARE_PREVIEW_URL` lúc build extension. Kiểm tra link mới trên origin Cloudflare đang dùng và cập nhật chính sách quyền riêng tư công khai theo bản [EN/VI](chrome-web-store/PRIVACY.md). [Hướng dẫn triển khai preview](SHARE_PREVIEW_DEPLOY.md)

```bash
npm run package
```

Lệnh trong `package.json` dùng `zip` và `unzip` trên máy để tạo `newtab-studio-<version>.zip` sau khi chạy kiểm thử và build. Gói 1.4.0 có tên `newtab-studio-1.4.0.zip` và chỉ chứa nội dung `dist/`, có loại trừ metadata macOS như `.DS_Store` và `__MACOSX/`. Mã nguồn, thư mục tài liệu, ảnh chụp Store, dependency phát triển và tệp cấu hình cục bộ nằm ngoài ZIP. ZIP cũ được thay sau khi kiểm tra xong ZIP mới. Manifest nằm ở gốc ZIP. Upload qua Developer Dashboard, điền Store listing, Privacy và Distribution, kiểm tra bản nháp, rồi gửi review khi chủ dự án phê duyệt. Lưu lại ZIP, version, kết quả kiểm thử và release notes. Khi cần sửa bản lỗi, phát hành bản có version tăng với migration tương thích và xác minh khôi phục trên profile hiện có.
