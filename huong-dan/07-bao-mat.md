# 07. Đăng nhập và bảo mật

Câu hỏi mục tiêu: **"Đăng nhập thế nào? JWT là gì? Mật khẩu lưu ra sao? HTTPS ở đâu?"**

## 1. Mật khẩu: bcrypt

Database **không lưu mật khẩu**, chỉ lưu giá trị băm một chiều.

- Đăng ký: `services/auth/index.mjs` dòng 49, `bcrypt.hash(password, 10)`. Số 10 là hệ số chi phí: càng lớn thì băm càng chậm, dò mật khẩu càng tốn công.
- Đăng nhập: `bcrypt.compare(password, hash)` (dòng 78).

Hai chi tiết đáng khoe:

- **Chống dò email** (dòng 29 và 77): email không tồn tại vẫn so sánh với một giá trị băm giả, để thời gian phản hồi giống nhau. Kẻ tấn công không đoán được email nào đã đăng ký.
- **Chống dò mật khẩu** (`services/auth/limiter.mjs` dòng 4): sai 8 lần trong 10 phút thì khóa tạm, trả mã 429. Đã thử: 8 lần đầu trả 401, từ lần thứ 9 trả 429.

## 2. JWT là gì

JWT là một chuỗi gồm 3 phần nối bằng dấu chấm: `phần đầu.nội dung.chữ ký`.

- **Nội dung:** id, tên, vai trò, email của người dùng. Ai cũng đọc được (không mã hóa).
- **Chữ ký:** tính từ hai phần trước và một **khóa bí mật** (`JWT_SECRET`). Không có khóa thì không tạo được chữ ký đúng, nên không sửa được nội dung.

Trong code, `services/common/auth.mjs`:

| Hàm | Dòng | Làm gì |
|---|---|---|
| `signToken` | 10 | tạo JWT, thuật toán HS256, hết hạn sau 7 ngày |
| `verifyToken` | 20 | kiểm tra chữ ký, trả về thông tin người dùng hoặc `null` |
| `requireAuth` | 30 | chặn yêu cầu không có token hợp lệ (trả 401) |
| `requireRole` | 44 | chặn yêu cầu sai vai trò (trả 403) |
| `requireInternal` | 54 | chỉ cho dịch vụ nội bộ gọi |

Trình duyệt giữ JWT trong `localStorage` và gửi kèm mỗi yêu cầu ở header `Authorization: Bearer <token>` (`web/src/api.js` dòng 45).

**Vì sao JWT hợp với SOA:** dịch vụ nào có khóa cũng tự kiểm tra được chữ ký, không cần hỏi lại Auth ở mỗi yêu cầu.

## 3. Phân quyền

| Quy tắc | Ở đâu |
|---|---|
| Chỉ người phỏng vấn tạo được phòng | `services/room/routes-rooms.mjs` dòng 35, `requireRole('interviewer')` |
| Chỉ chủ phòng đổi đề, kết thúc, xóa phòng | `services/room/routes-manage.mjs`, hàm `getOwnRoom` |
| Chỉ thành viên phòng chạy và nộp bài | `services/room/routes-exec.mjs`, `isMember` |
| Chỉ chủ phòng thấy điểm và nhận xét | `services/room/db.mjs` dòng 48, hàm `view` |
| Phòng chỉ có 2 người | `services/room/ws-join.mjs` dòng 14, hàm `claimSeat` |

Hàm `claimSeat` có một chi tiết hay về **tranh chấp đồng thời**: điều kiện `guest_id IS NULL` nằm ngay trong câu `UPDATE` (dòng 17). Nếu hai người vào cùng một lúc, database chỉ cho đúng một người cập nhật thành công.

## 4. Đăng nhập bằng Google

Luồng (file `services/auth/google.mjs` và `web/src/google.js`):

1. Trình duyệt hiện nút Google, người dùng chọn tài khoản.
2. Google trả cho trình duyệt một **ID token** (cũng là JWT, do Google ký).
3. Trình duyệt gửi token đó lên `POST /api/auth/google`.
4. Auth nhờ Google kiểm tra token (hàm `verifyGoogleToken`, dòng 12).
5. Auth kiểm tra trường `aud` có đúng mã ứng dụng của mình không (dòng 25). **Nếu bỏ bước này, token lấy từ một trang web khác cũng đăng nhập được.**
6. Tìm tài khoản theo mã Google, rồi theo email. Chưa có thì hỏi vai trò (`needRole`, dòng 65) rồi tạo mới.
7. Cấp JWT của hệ thống, giống hệt đăng nhập bằng mật khẩu.

Nút Google chỉ hiện khi file `.env` có `GOOGLE_CLIENT_ID`. Hiện tại dòng này đang trống, và chức năng **chưa được thử với tài khoản Google thật**.

## 5. Bảo mật trên đường truyền P2P

WebRTC **bắt buộc mã hóa**, không tắt được:

- **DTLS** bắt tay và tạo khóa (giống TLS nhưng chạy trên UDP).
- **SRTP** mã hóa video và âm thanh bằng khóa đó.
- DataChannel (SCTP) chạy bên trong DTLS.

Điểm nối với HTTPS: dấu vân tay chứng chỉ DTLS của mỗi bên nằm trong SDP. SDP lại đi qua kênh báo hiệu. Vì vậy kênh báo hiệu phải an toàn (HTTPS/WSS) thì kẻ đứng giữa mới không tráo được dấu vân tay để nghe lén kết nối P2P.

## 6. HTTPS

Gateway tự phục vụ HTTPS. Phần này có file hướng dẫn riêng: **`11-https.md`**. Tóm tắt:

| Việc | Ở đâu |
|---|---|
| Mở máy chủ HTTPS bằng module `https` của Node | `services/gateway/secure.mjs` dòng 20 |
| Chuyển hướng HTTP (8080) sang HTTPS (8443) bằng mã 301 | `services/gateway/secure.mjs` dòng 37 |
| Tạo CA riêng và chứng chỉ máy chủ | `services/tls/make-cert.mjs` |
| Chỉ nhận TLS 1.2 trở lên | `services/tls/load.mjs` dòng 23 |
| Header HSTS | `services/gateway/routes.mjs` dòng 51 |
| Kênh báo hiệu dùng `wss://` | `web/src/rtc/signal-socket.js` dòng 24 |

Gateway là nơi **kết thúc TLS**: trình duyệt ↔ Gateway là HTTPS, Gateway ↔ các dịch vụ là HTTP nội bộ.
Ở bản Docker, Caddy đứng trước lo chứng chỉ thật nên Gateway chạy HTTP (`HTTPS_PORT=0`).

## 7. Các biện pháp khác

| Biện pháp | Ở đâu |
|---|---|
| Mã phòng 8 ký tự sinh bằng số ngẫu nhiên an toàn | `services/room/routes-rooms.mjs` dòng 13 |
| So sánh khóa nội bộ với thời gian không đổi | `services/common/auth.mjs` dòng 57, `timingSafeEqual` |
| Mật khẩu TURN dùng tạm, hết hạn sau 6 giờ | `services/room/index.mjs` dòng 34 |
| Chữ người dùng nhập luôn chèn dạng văn bản thuần (chống XSS) | `web/src/dom.js`, hàm `h` |
| Chặn đọc file ngoài thư mục giao diện | `services/gateway/static.mjs`, đoạn kiểm tra `startsWith(DIST)` |
| Lỗi 500 không lộ chi tiết ra ngoài | `services/common/http.mjs`, hàm `errorMessage` |

## 8. Câu trả lời mẫu

**"JWT hoạt động thế nào?"**
> "Dạ, khi đăng nhập đúng, dịch vụ Auth tạo một chuỗi JWT chứa id, tên và vai trò của người dùng, kèm chữ ký tính bằng khóa bí mật. Trình duyệt gửi chuỗi này kèm mỗi yêu cầu. Dịch vụ nào nhận được cũng tự kiểm tra chữ ký bằng khóa chung, nên không phải hỏi lại Auth."

**"Mật khẩu lưu thế nào?"**
> "Dạ em không lưu mật khẩu mà lưu giá trị băm bcrypt. bcrypt tự thêm muối và cố ý chạy chậm nên khó dò bằng vét cạn. Em cũng khóa tạm tài khoản sau 8 lần nhập sai."
