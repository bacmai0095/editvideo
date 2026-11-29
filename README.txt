# AI Video Studio — bộ mã khởi đầu

## File trong gói
- `index.html`: giao diện và bộ chỉnh sửa video chạy trong trình duyệt.
- `auth.js`: đăng ký, đăng nhập, đăng xuất, quên/đổi mật khẩu bằng Supabase.
- `supabase/schema.sql`: giới hạn 5 lượt/ngày ở phía cơ sở dữ liệu.
- `donate-qr.jpeg`: ảnh QR VietinBank bạn đã gửi.

## Cài đặt
1. Mở `auth.js`, thay `YOUR_SUPABASE_PROJECT_URL` và `YOUR_SUPABASE_PUBLISHABLE_KEY`.
   Chỉ dùng publishable/anon key. Tuyệt đối không đưa `service_role` key vào website.
2. Supabase > SQL Editor > New query: dán và chạy `supabase/schema.sql`.
3. Trong Supabase > Authentication > URL Configuration, thêm URL website vào Site URL / Redirect URLs.
4. Đặt `index.html`, `auth.js`, `donate-qr.jpeg` cùng một thư mục trên GitHub Pages hoặc hosting HTTPS.
5. Mở website bằng HTTPS, đăng ký và xác nhận email.

## Cần biết trước khi đưa khách thật sử dụng
- FFmpeg.wasm chạy trong trình duyệt. Lần đầu cần tải core WebAssembly; thiết bị yếu, nhất là điện thoại, có thể không xử lý được video dài hoặc 4K.
- Bản này là MVP: prompt được phân tích bằng quy tắc từ khóa, chưa phải mô hình AI sinh dựng video. Các preset, cắt, tốc độ, âm lượng, nhạc nền và chuyển mã là các thao tác thực.
- Xuất MP4/WebM phụ thuộc codec được build trong FFmpeg core. Nếu core không có encoder cần thiết, thao tác xuất sẽ báo lỗi.
- Bộ lọc + thay đổi độ phân giải cùng lúc được ghép vào một filter chain; hãy thử video ngắn trước.
- Mỗi lần bấm xuất sẽ trừ một lượt qua RPC. Vì thế chỉ bấm xuất khi đã sẵn sàng. Nếu tác vụ lỗi sau khi trừ lượt, cần bổ sung cơ chế hoàn lượt ở backend trước khi mở công khai.
- QR hiện chỉ là khu vực ủng hộ tự nguyện. Chưa cấu hình SePay, đơn hàng, webhook hoặc tự kích hoạt Premium. Không dùng QR ủng hộ tĩnh để xác nhận gói thuê bao.
- Chưa có chức năng thanh toán Premium tự động. Muốn bán gói 49.000đ cần thêm bảng orders, tạo mã đơn duy nhất, Edge Function nhận webhook SePay, xác minh chữ ký/đối soát số tiền và mã đơn, chống webhook lặp, rồi mới cập nhật `member_plans`.
- Nên chạy trên máy tính Chrome/Edge trước. Không mở file bằng `file://`; dùng hosting HTTPS hoặc server local.
