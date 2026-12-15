# 13. Sổ tay mã nguồn cho người A: mạch kết nối

File này đi qua **từng file mã nguồn** thuộc phần của người A. Quên file nào làm gì thì mở đây ra là nhớ lại, không phải đọc lại code.

- **Phần chung:** 7 file cả hai người đều phải đọc trước.
- **Phần của A:** P2P, UDP, báo hiệu, Gateway, HTTPS, soạn code chung.
- Phần của người còn lại (SOA, phòng, chấm bài, RMI, đề bài, đăng nhập) nằm ở `14-so-tay-nguoi-B.md`.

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

## MẠCH KẾT NỐI

Câu chuyện của A, nói trong một hơi:

> Trình duyệt mở WebSocket tới Room qua Gateway (HTTPS/WSS). Hai trình duyệt đổi cho nhau SDP và ICE candidate qua kênh đó. WebRTC thử các cặp địa chỉ trên UDP rồi nối thẳng. Từ đó video đi qua SRTP, còn code đi qua DataChannel dưới dạng bản cập nhật CRDT. Kênh P2P chưa mở thì code tạm đi vòng qua WebSocket.

### A1. Kết nối phía trình duyệt: `web/src/rtc/`

#### `emitter.js` (25 dòng): phát sự kiện

- **Làm gì:** lớp `Emitter` có `on(tên, hàm)` để đăng ký và `emit(tên, dữ liệu)` để gọi mọi hàm đã đăng ký.
- **Phải nhớ:** `SignalSocket`, `Peer`, `RoomLink` đều kế thừa lớp này. Một hàm lắng nghe bị lỗi không làm hỏng các hàm khác (có `try/catch`).

#### `base64.js` (19 dòng): đổi byte sang chữ

- **Làm gì:** `toBase64(bytes)` và `fromBase64(text)`.
- **Phải nhớ:** cần vì JSON chỉ chứa được chữ. Dùng khi gửi dữ liệu nhị phân vòng qua WebSocket và khi gửi bản chụp tài liệu.

#### `signal-socket.js` (77 dòng): WebSocket tới máy chủ, tự nối lại

- **Làm gì:** lớp `SignalSocket` giữ kết nối tới `/ws`.
- **Các phần chính:**
  - `connect()` (dòng 21): trang HTTPS thì dùng `wss://`, HTTP thì `ws://` (dòng 24). Vừa mở là gửi tin `{type:"auth", token, room}` (dòng 31).
  - `onmessage`: nhận `joined` thì đặt `ready = true` và phát `state: true`.
  - `onclose` (dòng 49): mã **4001** = bị tab khác thay thế → phát `replaced`; mã **4003** = bị từ chối → phát `denied`; còn lại là rớt mạng → nối lại.
  - `send(message)` (dòng 67): trả `false` nếu chưa vào phòng.
- **Phải nhớ:** thời gian chờ nối lại tăng dần **1, 2, 4, rồi tối đa 8 giây** (dòng 60).

#### `peer.js` (137 dòng): một kết nối WebRTC

- **Làm gì:** lớp `Peer` bọc một `RTCPeerConnection`.
- **Các phần chính:**
  - `constructor(iceServers, initiator, sendSignal)` (dòng 15): tạo `RTCPeerConnection({ iceServers })` (dòng 28). Nếu là bên khởi tạo thì `addTransceiver('audio')` và `addTransceiver('video')` (dòng 35).
  - `setupChannel()` (dòng 40): `createDataChannel('collab', { negotiated: true, id: 0 })`.
  - `setupEvents()` (dòng 58):
    - `onicecandidate` (dòng 62): có địa chỉ mới thì gửi cho bên kia.
    - `ontrack`: nhận được đường hình/tiếng của bên kia thì phát `stream`.
    - `onconnectionstatechange`: trạng thái `failed` thì bên khởi tạo gọi `restartIce()` (dòng 78), bên kia gửi `{restart: true}`.
    - `onnegotiationneeded` (dòng 84): chỉ bên khởi tạo soạn offer và gửi.
  - `setTracks` / `applyTracks` (dòng 101, 108): dùng `replaceTrack` để đổi nguồn phát.
  - `send(data)` (dòng 122): gửi qua DataChannel, trả `false` nếu kênh chưa mở.
- **Phải nhớ:**
  - `negotiated: true, id: 0`: hai bên **cùng tự tạo** kênh với cùng số hiệu, không ai phải mở trước.
  - Mở sẵn đường audio và video ngay từ đầu, nên bật/tắt camera hay chia sẻ màn hình chỉ là **thay track**, không phải thương lượng lại.
  - Sự kiện phát ra: `channel-open`, `channel-close`, `data`, `stream`, `state`.

#### `peer-signal.js` (55 dòng): xử lý gói báo hiệu nhận được

- **Làm gì:** `handleSignal(peer, data)` (dòng 32) xử lý ba loại gói.
  - `description`: gọi `setRemoteDescription`. Nếu là offer thì gọi `answer()`.
  - `candidate`: thêm vào bằng `addIceCandidate`.
  - `restart`: bên khởi tạo gọi `restartIce()`.
- **`answer(peer)`** (dòng 18): tìm lại hai đường audio, video mà bên mời đã mở, đặt `sendrecv`, gắn track của mình, tạo answer và gửi.
- **Phải nhớ:** candidate đến **trước** bản mô tả thì chưa thêm được, phải xếp vào `waitingCandidates` (dòng 53) và thêm sau.

#### `room-link.js` (123 dòng): ghép WebSocket với P2P

- **Làm gì:** lớp `RoomLink` là thứ duy nhất phần giao diện làm việc cùng. Nó giữ một `SignalSocket` và một `Peer`.
- **Các phần chính:**
  - `onServerMessage(msg)` (dòng 34):
    - `joined`: nếu phòng đã có người thì mình là bên **trả lời** (`startPeer(false)`).
    - `peer-joined`: có người vào sau mình thì mình là bên **khởi tạo** (`startPeer(true)`).
    - `peer-left`: đóng kết nối P2P.
    - `signal`: đưa cho `Peer.handleSignal`.
    - `relay`: dữ liệu người kia gửi vòng qua máy chủ; `b` là nhị phân (base64), `t` là chuỗi.
  - `startPeer(initiator)` (dòng 62): tạo `Peer`, nối các sự kiện.
  - `transport()` (dòng 94): trả `'p2p'`, `'relay'` hoặc `'none'`.
  - `sendPeer(data)` (dòng 102): **ưu tiên DataChannel, không được thì gửi `{type:"relay"}` qua WebSocket**.
  - `sendWs(message)` (dòng 110): gửi thẳng cho máy chủ (dùng cho bản chụp).
- **Phải nhớ:** quy ước "ai có mặt trước thì mời" nằm ở đây. Nhờ nó không bao giờ có hai offer đụng nhau.

### A2. Máy chủ báo hiệu: `services/room/` (phần WebSocket)

#### `live.mjs` (36 dòng): ai đang trực tuyến

- **Làm gì:** `live` (dòng 6) là `Map` từ mã phòng tới `Map(userId → WebSocket)`.
- **Các hàm:** `send(ws, message)`, `broadcast(code, message, exceptUserId)` (dòng 15), `broadcastRoom(type, row)` (gửi cho mỗi người bản phù hợp quyền của họ), `onlineCount(code)`.
- **Phải nhớ:** dữ liệu này chỉ nằm **trong bộ nhớ**, không vào database.

#### `ws-join.mjs` (77 dòng): bước vào phòng

- **Làm gì:** xử lý tin `auth` đầu tiên của một kết nối.
- **Các phần chính:**
  - `deny(ws, message)` (dòng 7): gửi lý do rồi đóng với mã 4003.
  - `claimSeat(row, user)` (dòng 14): chủ phòng và khách cũ được vào luôn; người mới thì chạy `UPDATE ... WHERE guest_id IS NULL`.
  - `joinRoom(ws, msg)` (dòng 30): kiểm tra token → tìm phòng → phòng còn mở → giành chỗ → ngắt tab cũ của cùng tài khoản (mã 4001) → gửi `joined` → báo `peer-joined` cho người kia.
- **Phải nhớ:** điều kiện `guest_id IS NULL` nằm trong chính câu `UPDATE`, nên hai người vào cùng lúc thì database chỉ cho một người thành công.

#### `signaling.mjs` (105 dòng): máy chủ WebSocket

- **Làm gì:** nhận kết nối ở `/ws` và chuyển tiếp tin nhắn.
- **Các phần chính:**
  - `saveSnapshot(code, msg)` (dòng 12): lưu `doc_state`, `final_code`, `language` vào bảng phòng.
  - `handleMessage(ws, msg)` (dòng 24): `signal` và `relay` thì **chuyển nguyên vẹn** cho người còn lại; `snapshot` thì lưu.
  - `leave(ws)` (dòng 38): gỡ khỏi `live`, báo `peer-left`.
  - `onConnection(ws)` (dòng 49): hẹn 8 giây phải có tin `auth` (dòng 55).
  - `startSignaling(server)` (dòng 88): tạo `WebSocketServer` ở `/ws`, mỗi tin tối đa 2 MB; nhịp tim 30 giây (dòng 94).
- **Phải nhớ:** máy chủ **không hiểu** nội dung SDP hay candidate, chỉ đưa thư.

#### `index.mjs` (50 dòng): điểm khởi động của Room

- **Làm gì:** tạo app, khai báo route `/ice`, gắn các nhóm route, mở cổng, khởi động báo hiệu.
- **Route `/ice`** (dòng 30): trả danh sách máy chủ ICE cho trình duyệt. Có hai kiểu TURN:
  1. `TURN_USERNAME` + `TURN_PASSWORD`: mật khẩu cố định của dịch vụ thuê ngoài (đang dùng Open Relay của Metered).
  2. `TURN_SECRET`: mật khẩu tạm 6 giờ, tính bằng HMAC-SHA1 theo cách của coturn.
- **Phải nhớ:** STUN mặc định là `stun:stun.l.google.com:19302`.

### A3. Gateway: `services/gateway/`

#### `index.mjs` (22 dòng): chọn HTTP hay HTTPS

- `config.httpsPort > 0` thì gọi `startSecure(...)`; bằng 0 thì mở máy chủ HTTP thường ở cổng 8080.
- **Phải nhớ:** `HTTPS_PORT=0` dùng khi đã có Caddy lo HTTPS phía trước (Docker) hoặc khi chạy `npm run dev`.

#### `proxy.mjs` (64 dòng): chuyển tiếp HTTP và WebSocket

- **`sendJson`** (dòng 5): trả JSON kèm `cache-control: no-store`.
- **`proxyHttp(req, res, targetUrl, path)`** (dòng 12): chép header, đổi `host`, thêm `x-forwarded-for` và `x-forwarded-proto`, **xóa `x-internal-key`** (dòng 20), mở yêu cầu tới dịch vụ đích, `pipe` hai chiều. Dịch vụ đích không trả lời thì 502.
- **`proxyUpgrade(req, socket, head, targetUrl)`** (dòng 42): `net.connect` tới Room (dòng 45), viết lại nguyên văn dòng yêu cầu và các header, rồi `upstream.pipe(socket)` và `socket.pipe(upstream)` (dòng 55). Một bên đóng thì đóng bên kia.
- **Phải nhớ:** đây là chỗ **lập trình socket TCP thô** của dự án. Gateway không hiểu giao thức WebSocket, chỉ nối hai ống.

#### `secure.mjs` (56 dòng): HTTPS

- **`startSecure(onRequest, onUpgrade)`** (dòng 17):
  - `https.createServer(loadTlsOptions(), onRequest)` (dòng 20) ở cổng 8443.
  - Bỏ qua `tlsClientError` (bắt tay thất bại không làm sập máy chủ).
  - Máy chủ HTTP thứ hai ở cổng 8080 chỉ trả **301** sang `https://...:8443` (dòng 28).
- **`tlsInfo(req)`** (dòng 46): phiên bản TLS, bộ mật mã, thông tin chứng chỉ của chính kết nối đang hỏi.
- **Phải nhớ:** Gateway là nơi **kết thúc TLS**. Sau Gateway là HTTP nội bộ.

#### `static.mjs` (62 dòng): phục vụ giao diện

- **Làm gì:** trả file trong `web/dist`.
- **Phải nhớ:**
  - Chặn đường dẫn kiểu `/../../` bằng kiểm tra `startsWith(DIST)`.
  - Đường dẫn không có đuôi file (ví dụ `/room/ABC`) thì trả `index.html`, để JavaScript tự hiển thị đúng trang.
  - File trong `/assets` có mã băm trong tên nên cho lưu đệm 1 năm; còn lại `no-cache`.

#### `share.mjs` (85 dòng): nút "Tạo link công khai"

- **Làm gì:** Gateway khởi động chương trình `cloudflared` để mở đường hầm ra Internet, đọc địa chỉ `https://….trycloudflare.com` từ nhật ký của nó.
- **Các phần chính:** `start()` (dòng 18), `stop()` (dòng 50), `isLocalRequest(req)` (dòng 56), `handleShare(req, res)` (dòng 72) với GET xem trạng thái, POST bật, DELETE tắt.
- **Phải nhớ:**
  - Chỉ nhận yêu cầu **từ chính máy này**: địa chỉ gửi là loopback, header Host là `localhost`, và không có header của Cloudflare.
  - Chỉ **người phỏng vấn** mới bật, tắt được.

### A4. Chứng chỉ: `services/tls/`

#### `make-cert.mjs` (90 dòng): tạo CA và chứng chỉ máy chủ

- **Làm gì:** lệnh `npm run cert`. Tạo 4 file trong `certs/`.
- **Các phần chính:**
  - `newKeyPair()` (dòng 22): cặp khóa RSA 2048 bit.
  - `makeCert(...)` (dòng 32): gắn tên chủ thể với khóa công khai, ký bằng SHA-256 + RSA.
  - `serverNames()` (dòng 46): `localhost`, `127.0.0.1`, `::1` và các IPv4 mạng nội bộ của máy.
  - Phần cuối: CA đã có thì dùng lại, chưa có thì tạo (tự ký, `cA: true`, hạn 10 năm); chứng chỉ máy chủ luôn tạo mới (hạn 1 năm, `serverAuth`).
- **Phải nhớ:** đổi mạng (IP mới) thì chạy lại `npm run cert` để chứng chỉ có địa chỉ mới.

#### `load.mjs` (39 dòng): đọc khóa và chứng chỉ

- `loadTlsOptions()` (dòng 10): trả `{ key, cert, minVersion: 'TLSv1.2' }`. `cert` là chứng chỉ máy chủ **nối với** chứng chỉ CA (chuỗi chứng chỉ).
- `describeServerCert()` (dòng 28): đọc các trường bằng `crypto.X509Certificate`.

### A5. Soạn code chung: `web/src/collab/` và `web/src/editor/`

#### `collab/collab.js` (118 dòng): tài liệu dùng chung

- **Làm gì:** `createCollab(link, user)` (dòng 26) tạo một `Y.Doc` gồm `code` (văn bản), `meta` (ngôn ngữ), `marks` (đánh dấu), `chat` (tin nhắn), cùng `awareness` (con trỏ).
- **Các phần chính:**
  - `pack(type, payload)` (dòng 18): thêm 1 byte loại tin vào đầu. `0` = cập nhật tài liệu, `1` = cập nhật con trỏ.
  - `doc.on('update')` (dòng 49): thay đổi do mình thì gửi cho người kia và hẹn lưu bản chụp sau **1,5 giây**.
  - `awareness.on('update')` (dòng 57): con trỏ của mình di chuyển thì gửi.
  - `handlePeerData(bytes)`: đọc byte đầu rồi áp dụng.
  - `syncNow()`: gửi toàn bộ trạng thái (khi có người vào hoặc kênh P2P vừa mở).
  - `applyServerState(base64)`: nạp bản chụp máy chủ đang giữ.
  - `peerGone()`, `flushSnapshot()`, `destroy()`.
- **Phải nhớ:** nhãn `REMOTE` đánh dấu thay đổi đến từ người kia để **không gửi ngược lại**. Áp dụng trùng một bản cập nhật không sao.

#### `collab/marks.js` (50 dòng): đánh dấu vùng code

- `addMark(collab, start, end, note)` (dòng 8), `removeMark` (dòng 27), `resolveMark` (dòng 45).
- **Phải nhớ:** vị trí lưu dạng **tương đối** (`createRelativePositionFromTypeIndex`), bám vào ký tự. Gõ thêm phía trên thì vùng đánh dấu tự trôi theo. Đoạn code bị xóa hết thì `resolveMark` trả `null`.

#### `editor/editor.js` (75 dòng): trình soạn code Monaco

- `createEditor(container, collab, language)` (dòng 35): tạo trình soạn thảo, nối với Yjs bằng `MonacoBinding`.
- **Phải nhớ:** ép kiểu xuống dòng về `\n` (dòng 52 đến 57). Windows mặc định `\r\n` là 2 ký tự, nếu để vậy thì vị trí ký tự giữa hai máy lệch nhau.

#### `editor/cursors.js` (48 dòng): con trỏ của người kia

- `watchRemoteCursors(collab)` (dòng 27): mỗi khi `awareness` đổi thì sinh lại CSS tô màu con trỏ và vùng bôi đen kèm nhãn tên.
- **Phải nhớ:** màu chỉ nhận dạng `#rrggbb`, tên bị lọc ký tự đặc biệt, vì chúng được ghép vào chuỗi CSS.

### A6. Khung phía trình duyệt: `web/src/`

| File | Dòng | Làm gì | Phải nhớ |
|---|---|---|---|
| `main.js` | 43 | khai báo các trang, chạy bộ định tuyến | trang phòng được **nạp động** (`import(...)`) vì kéo theo trình soạn code khá nặng |
| `router.js` | 54 | đổi trang không tải lại (`history.pushState`) | chưa đăng nhập thì chuyển về `/login?next=...`; mỗi trang trả về một hàm dọn dẹp |
| `api.js` | 65 | gọi `/api/...`, giữ JWT trong `localStorage` | gắn header `Authorization: Bearer` (dòng 45); nhận 401 thì xóa phiên và về trang đăng nhập |
| `share.js` | 57 | hỏi và điều khiển đường hầm công khai | `roomLink(code)` (dòng 51): đang ở máy chủ thì dùng địa chỉ công khai, chưa bật thì người phỏng vấn tự bật và chờ tối đa 20 giây |
| `google.js` | 53 | tải thư viện Google và vẽ nút đăng nhập | chưa cấu hình `GOOGLE_CLIENT_ID` thì không hiện gì |
| `dom.js` | 50 | hàm `h(tag, attrs, ...children)` tạo phần tử HTML | luôn chèn chữ dạng **văn bản thuần**, không dùng `innerHTML` → chống XSS |
| `ui.js` | 109 | thông báo nổi, hộp thoại, sao chép, định dạng ngày | `copyText` không chép được thì hiện hộp "Sao chép thủ công" |
| `templates.js` | 55 | code khung cho 4 ngôn ngữ | mọi bài đọc từ stdin, in ra stdout |

Hai file giao diện A nên liếc qua vì chúng nối mạch kết nối với màn hình:

- `pages/room/events.js`: nhận `joined` thì nạp bản chụp (dòng 38); có người vào hoặc kênh P2P mở thì `syncNow()`; nhận `peer-data` thì đưa cho `collab`.
- `pages/room/stats-read.js`: `readStats(pc)` đọc `getStats()`, lấy cặp candidate đang được chọn, loại địa chỉ (`host`, `srflx`, `relay`), giao thức, độ trễ, tỉ lệ mất gói.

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

1. Hai bên cùng gửi offer thì sao? Ở file nào có quy ước tránh việc đó?
2. Candidate tới trước bản mô tả thì xử lý thế nào?
3. `sendPeer` chọn đường gửi ra sao?
4. Gateway chuyển tiếp WebSocket bằng những lệnh nào?
5. Vì sao phải ép xuống dòng về `\n` trong trình soạn thảo?
6. Chứng chỉ máy chủ có hiệu lực cho những tên nào? Đổi mạng thì làm gì?
7. Mã đóng 4001 và 4003 khác nhau thế nào, trình duyệt phản ứng ra sao?

Đáp án đều nằm trong các mục phía trên; mở đúng file ra kiểm tra lại sau khi tự trả lời.
