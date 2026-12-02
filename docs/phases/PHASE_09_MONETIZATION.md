# Phase 9 · AI & Monetization

Tài liệu định hướng tương lai. Khảo sát sinh theme, hình nền, bố cục và trích dẫn, cùng theme/asset premium, Free/Pro, subscription và thanh toán.

- Đánh giá đầu ra tiếng Việt/Anh, chất lượng bố cục, giấy phép và nội dung. Tạo theme theo schema có kiểm tra và cho người dùng duyệt trước khi áp dụng.
- So sánh xử lý tại máy và nhà cung cấp ngoài theo độ trễ, chi phí và chính sách lưu đầu vào. Đánh giá cơ chế đồng ý, hạn mức và fallback.
- Xác minh nhu cầu, chi phí sinh nội dung và vận hành subscription. Định nghĩa quyền sau khi hủy, hóa đơn, hoàn tiền và hỗ trợ.

Cổng quyết định gồm thử nghiệm có thước đo chất lượng, chi phí trên lượt dùng, kiểm tra quyền riêng tư và phê duyệt phạm vi thương mại.

## Theme PRO trong Thư viện Cộng đồng

- Khi áp dụng chính sách Mango PRO, chỉ tài khoản có quyền PRO còn hiệu lực mới được tạo liên kết chia sẻ theme hoặc gửi theme lên Cộng đồng. Kiểm tra quyền ở cả giao diện và backend. Quy tắc này áp dụng cho người chia sẻ hoặc người gửi, kể cả khi thiết kế dùng theme miễn phí.
- Tính đến trường hợp người dùng gửi thiết kế có hình nền hoặc hiệu ứng PRO. Thiết kế được duyệt cần giữ yêu cầu quyền PRO khi đăng và khi người khác lưu bản sao. Việc đăng lên Cộng đồng không cấp quyền dùng PRO cho người nhận.
- Phương án cần duyệt: gắn nhãn PRO trên thẻ để mọi người nhận ra trước khi bấm. Cho xem thử bằng dữ liệu mẫu. Chỉ tài khoản có quyền PRO còn hiệu lực mới áp dụng được. Khi gói năm hết hạn, giữ bố cục và tùy chỉnh đã lưu để người dùng có thể áp dụng lại sau khi gia hạn.
- Khi triển khai, kiểm tra quyền ở luồng gửi và áp dụng. Đối chiếu với luồng nhập liên kết chia sẻ riêng để cùng một thiết kế có hành vi nhất quán. Phạm vi xem thử tài nguyên PRO và cách xử lý theme đang dùng tại thời điểm hết hạn vẫn cần chốt.

## Trang giới thiệu Mango PRO

- Đường dẫn `/pro` trong web Cloudflare hiện có. Bản mẫu tiếng Anh đặt thư viện ảnh ở đầu trang và có hai gói mở toàn bộ PRO. Giá minh họa là 14,99 USD/năm và 39,99 USD trả một lần. Hai nút chọn gói cho biết checkout chưa mở. Cần chốt giá, điều khoản, hoàn tiền và tích hợp thanh toán sau khi FastSpring phản hồi.
- Ba ảnh tĩnh được tạo bằng công cụ ImageGen tích hợp. [Lighthouse Through the Storm](../../web/art/pro-lighthouse.webp), [Glasshouse in the Rain](../../web/art/pro-glasshouse.webp), [Aurora Lake](../../web/art/pro-aurora.webp).
- Thứ tự bộ xem ảnh PRO đã được duyệt: Lighthouse Through the Storm, Glasshouse in the Rain, Aurora Lake, Karst Lake Temple, Castle at Blue Hour, Roofs in the Clouds và Stone Village Square. Trang web dùng thumbnail cho các mục kề và dải ảnh, còn mục đang xem dùng WebP 1.200 px với cache 24 giờ. Extension đóng gói thumbnail. Các bản đầy đủ nằm trong bucket riêng tư để thử quyền PRO. Giữ nguyên ID của bốn preset trước đây.

<details>
<summary>Prompt ImageGen cho ba ảnh giới thiệu</summary>

> Use case: stylized-concept. Single premium original scenery artwork for Mango PRO, meant to be one image for an illustrated wallpaper gallery on a premium Chrome New Tab product site. Create landscape 16:9 full-bleed finished illustration of [scene]. Original high-end painterly realism, richly detailed animated-feature environment concept art with believable materials, cinematic lighting, refined cobalt/emerald palette, natural contrast, no existing franchise characters. Keep main focal point in central 60% so both a portrait crop from center and full landscape work and retain the focal point. Believable clean reflections and no distorted structures. No UI, text, annotation, poster borders, panels or watermark.

- **Lighthouse Through the Storm** · night cobalt ocean, a weathered white stone lighthouse with golden light beam on right, layered blue sea mist and luminous breakers racing against rocks, storm clouds, tasteful warm golden beam, iconic readable silhouette
- **Glasshouse in the Rain** · glowing elegant Victorian glass conservatory centered in dark lush emerald rainforest during midnight rain, bronze ribs and tropical vegetation, pale yellow amber interior lamps, subtle pink blossoms at edge, shallow puddles reflect architecture, natural leaf texture
- **Aurora Lake** · mountain lake beneath emerald and muted teal aurora at midnight, a striking snow-capped mountain reflecting in still clear water, tiny alpine wildflowers and dark pines framing corners, stunning natural depth and pristine balanced composition

</details>
