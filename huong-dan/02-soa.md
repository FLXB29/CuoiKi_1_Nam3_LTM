# 02. Kiến trúc hướng dịch vụ (SOA) trong code

Câu hỏi mục tiêu: **"Em thể hiện SOA như thế nào trong code?"**

## 1. SOA là gì (nói trong 2 câu)

SOA chia hệ thống thành các **dịch vụ**, mỗi dịch vụ lo một việc, có **giao diện công bố rõ ràng** và chỉ được dùng thông qua giao diện đó.
Các dịch vụ **độc lập** với nhau: chạy riêng, có dữ liệu riêng, và chỉ nói chuyện với nhau **qua mạng**.

## 2. Năm bằng chứng trong code

Khi thầy hỏi, hãy mở đúng các file sau và chỉ vào dòng tương ứng.

### Bằng chứng 1: Mỗi dịch vụ là một tiến trình riêng

`scripts/run.mjs` dòng 80:

```js
for (const name of ['auth', 'problem', 'judge', 'room', 'gateway']) start(name, [`${name}/index.mjs`], services);
```

Hàm `start` gọi `spawn` để tạo **năm tiến trình Node.js riêng biệt**, mỗi tiến trình nghe một cổng (8080, 4001, 4002, 4003, 4004).
Trong Docker, mỗi dịch vụ là một container riêng (`docker-compose.yml`, các mục `auth`, `problem`, `room`, `judge`, `gateway`).

Cách chứng minh khi demo: mở Task Manager sẽ thấy nhiều tiến trình `node.exe`; hoặc mở `http://localhost:8080/api/health` để thấy trạng thái từng dịch vụ.

### Bằng chứng 2: Dịch vụ chỉ gọi nhau qua mạng

`services/common/call.mjs` là **cách duy nhất** một dịch vụ gọi dịch vụ khác. Nó dùng `fetch` để gửi yêu cầu HTTP kèm JSON (dòng 17), có giới hạn thời gian chờ (dòng 22) và chuyển lỗi của dịch vụ kia về cho người gọi (dòng 36).

Ba chỗ gọi thật trong dự án:

| Ai gọi ai | Ở đâu | Để làm gì |
|---|---|---|
| Room → Problem | `services/room/routes-rooms.mjs` dòng 29 | kiểm tra đề bài có tồn tại không khi tạo phòng |
| Room → Judge | `services/room/routes-exec.mjs` dòng 20 và 23 | chạy thử, nộp bài |
| Judge → Problem | `services/judge/index.mjs` dòng 86 | lấy bộ test (kể cả test ẩn) để chấm |

Không có dòng `import` nào từ thư mục dịch vụ này sang thư mục dịch vụ khác (trừ thư mục `common` là thư viện dùng chung). Kiểm tra được bằng lệnh: `grep -rn "from '\.\./room\|from '\.\./judge\|from '\.\./problem\|from '\.\./auth" services`.

### Bằng chứng 3: Mỗi dịch vụ có dữ liệu riêng

`services/common/db.mjs` dòng 40 đến 46: hàm `openDb(schema, ddl)` tạo một **schema** riêng cho dịch vụ gọi nó (dòng 44).

| Dịch vụ | Gọi ở đâu | Schema | Bảng |
|---|---|---|---|
| Auth | `services/auth/index.mjs` dòng 12 | `auth` | `users` |
| Room | `services/room/db.mjs` dòng 5 | `room` | `rooms`, `submissions` |
| Problem | `services/problem/db.mjs` dòng 5 | `problem` | `problems`, `tests` |

Điểm tinh tế: bảng `room.rooms` có cột `problem_id` và `owner_id` nhưng **không có khóa ngoại** sang `problem.problems` hay `auth.users`. Room muốn biết đề có tồn tại không thì phải **hỏi Problem qua mạng** (bằng chứng 2), không được đọc thẳng bảng của dịch vụ khác.

Gateway và Judge không có dữ liệu riêng.

### Bằng chứng 4: Có giao diện công bố và một cửa vào duy nhất

`services/gateway/index.mjs` dòng 11 đến 17 là bảng định tuyến:

```js
const ROUTES = [
  { prefix: '/api/auth', target: config.urls.auth, strip: '/api/auth' },
  { prefix: '/api/problems', target: config.urls.problem, strip: '/api' },
  { prefix: '/api/rooms', target: config.urls.room, strip: '/api' },
  { prefix: '/api/ice', target: config.urls.room, strip: '/api' },
  { prefix: '/api/judge', target: config.urls.judge, strip: '/api/judge' },
];
```

Trình duyệt chỉ biết Gateway (mẫu thiết kế "API Gateway"). Gateway không chứa nghiệp vụ, chỉ chuyển tiếp.
Địa chỉ của các dịch vụ không viết cứng trong code mà đọc từ cấu hình (`services/common/config.mjs` dòng 26), nên chuyển một dịch vụ sang máy khác chỉ cần đổi biến môi trường. Đây là tính "liên kết lỏng".

### Bằng chứng 5: Dịch vụ tự trị, không phụ thuộc nhau để xác thực

Auth ký JWT (`services/common/auth.mjs` dòng 10). Các dịch vụ khác **tự kiểm tra chữ ký** bằng khóa chung (`verifyToken`, dòng 20) mà không cần gọi lại Auth. Nếu Auth chết, người đã đăng nhập vẫn dùng được phòng.

Một dịch vụ chết không kéo các dịch vụ khác chết theo: `callService` trả lỗi 503 có thông báo rõ ràng (`call.mjs` dòng 25), và trang chính hiện dịch vụ nào đang sống (hàm `health`, `services/gateway/index.mjs` dòng 27).

## 3. Luồng thể hiện SOA rõ nhất: nộp bài

Một lần bấm "Nộp bài" đi qua **ba dịch vụ**:

```
Trình duyệt ─▶ Gateway ─▶ Room ─▶ Judge ─▶ Problem
                           │        │         └ trả toàn bộ test (kể cả test ẩn)
                           │        └ biên dịch, chạy từng test, trả kết quả
                           └ kiểm tra quyền, lưu kết quả, phát cho cả phòng
```

- Room: `services/room/routes-exec.mjs`, hàm `execute`
- Judge: `services/judge/index.mjs` dòng 81, route `/submit`
- Problem: `services/problem/index.mjs` dòng 87, route `/internal/problems/:id/tests`

Mỗi dịch vụ chỉ làm đúng phần của mình: Room không biết cách chạy code, Judge không biết phòng là gì, Problem không biết ai đang nộp.

## 4. Lời gọi nội bộ được bảo vệ thế nào

Test ẩn không được lộ ra trình duyệt, nên đường dẫn `/internal/...` có ba lớp bảo vệ:

1. Dịch vụ Problem yêu cầu header `X-Internal-Key` đúng (`requireInternal`, `services/common/auth.mjs` dòng 54).
2. Gateway **xóa** header đó khỏi mọi yêu cầu từ bên ngoài (`services/gateway/proxy.mjs` dòng 19).
3. Gateway **chặn** mọi đường dẫn chứa `/internal` (`services/gateway/index.mjs` dòng 51).

## 5. Câu trả lời mẫu (khoảng 40 giây)

> "Dạ, phần máy chủ của em gồm 5 dịch vụ: Gateway, Auth, Room, Problem và Judge. Em thể hiện SOA ở bốn điểm. Thứ nhất, mỗi dịch vụ là một tiến trình riêng, nghe một cổng riêng, em có thể mở file `scripts/run.mjs` để thầy xem. Thứ hai, các dịch vụ chỉ gọi nhau qua HTTP/JSON, tất cả đi qua một hàm `callService`. Thứ ba, mỗi dịch vụ có schema dữ liệu riêng trong PostgreSQL và không đọc bảng của dịch vụ khác. Thứ tư, trình duyệt chỉ đi qua một cửa là Gateway. Ví dụ rõ nhất là khi nộp bài: yêu cầu đi từ Room sang Judge, Judge lại gọi Problem để lấy test ẩn."

## 6. Nếu thầy hỏi về RMI

Nói thật: **dự án không dùng RMI**. RMI là công nghệ của Java để gọi phương thức của đối tượng ở máy khác; dự án viết bằng Node.js và dùng HTTP/JSON.

Điểm giống và khác để bạn trình bày:

| | RMI (Java) | Cách của dự án (HTTP/JSON) |
|---|---|---|
| Ý tưởng | gọi hàm ở máy khác như gọi hàm tại chỗ | gọi hàm ở máy khác bằng một yêu cầu HTTP |
| Phía gọi | *stub* do Java sinh ra | hàm `callService` (`call.mjs`) |
| Phía nhận | *skeleton* + đối tượng từ xa | các route Express (`app.post('/submit', ...)`) |
| Tìm dịch vụ | RMI Registry (cổng 1099) | địa chỉ trong cấu hình (`config.urls`) |
| Đóng gói dữ liệu | tuần tự hóa đối tượng Java | JSON |
| Ràng buộc | hai bên đều phải là Java | ngôn ngữ nào cũng gọi được |

Câu trả lời an toàn: "Dạ em chọn HTTP/JSON vì các dịch vụ không bị buộc vào một ngôn ngữ và trình duyệt cũng gọi được. Về bản chất nó giống RMI ở chỗ cũng là gọi thủ tục từ xa, `callService` đóng vai stub và các route đóng vai skeleton."
