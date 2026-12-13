# 08. Cơ sở dữ liệu

Câu hỏi mục tiêu: **"Có những bảng nào? Vì sao chia schema? Dữ liệu nào không nằm trong database?"**

## 1. Một máy chủ PostgreSQL, ba schema

Schema trong PostgreSQL giống một "ngăn" chứa bảng. Mỗi dịch vụ có một ngăn riêng và chỉ đụng vào ngăn của mình.

| Schema | Của dịch vụ | Bảng | Khai báo ở |
|---|---|---|---|
| `auth` | Auth | `users` | `services/auth/index.mjs` dòng 12 |
| `room` | Room | `rooms`, `submissions` | `services/room/db.mjs` dòng 5 |
| `problem` | Problem | `problems`, `tests` | `services/problem/db.mjs` dòng 5 |

Bảng được tạo tự động lúc dịch vụ khởi động bằng `CREATE TABLE IF NOT EXISTS`. Database cũng tự được tạo nếu chưa có (`services/common/db.mjs`, hàm `ensureDatabase`).

## 2. Các bảng

### `auth.users`

| Cột | Ý nghĩa |
|---|---|
| `id` | khóa chính |
| `email` | duy nhất |
| `name` | họ tên |
| `role` | `interviewer` hoặc `candidate` |
| `password_hash` | giá trị băm bcrypt; để trống với tài khoản tạo qua Google |
| `google_sub` | mã định danh cố định của tài khoản Google |
| `created_at` | thời điểm tạo |

### `room.rooms`

| Cột | Ý nghĩa |
|---|---|
| `id`, `code` | khóa chính; mã phòng 8 ký tự (duy nhất) |
| `title` | tên buổi phỏng vấn |
| `owner_id`, `owner_name` | người phỏng vấn |
| `guest_id`, `guest_name` | ứng viên (trống cho tới khi có người vào) |
| `problem_id` | đề bài của phòng (có thể trống) |
| `language` | ngôn ngữ đang chọn |
| `status` | `open` hoặc `ended` |
| `doc_state` | bản chụp nhị phân của tài liệu Yjs |
| `final_code` | code dạng chữ, để xem lại |
| `rating`, `feedback` | điểm 1 đến 5 và nhận xét |
| `created_at`, `ended_at` | thời điểm |

### `room.submissions`

Lịch sử nộp bài: `room_id` (khóa ngoại tới `room.rooms`), người nộp, ngôn ngữ, `passed`, `total`, thời điểm.

### `problem.problems` và `problem.tests`

- `problems`: tên, độ khó (`easy`, `medium`, `hard`), mô tả, `created_by` (trống với đề mẫu của hệ thống).
- `tests`: `problem_id` (khóa ngoại), thứ tự, dữ liệu vào, kết quả mong đợi, `is_sample` (có hiện làm ví dụ không).

Lần chạy đầu, Problem tự nạp 7 đề mẫu (`services/problem/db.mjs`, hàm `seedIfEmpty`).

## 3. Quan hệ giữa các bảng

```
auth.users ◀┄┄┄ room.rooms (owner_id, guest_id)        ┄┄ = chỉ lưu mã, KHÔNG có khóa ngoại
                    ▲
                    │ khóa ngoại, xóa phòng thì xóa luôn lịch sử
              room.submissions

problem.problems ◀┄┄┄ room.rooms (problem_id)
        ▲
        │ khóa ngoại, xóa đề thì xóa luôn test
  problem.tests
```

- **Trong cùng một schema:** có khóa ngoại thật (`REFERENCES ... ON DELETE CASCADE`).
- **Giữa hai schema:** chỉ lưu số định danh, không có khóa ngoại. Đây là chủ ý của SOA: dịch vụ này không phụ thuộc bảng của dịch vụ kia.

Hệ quả cần biết: bảng `rooms` lưu luôn **tên** người tham gia (`owner_name`, `guest_name`) tại thời điểm tạo, để không phải gọi sang Auth mỗi lần hiển thị danh sách phòng.

## 4. Hai kỹ thuật đáng nêu

**Giao dịch (transaction)**, `services/problem/db.mjs` dòng 27, hàm `inTransaction`: thêm một đề cùng các test của nó trong một giao dịch. Hoặc tất cả cùng thành công, hoặc không gì được ghi. Không bao giờ có đề thiếu test.

**Cập nhật có điều kiện để tránh tranh chấp**, `services/room/ws-join.mjs` dòng 17:

```sql
UPDATE room.rooms SET guest_id = $1, guest_name = $2
 WHERE id = $3 AND guest_id IS NULL
```

Hai người cùng xin vào một phòng cùng lúc thì database chỉ cho một người thành công. Không cần khóa ở tầng ứng dụng.

## 5. Chống SQL injection

Mọi câu truy vấn dùng tham số `$1, $2, ...` thay vì ghép chuỗi. Ví dụ `services/auth/index.mjs`, route `/login`:

```js
db.query('SELECT * FROM auth.users WHERE email = $1', [email]);
```

Giá trị người dùng nhập được gửi riêng, không bao giờ trở thành một phần của câu lệnh SQL.

## 6. Dữ liệu nào KHÔNG nằm trong database

| Dữ liệu | Nằm ở đâu | Vì sao |
|---|---|---|
| Ai đang trực tuyến trong phòng nào | bộ nhớ của Room (`services/room/live.mjs` dòng 6) | kết nối mạng không lưu vào database được |
| Số lần nhập sai mật khẩu | bộ nhớ của Auth (`services/auth/limiter.mjs`) | tạm thời, khởi động lại thì đếm lại |
| Hàng đợi chấm bài | bộ nhớ của Judge (`services/judge/queue.mjs`) | tạm thời |
| Video, âm thanh | không lưu ở đâu cả | đi thẳng giữa hai máy |
| Phiên đăng nhập | `localStorage` của trình duyệt (JWT) | máy chủ không cần nhớ phiên |

Hệ quả (cũng là một hạn chế nên biết): vì trạng thái trực tuyến nằm trong bộ nhớ của **một** tiến trình Room, hiện chưa chạy được nhiều bản Room song song.

## 7. Câu trả lời mẫu

> "Dạ, em dùng một máy chủ PostgreSQL nhưng chia thành ba schema cho ba dịch vụ: auth, room và problem. Trong cùng một schema em dùng khóa ngoại bình thường. Giữa hai schema em chỉ lưu mã định danh chứ không đặt khóa ngoại, vì theo SOA một dịch vụ không được phụ thuộc trực tiếp vào bảng của dịch vụ khác; cần thông tin thì gọi qua mạng."
