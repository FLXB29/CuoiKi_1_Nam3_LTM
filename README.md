# CodeMeet

Nền tảng phỏng vấn lập trình trực tuyến: gọi video, cùng soạn code theo thời gian thực, đánh dấu đoạn code để hỏi, chạy và chấm bài ngay trong phòng. Đồ án môn Lập trình mạng.

## Chạy trên máy cá nhân

Cần Node.js 22 trở lên và PostgreSQL.

```powershell
npm run setup     # cài thư viện (chỉ lần đầu)
npm start         # lần đầu sẽ tạo file .env rồi dừng lại
```

Mở file `.env`, điền mật khẩu PostgreSQL vào dòng `PGPASSWORD=`, rồi chạy lại `npm start` và mở https://localhost:8443.

Gateway chạy HTTPS bằng chứng chỉ tự tạo (lần đầu `npm start` tự tạo trong thư mục `certs/`). Trình duyệt sẽ cảnh báo vì chưa tin CA của dự án: bấm "Nâng cao" rồi "Tiếp tục truy cập", hoặc cài file `certs\ca.crt` vào kho **Trusted Root Certification Authorities** của Windows để hết cảnh báo. Địa chỉ cũ http://localhost:8080 tự chuyển hướng sang HTTPS. Muốn tắt HTTPS, thêm `HTTPS_PORT=0` vào `.env`. Giải thích chi tiết: `huong-dan/11-https.md`.

Database `interview_platform`, các bảng và 7 đề mẫu được tạo tự động.

Để thử một mình với hai vai, mở hai địa chỉ khác nhau: `https://localhost:8443` (đăng ký làm người phỏng vấn) và `https://127.0.0.1:8443` (đăng ký làm ứng viên). Hai địa chỉ này là hai phiên đăng nhập riêng.

Khi sửa giao diện, dùng `npm run dev` và mở http://localhost:5173. Sau khi sửa xong, chạy `npm run build` để `npm start` dùng bản mới.

Máy chấm cần có sẵn `python`, `g++`, `javac` trong PATH cho từng ngôn ngữ tương ứng; thiếu cái nào thì ngôn ngữ đó bị tắt. Trên Windows có bật Smart App Control, file C++ vừa biên dịch có thể bị chặn chạy; bản Docker không gặp chuyện này.

Đưa lên máy chủ để demo qua Internet: xem [DEPLOY.md](DEPLOY.md).

## Chấm bài qua RMI trong đường hầm HTTPS (không bắt buộc)

Mặc định Judge tự chấm bài. Có thể giao việc chấm cho một **máy chấm con viết bằng Java**: Judge gọi hàm từ xa `grader.grade(job)`, lời gọi được đóng gói trong một yêu cầu HTTPS POST đi qua Gateway.

1. Thêm dòng `RMI_URL=https://localhost:8443/api/rmi` vào `.env`.
2. Mở một cửa sổ PowerShell riêng, chạy `npm run rmi` (biên dịch Java và chạy máy chấm con; cần JDK 17 trở lên).
3. Chạy `npm start` như thường. Khi nộp bài, kết quả ghi rõ "chấm qua RMI/HTTPS bởi máy …".

Mã Java nằm ở thư mục `rmi/`. Giải thích chi tiết: `huong-dan/12-rmi-qua-https.md`.

## Bật đăng nhập bằng Google (không bắt buộc)

Nếu để trống `GOOGLE_CLIENT_ID` trong `.env`, trang đăng nhập chỉ có email và mật khẩu. Muốn có thêm nút Google:

1. Vào https://console.cloud.google.com, tạo một project mới.
2. Mở **APIs & Services → OAuth consent screen**, chọn loại **External**, điền tên ứng dụng và email. Khi ứng dụng còn ở chế độ thử (Testing), thêm các tài khoản Gmail sẽ dùng vào mục **Test users**.
3. Mở **APIs & Services → Credentials → Create credentials → OAuth client ID**, chọn loại **Web application**.
4. Ở mục **Authorized JavaScript origins**, thêm đủ ba dòng: `https://localhost:8443`, `http://localhost`, `http://localhost:5173`. Khi đưa lên máy chủ thì thêm `https://TEN_MIEN_CUA_BAN`. Mục "Authorized redirect URIs" để trống.
5. Chép **Client ID** (dạng `1234-abc.apps.googleusercontent.com`) vào dòng `GOOGLE_CLIENT_ID=` trong `.env`, rồi chạy lại `npm start`. Không cần "Client secret".

Nút Google chỉ hiện ở những địa chỉ đã khai báo trong bước 4, nên trên máy cá nhân hãy mở bằng `https://localhost:8443` (không phải `127.0.0.1`).

Cách hoạt động: trình duyệt nhận từ Google một "ID token" có chữ ký, gửi lên Auth service; Auth nhờ Google kiểm tra token, đối chiếu token đúng là cấp cho ứng dụng này, rồi cấp JWT của hệ thống như đăng nhập thường. Lần đầu đăng nhập, người dùng được hỏi vai trò. Email đã đăng ký bằng mật khẩu từ trước sẽ được gắn với tài khoản Google cùng email. Mã nằm ở `services/auth/google.mjs`, `web/src/google.js` và `web/src/pages/auth-google.js`.

## Kiến trúc

```
                         ┌────────────── máy chủ ──────────────┐
 Trình duyệt A ──HTTPS──▶│  Gateway ──▶ Auth     (tài khoản, JWT)
        │                │     │──────▶ Problem  (đề, test case)
        │                │     │──────▶ Room ───▶ Judge ───▶ Problem
        │                │     └─WS───▶ Room     (báo hiệu WebRTC)
        │                │  coturn (STUN/TURN)                 │
        │                └─────────────────────────────────────┘
        │
        └──── WebRTC, nối thẳng (P2P) trên UDP ────▶ Trình duyệt B
              video + âm thanh (SRTP)
              code, con trỏ, chat (DataChannel: SCTP/DTLS)
```

### Kiến trúc hướng dịch vụ (SOA)

Năm service là năm tiến trình độc lập, chỉ nói chuyện với nhau qua mạng (HTTP/JSON):

| Service | Cổng | Trách nhiệm | Dữ liệu riêng |
|---|---|---|---|
| Gateway | 8443 (HTTPS), 8080 (chuyển hướng) | Cửa vào duy nhất: kết thúc TLS, định tuyến HTTP, chuyển tiếp WebSocket, phục vụ giao diện | không |
| Auth | 4001 | Đăng ký, đăng nhập, cấp JWT | schema `auth` |
| Room | 4002 | Phòng phỏng vấn, báo hiệu WebRTC, điều phối chạy code | schema `room` |
| Problem | 4003 | Ngân hàng đề và test case | schema `problem` |
| Judge | 4004 | Biên dịch và chạy code có giới hạn | không |

- Mỗi service sở hữu một schema riêng trong PostgreSQL và không đọc bảng của service khác.
- Auth ký JWT; các service còn lại tự kiểm tra chữ ký nên không phải gọi Auth ở mỗi yêu cầu.
- Một lần nộp bài đi qua ba service: Room kiểm tra quyền, gọi Judge; Judge gọi Problem (bằng khóa nội bộ) để lấy test ẩn, chạy code, trả kết quả; Room lưu lại và phát cho cả phòng.
- Gateway tự viết bằng module `http` và `net` của Node: chuyển tiếp WebSocket bằng cách nối hai socket TCP.

### Ngang hàng (P2P)

- **Báo hiệu.** Hai trình duyệt chưa biết địa chỉ của nhau nên trao đổi SDP (mô tả phiên) và ICE candidate (các địa chỉ có thể liên lạc) qua WebSocket của Room service.
- **Xuyên NAT.** ICE thử lần lượt: địa chỉ nội bộ (`host`), địa chỉ công khai tìm bằng STUN (`srflx`), cuối cùng là chuyển tiếp qua TURN (`relay`).
- **Dữ liệu.** Sau khi nối được, video, âm thanh, nội dung code, con trỏ và chat đi thẳng giữa hai máy trên UDP, không qua máy chủ.
- **Dự phòng.** Khi kênh P2P chưa mở, dữ liệu code tạm đi vòng qua WebSocket để người dùng không bị gián đoạn.
- **Quan sát.** Mục "Thông số đường truyền" trong phòng lấy số liệu từ `RTCPeerConnection.getStats()`: kiểu đường truyền, giao thức, độ trễ khứ hồi, tỉ lệ mất gói, tốc độ.

### Soạn code chung

Nội dung code là một tài liệu CRDT (thư viện Yjs). Mỗi thao tác gõ thành một bản cập nhật nhỏ gửi qua DataChannel. Hai người gõ cùng lúc vẫn ra cùng một kết quả mà không cần máy chủ phân xử. Vùng đánh dấu lưu bằng vị trí tương đối nên tự trôi theo khi code thay đổi. Máy chủ chỉ giữ một bản chụp để tải lại trang không mất code.

## Cấu trúc thư mục

Mỗi file làm một việc và dài khoảng 100 dòng trở xuống. Dòng đầu mỗi file ghi nó làm gì.

```
services/                 PHẦN MÁY CHỦ (mỗi thư mục con là một service, file chính là index.mjs)
  common/
    config.mjs            đọc file .env và biến môi trường
    db.mjs                kết nối PostgreSQL, tự tạo database và schema
    http.mjs              tạo app Express, xử lý lỗi
    auth.mjs              tạo / kiểm tra JWT, chặn yêu cầu chưa đủ quyền
    call.mjs              gọi sang service khác
  gateway/
    routes.mjs            định tuyến từng yêu cầu tới đúng service
    proxy.mjs             chuyển tiếp HTTP và WebSocket
    secure.mjs            máy chủ HTTPS (TLS), chuyển hướng HTTP sang HTTPS
    static.mjs            phục vụ giao diện web
  tls/
    make-cert.mjs         tạo CA và chứng chỉ máy chủ cho HTTPS
    load.mjs              đọc khóa và chứng chỉ
  auth/
    limiter.mjs           chống dò mật khẩu
    google.mjs            đăng nhập bằng Google
  problem/
    db.mjs                bảng dữ liệu, thêm đề, nạp đề mẫu (seed.mjs)
    validate.mjs          kiểm tra dữ liệu khi tạo đề
  room/
    db.mjs                bảng dữ liệu, đọc phòng
    live.mjs              ai đang trực tuyến, gửi tin cho cả phòng
    routes-rooms.mjs      tạo phòng, xem phòng
    routes-manage.mjs     đổi đề, kết thúc, xóa
    routes-exec.mjs       chạy thử, nộp bài (gọi Judge)
    signaling.mjs         WebSocket báo hiệu
    ws-join.mjs           xác thực và cho vào phòng
  judge/
    exec.mjs              chạy một lệnh có giới hạn thời gian và đầu ra
    languages.mjs         lệnh biên dịch / lệnh chạy của từng ngôn ngữ
    program.mjs           ghi file nguồn, biên dịch
    grade.mjs             chấm theo bộ test
    queue.mjs             giới hạn số lượt chấm cùng lúc
    windows-retry.mjs     xử lý riêng cho Windows
    remote.mjs            giao bài cho máy chấm con Java qua RMI/HTTPS

rmi/src/codemeet/rmi/     MÁY CHẤM CON VIẾT BẰNG JAVA (RMI qua đường hầm HTTPS)
  Grader.java             giao diện từ xa
  GraderImpl.java         đối tượng thật: biên dịch và chạy từng test
  HttpsStub.java          stub: đóng gói lời gọi, gửi qua HTTPS
  TunnelServer.java       skeleton và bảng đăng ký tên
  GradeClient.java        bên gọi, do Judge khởi động
  WorkerMain.java         điểm khởi động của máy chấm con

web/src/                  PHẦN GIAO DIỆN
  main.js                 điểm khởi động, khai báo các trang
  router.js               đổi trang không tải lại
  api.js                  gọi API, giữ phiên đăng nhập
  google.js               tải thư viện của Google và vẽ nút đăng nhập
  dom.js                  hàm h() tạo phần tử HTML
  ui.js, rich.js          thông báo, hộp thoại, hiển thị mô tả đề
  rtc/                    KẾT NỐI
    signal-socket.js      WebSocket tới máy chủ, tự nối lại
    peer.js               kết nối WebRTC nối thẳng tới người kia (P2P)
    peer-signal.js        xử lý gói báo hiệu (offer, answer, ICE candidate)
    room-link.js          ghép hai loại kết nối trên, có đường dự phòng
  collab/
    collab.js             tài liệu dùng chung (Yjs)
    marks.js              đánh dấu vùng code
  editor/
    editor.js             trình soạn code Monaco
    cursors.js            con trỏ của người kia
  pages/
    auth.js               đăng nhập, đăng ký
    auth-google.js        phần "tiếp tục với Google" trên trang đăng nhập
    dashboard/            bảng điều khiển (mỗi khối một file)
    room/                 phòng phỏng vấn (mỗi khu vực trên màn hình một file, live.js ghép lại)
  styles/                 CSS chia theo khu vực

scripts/run.mjs           chạy cả hệ thống trên máy cá nhân
docker-compose.yml        triển khai trên máy chủ (kèm Caddy cho HTTPS và coturn)
```

Nên đọc theo thứ tự này để hiểu hệ thống: `services/gateway/routes.mjs` → `services/room/signaling.mjs` → `web/src/rtc/room-link.js` → `web/src/rtc/peer.js` → `web/src/pages/room/live.js`.

## Bảo mật đã làm

- Mật khẩu băm bằng bcrypt; khóa tài khoản tạm thời sau 8 lần đăng nhập sai.
- Mọi API và kết nối WebSocket đều cần JWT hợp lệ; phòng chỉ nhận chủ phòng và đúng một ứng viên.
- Test ẩn không bao giờ gửi về trình duyệt.
- Code người dùng chạy trong tiến trình riêng, không thấy biến môi trường của hệ thống, bị giới hạn thời gian và dung lượng in ra. Trong Docker còn bị hạ quyền, chặn Internet, giới hạn RAM, CPU và số tiến trình.
- Nội dung do người dùng nhập luôn hiển thị dưới dạng văn bản thuần.
