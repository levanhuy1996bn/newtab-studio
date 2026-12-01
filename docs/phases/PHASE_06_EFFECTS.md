# Phase 6 · Animation & Advanced Customization

Phụ thuộc renderer và widget ổn định.

1. Tạo schema hiệu ứng nền tuyết, lá, sao, mưa, hạt, chuyển màu và parallax. Ưu tiên CSS transform/opacity, giới hạn số hạt và vùng phủ.
2. Thêm hiệu ứng text và widget với preset cường độ, tốc độ và kết thúc. Tạm dừng render khi tab ẩn. Dừng hiệu ứng trang trí theo prefers-reduced-motion hoặc chế độ hiệu năng.
3. Thêm theme ngày/đêm và lịch theme theo giờ thiết bị. Quy định ưu tiên từ lựa chọn thủ công theo phiên, khung lịch đang bật, tới theme mặc định. Quy tắc vượt nửa đêm và lịch trùng phải xác định.
4. Thêm Focus Mode để ẩn thành phần phụ và Performance Mode để giới hạn hiệu ứng. Lưu mức ưu tiên theo lựa chọn cục bộ.

Nghiệm thu bằng mô phỏng giảm chuyển động, đổi giờ qua ranh giới lịch, mở lại tab đang ẩn và đo chi phí render với nhiều layer.

## Hành vi bản 0.6.0

- **Hiệu ứng** ở New Tab và cửa sổ xem thử theme mở trình chỉnh hiệu ứng. Mỗi theme lưu một hiệu ứng nền, một hiệu ứng chữ và một hiệu ứng widget. Có ba tốc độ Chậm, Vừa, Nhanh và ba mức Nhẹ, Vừa, Mạnh. Chữ và widget có thể phát một lần hoặc lặp. Nút **Phát lại xem thử** khởi động lại hoạt ảnh trong trình chỉnh.
- Tuyết, lá rơi, sao, mưa và hạt lơ lửng dùng tối đa 24 hạt. Chuyển màu dùng lớp phủ. Parallax theo con trỏ dùng một lần cập nhật mỗi khung hình khi có sự kiện. Widget ngừng hoạt ảnh khi rê chuột hoặc focus vào điều khiển. Tab ẩn tạm dừng CSS và xử lý parallax. Giảm chuyển động của hệ thống và Chế độ hiệu năng tắt hoạt ảnh trang trí và tạm dừng trình chiếu ở New Tab và xem thử hiệu ứng.
- **Lịch đổi theme** có chế độ Tắt, Ngày và đêm và tối đa tám khung giờ tùy chỉnh. Giờ dùng múi giờ thiết bị, bắt đầu tính từ đầu khoảng và loại thời điểm kết thúc. Khung có giờ kết thúc nhỏ hơn giờ bắt đầu đi qua nửa đêm. Khung trên cùng được ưu tiên khi trùng. Ngoài khung dùng Forest Hour mặc định. Chế độ Tắt dùng lựa chọn đã áp dụng toàn hồ sơ như các bản trước.
- Khi bật lịch, lựa chọn thủ công có ưu tiên trong tab hiện tại và giữ qua reload. Chọn **Tiếp tục theo lịch** để bỏ ưu tiên. Các tab khác tiếp tục dùng lịch và cùng đọc thiết kế đã lưu.
- **Chế độ tập trung** ẩn điều hướng và các hành động phụ trên New Tab. Đồng hồ, widget và nút thoát chế độ vẫn có thể dùng. Focus và Performance là tùy chọn theo hồ sơ, đồng bộ qua các tab Chrome hiện tại.

## Gió, ảnh động và hiệu ứng gợi ý

- Hiệu ứng tiện ích ở chế độ **Phát một lần** chạy hết khi mở New Tab và giữ trạng thái sau khi người dùng tương tác. Chế độ **Lặp lại** tạm dừng khi rê chuột hoặc focus vào widget rồi tiếp tục từ thời điểm đã dừng.

- Tốc độ gió có bốn mức Tắt, Nhẹ, Vừa và Mạnh. Vệt gió mờ, thuôn và cong nhẹ lướt theo từng đường khác nhau. Mức Mạnh gom vệt thành đợt. Khi có mưa hoặc tuyết, vệt mờ thêm và hạt nghiêng theo gió, giữ tốc độ rơi đã chọn. Với cảnh khô, gió cuốn thêm lá.
- Màn xem trước gợi ý mưa nhẹ và gió cho Forest Hour và Lanterns After Rain, mưa nhẹ và gió cho Village After Rain, tuyết nhẹ và gió cho Alpine Air. Bấm **Xem thử hiệu ứng** để chỉnh trên ảnh. Lựa chọn áp dụng hoặc bỏ qua được ghi cùng theme, và ưu tiên cấu hình đã lưu hay bản nháp của người dùng.
- Nút **Ảnh động** xuất hiện với 50 hình nền trong Thư viện. Làng mái rêu dùng ảnh tĩnh. Hình nền có vùng chuyển động riêng cho mặt nước, cỏ, lá, mây, sương, ánh sáng hoặc cực quang theo cảnh. Nút **Xem riêng hình nền** tạm ẩn tiện ích. Tab ẩn tạm dừng, còn giảm chuyển động và Chế độ hiệu năng dùng WebP tĩnh.

## Rà soát thư viện

- Silver Headland và Hushed Coast ưu tiên hai vùng sóng và bọt biển cách khỏi đá, đường và nhân vật. Karst Lake Temple, Basket Boats Bay và các cảnh hồ cũng có vùng mặt nước riêng. Valley Through Leaves và Meadow Between Ridges ưu tiên tán lá hoặc cỏ tiền cảnh.
- Pine Footpath tăng chuyển động ở đám cỏ và đầu cành, Coastal Train tăng sóng lẫn cỏ, Evening Ferry và Pine at the Shore làm gợn nước và tán lá rõ hơn. Theme đã lưu lựa chọn tắt Ảnh động giữ lựa chọn đó.
- Sóng và gợn nước dùng vùng theo ảnh gốc. Boats at Low Tide giữ thuyền và bãi cát đứng yên. Islands in Blue có gợn gần và xa. Watching the Reservoir giới hạn chuyển động ở mặt hồ hai bên nhân vật. Underwater Adventure bổ sung tia sáng, bong bóng và chuyển động ở vùng nước quanh xe.
- Mây trôi ngang trong vùng trời và hòa khi sang lượt mới. Giữ đường núi và đường chân trời đứng yên. Coastal Train neo lau từ phía gốc, Figure by the Sea lay vạt áo khi có gió, Valley Through Leaves có cụm lá lay và lá cuốn theo gió.

- Hai cảnh Conan dùng mặt nạ riêng cho mây và các mép áo, tóc theo gió. Village After Rain khoanh từng cụm lá và ngọn tre. Stone Village Square giữ kiến trúc cố định và chỉ dịch mây. Roofs in the Clouds và Castle at Blue Hour chỉ lay các cụm lá xa điểm nối, giữ thân và cành chính.

- Với các tán lá tiền cảnh dễ lẫn vào cành gỗ, vùng chuyển động dùng mặt nạ hẹp kết hợp màu lá. Đại lộ lên đèn chỉ có mây trôi khi bật gió. Đảo giữa biển xanh thêm mây trôi khi có gió và giữ vùng sóng riêng. Tóc chuyển động ở các cảnh có vùng ngọn tóc nhìn rõ đã khoanh.
- Tuyết rơi dùng tinh thể sáu nhánh đóng gói cục bộ, có nhiều kích thước và giữ độ lệch theo gió.

- Bản 1.3.0 rà toàn bộ 51 ảnh. Giữ nguyên mặt trời và đường ở Paper Planes at Sunset, đỉnh đồi ở Town Beneath the Hill, sườn núi ở Green Headland và Karst Lake Temple. Các cụm lá và lau ở Pine Footpath dùng dải ảnh giữ nguyên kích thước khi dịch.

- Thu chuyển động vào từng cụm lá ở Thung lũng qua kẽ lá, Mái chùa trong sương, Ruộng bậc thang trong sương và Cú sút dưới nắng của Conan. Dang tay trên thung lũng giữ thảm cỏ và đồi. Tiệc dưa hấu trên ngọn cây có mây ở hai phía.

## Thời tiết tương tác với cảnh

- Forest Hour, Lanterns After Rain và Village After Rain dùng điểm tụ ở đầu cành hoặc lá. Khi giọt chạm nước, giới hạn gợn và bọt trong vùng vũng được khoanh trên ảnh gốc. Hiệu ứng chạy cùng chế độ Mưa ở màn xem trước và New Tab. Dùng cùng khung hình với WebP để giữ điểm rơi khi ảnh đổi bố cục hoặc bị cắt. Tab ẩn tạm dừng. Chế độ hiệu năng và giảm chuyển động tắt lớp này.
- Đây là phần mở rộng miễn phí của Phase 6. Dùng vùng bề mặt riêng cho từng ảnh, kiểm tra vị trí hiệu ứng khi ảnh bị cắt ở khung ngang và dọc.
