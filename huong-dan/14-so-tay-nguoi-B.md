# 14. Sổ tay mã nguồn cho người B: mạch dịch vụ

File này đi qua **từng file mã nguồn** thuộc phần của người B. Quên file nào làm gì thì mở đây ra là nhớ lại, không phải đọc lại code.

- **Phần chung:** 7 file cả hai người đều phải đọc trước.
- **Phần của B:** SOA, phòng, chấm bài, RMI qua HTTPS, đề bài, đăng nhập.
- Phần của người còn lại (P2P, UDP, báo hiệu, Gateway, HTTPS, soạn code chung) nằm ở `13-so-tay-nguoi-A.md`.

Mỗi file ghi theo cùng một khuôn: **làm gì**, **các phần chính** (tên hàm kèm số dòng), **phải nhớ**.
Số dòng lấy từ bản code ngày 14/12/2026; nếu lệch vài dòng thì tìm theo tên hàm.

---

## PHẦN CHUNG (khoảng 30 phút)

### `services/common/config.mjs` (57 dòng): đọc cấu hình

- **Làm gì:** nạp file `.env` ở gốc dự án rồi gom mọi cấu hình vào một object `config`. Dịch vụ nào cũng `import` file này.
- **Các phần chính:**
  - `ROOT` (dòng 7): đường dẫn gốc dự án.
  - `config` (dòng 15): `jwtSecret`, `internalKey`, `httpsPort` (8443), `ports` (gateway 8080, auth 4001, room 4002, problem 4003, judge 4004), `urls` (địa chỉ để các dịch vụ gọi nhau), `stunUrls`, `turnUrls`, `turnSecret`, `turnUsername`, `turnPassword`, `shareCommand`, `rmiUrl`, `rmiWorkerUrl`, `googleClientId`.
  - `requireSecrets(...)` (dòng 51): thiếu khóa bắt buộc thì in lỗi và thoát.
- **Phải nhớ:**
  - Biến môi trường có sẵn **được ưu tiên hơn** file `.env`. Docker dựa vào điều này.
  - Địa chỉ các dịch vụ **không viết cứng** trong code mà nằm ở `config.urls`. Chuyển một dịch vụ sang máy khác chỉ cần đổi biến môi trường. Đây là "liên kết lỏng" của SOA.

### `services/common/db.mjs` (47 dòng): kết nối PostgreSQL

- **Làm gì:** tạo database nếu chưa có, tạo schema riêng cho dịch vụ gọi nó, chạy câu lệnh tạo bảng.
- **Các phần chính:**
  - `ensureDatabase()` (dòng 20): nối vào database `postgres`, kiểm tra và tạo database `interview_platform`. Thử lại tối đa 20 lần, cách nhau 1,5 giây (chờ PostgreSQL khởi động).
  - `openDb(schema, ddl)` (dòng 40): `CREATE SCHEMA IF NOT EXISTS`, chạy `ddl`, trả về một *pool* (tối đa 5 kết nối).
- **Phải nhớ:** mỗi dịch vụ gọi `openDb` với tên schema của riêng mình (`auth`, `room`, `problem`). Đây là bằng chứng "mỗi dịch vụ một kho dữ liệu".

### `services/common/http.mjs` (51 dòng): khung HTTP dùng chung

- **Làm gì:** tạo ứng dụng Express, có sẵn `/health`, xử lý lỗi thống nhất.
- **Các phần chính:**
  - `HttpError` (dòng 6): lỗi kèm mã HTTP. Ném ở bất kỳ đâu trong một route.
  - `createApp(name)` (dòng 13): tắt header `x-powered-by`, đọc body JSON tối đa 2 MB, thêm route `/health`.
  - `listen(app, name, port)` (dòng 35): gắn xử lý 404 và xử lý lỗi, rồi mở cổng. Trả về máy chủ HTTP (Room cần nó để gắn WebSocket).
- **Phải nhớ:** lỗi 500 không rõ nguồn gốc chỉ trả "Lỗi máy chủ", không lộ chi tiết ra ngoài.

### `services/common/auth.mjs` (62 dòng): JWT và phân quyền

- **Làm gì:** tạo và kiểm tra JWT; các hàm chặn yêu cầu không đủ quyền.
- **Các phần chính:**
  - `signToken(user)` (dòng 10): JWT chứa `name`, `role`, `email`; `subject` là id; thuật toán HS256; hết hạn 7 ngày.
  - `verifyToken(token)` (dòng 20): trả `{ id, name, role, email }` hoặc `null`.
  - `requireAuth` (dòng 30): đọc header `Authorization: Bearer ...`, sai thì 401.
  - `requireRole(role)` (dòng 44): sai vai trò thì 403.
  - `requireInternal` (dòng 54): so header `x-internal-key` với khóa nội bộ bằng `timingSafeEqual`.
- **Phải nhớ:** chỉ Auth **ký** token; mọi dịch vụ đều tự **kiểm tra** bằng khóa chung nên không phải gọi Auth.

### `services/common/call.mjs` (38 dòng): gọi sang dịch vụ khác

- **Làm gì:** hàm `callService(base, path, options)` là **cách duy nhất** một dịch vụ gọi dịch vụ khác.
- **Các phần chính:** dùng `fetch` (dòng 17); `options.token` chuyển tiếp JWT của người dùng; `options.internal` gửi kèm khóa nội bộ; `options.timeoutMs` mặc định 10 giây (dòng 22).
- **Phải nhớ:** không nối được hoặc quá giờ thì ném lỗi 503 (dòng 25). Dịch vụ kia báo lỗi thì chuyển nguyên mã lỗi và thông báo về (dòng 36).

### `scripts/run.mjs` (102 dòng): chạy cả hệ thống trên máy cá nhân

- **Làm gì:** lệnh `npm start`. Khởi động 5 dịch vụ thành **5 tiến trình riêng**.
- **Trình tự:**
  1. Chưa có `.env` thì tạo từ `.env.example`, tự sinh `JWT_SECRET` và `INTERNAL_KEY`.
  2. Thiếu `PGPASSWORD` hoặc chưa cài thư viện thì dừng và báo.
  3. Chế độ `--dev` thì tắt HTTPS (`HTTPS_PORT=0`).
  4. Chưa có chứng chỉ thì chạy `tls/make-cert.mjs`.
  5. Chưa dựng giao diện thì chạy `vite build`.
  6. `start(name, ...)` (dòng 58) gọi `spawn` cho từng dịch vụ, gắn tên màu vào đầu mỗi dòng nhật ký.
- **Phải nhớ:** một dịch vụ chết thì `stop()` (dòng 80) tắt hết. Trên Windows dùng `taskkill /T` để dừng cả tiến trình con cháu (ví dụ `cloudflared`).

### `services/gateway/routes.mjs` (77 dòng): bảng định tuyến

- **Làm gì:** xử lý từng yêu cầu tới Gateway, không quan tâm đó là HTTP hay HTTPS.
- **Các phần chính:**
  - `ROUTES` (dòng 11): tiền tố đường dẫn → dịch vụ đích. `/api/auth` → Auth, `/api/problems` → Problem, `/api/rooms` và `/api/ice` → Room, `/api/judge` → Judge, `/api/rmi` → máy chấm con Java.
  - `health(res)` (dòng 29): hỏi `/health` của từng dịch vụ, gộp kết quả.
  - `handleRequest` (dòng 43): thêm header HSTS nếu là HTTPS; xử lý riêng `/api/health`, `/api/tls-info`, `/api/share`; **chặn mọi đường dẫn có `/internal`**; còn lại thì `proxyHttp`; không phải `/api/` thì phục vụ file giao diện.
  - `handleUpgrade` (dòng 73): chỉ nhận nâng cấp WebSocket ở `/ws`, chuyển cho Room.
- **Phải nhớ:** Gateway không chứa nghiệp vụ. Nó là mẫu "API Gateway": một cửa vào duy nhất.

---

## MẠCH DỊCH VỤ

Câu chuyện của B, nói trong một hơi:

> Người dùng đăng nhập ở Auth và nhận JWT. Người phỏng vấn tạo phòng ở Room; Room hỏi Problem xem đề có tồn tại không. Khi nộp bài, Room kiểm tra quyền rồi gọi Judge; Judge dùng khóa nội bộ lấy test ẩn từ Problem, rồi tự chấm hoặc giao cho máy chấm con Java qua RMI trong đường hầm HTTPS. Kết quả về Room, được lưu và phát cho cả phòng.

### B1. Phòng phỏng vấn: `services/room/` (phần REST)

#### `db.mjs` (80 dòng): bảng và hàm đọc phòng

- **Bảng `room.rooms`** (dòng 5): `code`, `title`, `owner_id`, `owner_name`, `guest_id`, `guest_name`, `problem_id`, `language`, `status` (`open`/`ended`), `doc_state` (BYTEA), `final_code`, `rating`, `feedback`, `created_at`, `ended_at`.
- **Bảng `room.submissions`**: `room_id` (khóa ngoại, `ON DELETE CASCADE`), người nộp, ngôn ngữ, `passed`, `total`.
- **Các hàm:**
  - `COLS` (dòng 37): danh sách cột thường dùng, **không** gồm `doc_state` vì nặng.
  - `isMember(row, userId)` (dòng 42).
  - `view(row, userId)` (dòng 48): đổi một dòng thành object gửi cho trình duyệt.
  - `getRoom(code)` (dòng 75): không có thì 404.
- **Phải nhớ:** `view` cho mỗi người một bản khác nhau. `finalCode` chỉ có khi phòng đã kết thúc và người xem là thành viên; `rating`, `feedback` **chỉ chủ phòng** thấy.

#### `routes-rooms.mjs` (95 dòng): tạo và xem phòng

- `newCode()` (dòng 13): 8 ký tự từ bảng 32 ký tự (bỏ I, O, 0, 1), dùng `crypto.randomInt`.
- `readProblemId(req)` (dòng 24): có chọn đề thì **gọi sang Problem** để kiểm tra tồn tại.
- `POST /rooms` (dòng 35): chỉ người phỏng vấn; tên 3 đến 100 ký tự; trùng mã thì sinh lại, tối đa 5 lần.
- `GET /rooms` (dòng 60): phòng tôi tạo hoặc tham gia, kèm kết quả nộp gần nhất và số người đang trực tuyến; tối đa 100.
- `GET /rooms/:code` (dòng 82): phòng đã kết thúc thì kèm lịch sử nộp bài (chỉ cho thành viên).
- **Phải nhớ:** `23505` là mã lỗi PostgreSQL khi trùng giá trị UNIQUE.

#### `routes-manage.mjs` (75 dòng): việc chỉ chủ phòng làm được

- `getOwnRoom` (dòng 9): không phải chủ phòng thì 403. `requireOpen` (dòng 15): phòng đã kết thúc thì 409.
- `PATCH /rooms/:code` (dòng 21): đổi đề, phát `room-updated`.
- `POST /rooms/:code/end` (dòng 34): điểm 1 đến 5, nhận xét tối đa 5.000 ký tự, code cuối tối đa 200.000 ký tự; phát `room-ended`.
- `DELETE /rooms/:code` (dòng 62): xóa phòng, ngắt người đang ở trong (mã 4003).

#### `routes-exec.mjs` (68 dòng): chạy thử và nộp bài

- **Đây là file thể hiện SOA rõ nhất.**
- `busy` (dòng 13): tập các phòng đang có lượt chạy. Mỗi phòng chỉ một lượt một lúc.
- `callJudge(kind, req, row)` (dòng 16): gọi Judge `/run` (chờ tối đa 45 giây) hoặc `/submit` (90 giây).
- `execute(req, res, kind)` (dòng 26), theo thứ tự:
  1. Người gọi phải là thành viên (403), phòng phải mở (409), nộp bài thì phòng phải có đề (400), phòng không được đang bận (409).
  2. Phát `exec-start` cho cả phòng.
  3. Gọi Judge.
  4. Nếu là nộp bài: `INSERT room.submissions`.
  5. Phát `exec-result` cho cả phòng **và** trả về qua HTTP.
  6. Lỗi thì báo cho người còn lại qua WebSocket; người bấm nhận lỗi qua HTTP.
- **Phải nhớ:** mỗi lượt chạy có một `id` ngẫu nhiên. Người bấm nhận kết quả qua cả hai đường, trình duyệt dựa vào `id` để không hiện hai lần.

### B2. Máy chấm: `services/judge/`

#### `index.mjs` (106 dòng): điểm khởi động và ba route

- `readCode(body)` (dòng 24): ngôn ngữ phải nằm trong danh sách và máy đã cài; code không rỗng và tối đa **64 KB** (413 nếu quá).
- `withProgram(language, code, work)` (dòng 35): tạo thư mục tạm → chuẩn bị → chạy `work` → **luôn** xóa thư mục.
- `GET /languages` (dòng 45): ngôn ngữ nào dùng được.
- `POST /run` (dòng 54): chạy với dữ liệu vào tự nhập.
- `POST /submit` (dòng 82): lấy test qua `/internal/problems/:id/tests` bằng khóa nội bộ. Có `RMI_URL` thì `gradeRemote`, không thì `gradeAll`.

#### `exec.mjs` (131 dòng): chạy một lệnh có giới hạn

- `MAX_OUTPUT` (dòng 6): 100 KB.
- `RUNNER` (dòng 9): uid quyền thấp, chỉ có trong Docker.
- `childEnv(dir)` (dòng 16): môi trường tối thiểu cho tiến trình con. **Không** có `JWT_SECRET`, mật khẩu database. Giới hạn bộ nhớ Node 256 MB.
- `killTree(child)` (dòng 38): Windows dùng `taskkill /T /F`; Linux gửi `SIGKILL` cho cả nhóm tiến trình.
- `execLimited(cmd, args, options)` (dòng 57): `spawn`, hẹn giờ (dòng 94), gom đầu ra có giới hạn, ghi stdin rồi đóng.
- **Phải nhớ:**
  - Hàm này **không bao giờ ném lỗi**, luôn trả `{ stdout, stderr, code, timedOut, truncated, timeMs, spawnError }`.
  - Lỗi đã sửa: vượt giới hạn in ra thì chỉ gọi dừng **một lần** rồi đóng ống đọc. Trước đó mỗi khúc dữ liệu lại sinh một lệnh `taskkill`, làm treo máy.

#### `languages.mjs` (87 dòng): lệnh của từng ngôn ngữ

- `LANGS` (dòng 7): tên file, thời gian tối đa (5 giây; Java 8 giây), lệnh dò tìm.
- `detectLanguages()` (dòng 40): lúc khởi động thử từng lệnh với `--version`.
- `compileCommand` (dòng 65): C++ `g++ -O2 -std=c++17` (Windows thêm `-static`); Java `javac`.
- `runCommand` (dòng 78): Java chạy với `-Xmx256m`.
- **Phải nhớ:** thiếu công cụ nào thì ngôn ngữ đó bị tắt, dịch vụ vẫn chạy.

#### `program.mjs` (67 dòng): chuẩn bị chương trình

- `makeWorkDir()` (dòng 12): thư mục tạm tên ngẫu nhiên; trong Docker thì giao cho tài khoản quyền thấp, quyền 700.
- `prepare(language, code, dir)` (dòng 34): ghi file nguồn, biên dịch (tối đa 20 giây). Trả `{ compileError }` hoặc `{ run }`.
- **Phải nhớ:** thông báo lỗi biên dịch được bỏ đường dẫn thư mục tạm, để không lộ cấu trúc máy chủ.

#### `grade.mjs` (60 dòng): chấm theo bộ test

- `normalize(text)` (dòng 6): bỏ `\r`, khoảng trắng cuối dòng, dòng trống cuối.
- `statusOf` (dòng 14): `RE`, `TLE`, `OLE`, `AC`, `WA`.
- `gradeAll(program, tests)` (dòng 24): chạy lần lượt; tổng thời gian quá **30 giây** thì các test còn lại là `SKIP`.
- **Phải nhớ:** test ví dụ trả đủ dữ liệu vào, mong đợi, thực tế; **test ẩn chỉ trả trạng thái và thời gian**.

#### `queue.mjs` (34 dòng): hàng đợi

- `withSlot(job)` (dòng 12): tối đa **2** lượt chạy cùng lúc, **20** lượt chờ; đầy thì 503.
- **Phải nhớ:** lượt chờ được cất dưới dạng hàm `resolve` của một Promise; lượt xong thì gọi hàm đó để nhường chỗ.

#### `windows-retry.mjs` (28 dòng)

- Smart App Control của Windows có thể chặn file `.exe` vừa biên dịch. Thử lại mỗi 0,8 giây, tối đa 12 giây. Trên Linux không dùng tới.

#### `remote.mjs` (74 dòng): cầu nối sang RMI

- `runJava(args)` (dòng 20): khởi động `java -cp rmi/out ...`, chờ tối đa 100 giây.
- `gradeRemote(language, code, tests)` (dòng 38): ghi bài ra thư mục tạm (`code`, `1.in`, `1.out`, ..., `samples`) → chạy `GradeClient` → đọc JSON nó in ra → gắn `via: 'rmi-https'` → xóa thư mục.
- **Phải nhớ:** Node không nói được RMI. `GradeClient` (Java) mới là **bên gọi hàm từ xa**.

### B3. RMI qua HTTPS: `rmi/src/codemeet/rmi/` (16 file Java)

Chia thành bốn nhóm để dễ nhớ.

**Nhóm 1: hợp đồng và dữ liệu (hai bên đều có)**

| File | Dòng | Làm gì | Phải nhớ |
|---|---|---|---|
| `Grader.java` | 20 | **giao diện từ xa**: `grade(GradeJob)` và `ping()` | kế thừa `java.rmi.Remote`; mọi phương thức `throws RemoteException` |
| `GradeJob.java` | 35 | tham số: `language`, `code`, danh sách `Test` | `implements Serializable` |
| `GradeResult.java` | 31 | kết quả: `passed`, `total`, `compileError`, `worker`, danh sách `Item` | test ẩn để trống `input`, `expected`, `actual` |
| `Invocation.java` | 23 | **gói lời gọi**: `objectName`, `method`, `args` | đây là thứ thật sự đi qua mạng |
| `Reply.java` | 26 | **gói trả lời**: `value` hoặc `error` | lỗi cũng được gửi về để ném lại ở bên gọi |
| `Wire.java` | 40 | tuần tự hóa: `toBytes` (dòng 25), `fromBytes` (dòng 34) | có **danh sách trắng** các lớp được phép dựng lại (`ObjectInputFilter`) |
| `Env.java` | 34 | đọc biến môi trường, rồi tới file `.env` | |

**Nhóm 2: phía gọi**

| File | Dòng | Làm gì | Phải nhớ |
|---|---|---|---|
| `HttpsStub.java` | 80 | **STUB**. `lookup(...)` (dòng 37) tạo stub bằng `Proxy.newProxyInstance`; `invoke(...)` (dòng 47) đóng gói `Invocation`, gửi HTTPS POST, mở `Reply` | lời gọi là **đồng bộ** (chờ phản hồi, tối đa 90 giây); rớt mạng thì ném `RemoteException` |
| `TrustCa.java` | 40 | cho Java tin CA của dự án (`certs/ca.crt`) | **không tắt** kiểm tra chứng chỉ, chỉ thay danh sách CA tin cậy |
| `GradeClient.java` | 77 | chương trình bên gọi: đọc bài từ thư mục → `HttpsStub.lookup` (dòng 34) → `grader.grade(job)` → in JSON | địa chỉ lấy từ `RMI_URL`, khóa từ `INTERNAL_KEY` |

**Nhóm 3: phía nhận**

| File | Dòng | Làm gì | Phải nhớ |
|---|---|---|---|
| `TunnelServer.java` | 97 | **SKELETON + REGISTRY**. `bind(name, object)` (dòng 31); `handle` (dòng 42) kiểm tra khóa, đọc thân; `dispatch` (dòng 71) tìm đối tượng, tìm phương thức, gọi bằng reflection | kiểm tra khóa **trước** khi đọc dữ liệu; chỉ cho gọi phương thức của giao diện `Remote`; tối đa 2 lời gọi cùng lúc; thân tối đa 2 MB |
| `WorkerMain.java` | 25 | điểm khởi động: `bind("grader", new GraderImpl())`, nghe ở `127.0.0.1:4005` | thiếu `INTERNAL_KEY` thì không chạy |

**Nhóm 4: việc chấm bài thật (phía nhận)**

| File | Dòng | Làm gì | Phải nhớ |
|---|---|---|---|
| `GraderImpl.java` | 106 | **đối tượng thật**. `grade` (dòng 22): thư mục tạm → ghi file → biên dịch → chạy từng test → xóa thư mục | tổng thời gian 30 giây; không khởi động được chương trình thì bỏ qua các test còn lại |
| `Runner.java` | 98 | chạy tiến trình con: hai luồng đọc stdout, stderr; giới hạn 100 KB; hết giờ thì dừng cả con cháu | bỏ các biến môi trường có chữ SECRET, KEY, PASSWORD, TOKEN |
| `Languages.java` | 49 | tên file, lệnh biên dịch, lệnh chạy, thời gian tối đa | giống `languages.mjs` bên Node |
| `Verdict.java` | 49 | `runTest` (thử lại trên Windows), `statusOf`, `explainStartError` | báo rõ khi Smart App Control chặn file `.exe` |

**Đường đi của một lời gọi, phải thuộc:**

```
GradeClient: grader.grade(job)
  → HttpsStub.invoke: new Invocation("grader", "grade", [job]) → Wire.toBytes
  → HTTPS POST https://localhost:8443/api/rmi/grader   (header X-Rmi-Key)
  → Gateway (kết thúc TLS, routes.mjs: /api/rmi) → HTTP nội bộ → 127.0.0.1:4005
  → TunnelServer.handle: kiểm tra khóa → Wire.fromBytes → dispatch
  → GraderImpl.grade(job)  → GradeResult
  → Reply.ok(result) → Wire.toBytes → phản hồi HTTP
  → HttpsStub: Wire.fromBytes → trả GradeResult cho GradeClient
```

#### `scripts/rmi.mjs` (34 dòng)

- Lệnh `npm run rmi`: biên dịch mọi file `.java` vào `rmi/out` bằng `javac`, rồi chạy `WorkerMain`. Thêm `--build-only` thì chỉ biên dịch.

### B4. Ngân hàng đề: `services/problem/`

#### `db.mjs` (77 dòng)

- **Bảng `problem.problems`**: `title`, `difficulty` (`easy`/`medium`/`hard`), `description`, `created_by` (trống = đề mẫu), `author_name`.
- **Bảng `problem.tests`**: `problem_id` (khóa ngoại, `ON DELETE CASCADE`), `ord`, `input`, `expected`, `is_sample`.
- `inTransaction(work)` (dòng 27): `BEGIN` → làm việc → `COMMIT`, lỗi thì `ROLLBACK`.
- `insertProblem(client, problem)` (dòng 43): thêm đề rồi thêm từng test.
- `seedIfEmpty()` (dòng 62): lần đầu nạp 7 đề mẫu; hai test đầu của mỗi đề là test ví dụ.
- **Phải nhớ:** đề và test được thêm trong **một giao dịch**, nên không bao giờ có đề thiếu test.

#### `index.mjs` (96 dòng)

- `GET /problems` (dòng 22): đề mẫu và đề của chính người gọi, kèm số test.
- `GET /problems/:id` (dòng 45): chi tiết, **chỉ kèm test ví dụ**.
- `POST /problems` (dòng 68): chỉ người phỏng vấn.
- `DELETE /problems/:id` (dòng 77): chỉ xóa được đề của mình.
- `GET /internal/problems/:id/tests` (dòng 87): **toàn bộ test**, cần khóa nội bộ (`requireInternal`).
- **Phải nhớ:** test ẩn chỉ ra khỏi dịch vụ này qua đúng một đường là route nội bộ ở dòng 87.

#### `validate.mjs` (49 dòng)

- `readProblemInput(body)` (dòng 36): tên 3 đến 120 ký tự, mô tả 10 đến 10.000 ký tự, độ khó hợp lệ.
- `readTests` (dòng 12): 1 đến 20 test, mỗi test tối đa 10.000 ký tự, phải có kết quả mong đợi.
- **Phải nhớ:** không test nào được đánh dấu ví dụ thì test đầu tiên tự thành test ví dụ. Xuống dòng `\r\n` được đổi về `\n`.

#### `seed.mjs`

- Mảng `SEED` gồm 7 đề: Tổng hai số, Đảo ngược chuỗi, FizzBuzz, Số nguyên tố, Dãy ngoặc hợp lệ, Hai số có tổng bằng K, Đoạn con có tổng lớn nhất.

### B5. Đăng nhập: `services/auth/`

#### `index.mjs` (96 dòng)

- **Bảng `auth.users`** (dòng 12): `email` (duy nhất), `name`, `role`, `password_hash` (có thể trống), `google_sub` (duy nhất).
- `publicUser(row)` (dòng 32): chỉ trả `id`, `email`, `name`, `role`. Không bao giờ trả giá trị băm.
- `POST /register` (dòng 36): email hợp lệ, tên 2 đến 50 ký tự, mật khẩu **8 đến 72** ký tự, vai trò hợp lệ; `bcrypt.hash(password, 10)`; trùng email thì 409.
- `POST /login` (dòng 65): bị khóa thì 429; so mật khẩu bằng `bcrypt.compare`; sai thì ghi nhận và trả 401.
- `GET /me` (dòng 88).
- **Phải nhớ:**
  - `DUMMY_HASH` (dòng 29): email không tồn tại vẫn so với một giá trị băm giả, để **thời gian phản hồi giống nhau** và không lộ email nào đã đăng ký.
  - Tài khoản Google không có mật khẩu: đăng nhập bằng mật khẩu luôn sai.

#### `limiter.mjs` (39 dòng): chống dò mật khẩu

- `isLocked`, `noteFailure`, `clearFailures`. Sai **8 lần trong 10 phút** thì khóa.
- **Phải nhớ:** đếm trong bộ nhớ (`Map`), khởi động lại dịch vụ thì đếm lại từ đầu.

#### `google.mjs` (78 dòng): đăng nhập Google

- `verifyGoogleToken(credential)` (dòng 12): gửi token cho Google kiểm tra; `aud` phải đúng mã ứng dụng của mình; email phải đã xác minh.
- `findUser(db, google)` (dòng 34): tìm theo `google_sub`, rồi gắn vào tài khoản có cùng email.
- `GET /config` (dòng 50): trả mã ứng dụng Google cho trình duyệt.
- `POST /google` (dòng 55): chưa có tài khoản và chưa chọn vai trò thì trả `{ needRole: true }`.
- **Phải nhớ:** bỏ bước kiểm tra `aud` thì token cấp cho một trang web khác cũng đăng nhập được vào đây. Chức năng này **chưa thử với tài khoản Google thật**.

---

## BẢNG CON SỐ CẦN NHỚ

| Con số | Ở đâu | Ý nghĩa |
|---|---|---|
| 8443 / 8080 | Gateway | HTTPS / HTTP chỉ để chuyển hướng |
| 4001, 4002, 4003, 4004, 4005 | Auth, Room, Problem, Judge, máy chấm con Java | cổng nội bộ |
| 7 ngày | `common/auth.mjs` | hạn của JWT |
| 8 lần / 10 phút | `auth/limiter.mjs` | khóa đăng nhập |
| 8 đến 72 ký tự | `auth/index.mjs` | độ dài mật khẩu |
| 8 ký tự, bảng 32 chữ | `room/routes-rooms.mjs` | mã phòng |
| 8 giây | `room/signaling.mjs` | hạn gửi tin `auth` |
| 30 giây | `room/signaling.mjs` | nhịp ping/pong |
| 2 MB | `room/signaling.mjs`, `common/http.mjs` | cỡ tối đa một tin WebSocket, một body JSON |
| 4001 / 4003 | mã đóng WebSocket | bị thay thế / bị từ chối |
| 1, 2, 4, 8 giây | `rtc/signal-socket.js` | chờ nối lại |
| 1,5 giây | `collab/collab.js` | ngừng gõ bao lâu thì lưu bản chụp |
| 6 giờ | `room/index.mjs` | hạn mật khẩu TURN kiểu coturn |
| 64 KB | `judge/index.mjs` | cỡ tối đa của code và dữ liệu vào |
| 100 KB | `judge/exec.mjs`, `Runner.java` | lượng chữ in ra tối đa |
| 5 giây (Java 8 giây) | `judge/languages.mjs` | thời gian mỗi test |
| 30 giây | `judge/grade.mjs`, `GraderImpl.java` | tổng thời gian một lần nộp |
| 20 giây | `judge/program.mjs` | thời gian biên dịch |
| 2 chạy, 20 chờ | `judge/queue.mjs` | hàng đợi máy chấm |
| 45 / 90 giây | `room/routes-exec.mjs` | Room chờ Judge khi chạy thử / nộp bài |
| 256 MB | `judge/exec.mjs`, `languages.mjs` | bộ nhớ cho JavaScript và Java |

## TỰ KIỂM TRA

Tự trả lời, không nhìn code:

1. Kể tên ba chỗ một dịch vụ gọi dịch vụ khác, kèm file.
2. Test ẩn ra khỏi dịch vụ Problem qua đường nào? Ba lớp bảo vệ là gì?
3. Một lần nộp bài, Room kiểm tra những điều kiện gì trước khi gọi Judge?
4. Stub và skeleton là file nào? Thứ gì thật sự đi qua mạng?
5. Vì sao đăng nhập với email không tồn tại vẫn phải so mật khẩu?
6. Chương trình in ra vô hạn thì bị dừng ở đâu? Lỗi cũ là gì?
7. Hàng đợi máy chấm cất lượt chờ dưới dạng gì?

Đáp án đều nằm trong các mục phía trên; mở đúng file ra kiểm tra lại sau khi tự trả lời.
