# 01. Tổng quan dự án

## 1. Dự án làm gì

Hai người (người phỏng vấn và ứng viên) vào chung một "phòng" để:

- nhìn và nghe thấy nhau (gọi video),
- cùng sửa một file code, thấy con trỏ của nhau,
- đánh dấu đoạn code để hỏi, nhắn tin,
- chạy thử code và nộp bài để máy chấm theo bộ test,
- kết thúc buổi, người phỏng vấn chấm điểm và ghi nhận xét.

## 2. Hai "mặt phẳng" của hệ thống

Đây là ý quan trọng nhất của cả dự án. Hãy thuộc hình này:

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
              code, con trỏ, chat (DataChannel)
```

| | Mặt phẳng dữ liệu | Mặt phẳng điều khiển |
|---|---|---|
| Chở cái gì | video, âm thanh, code, con trỏ, chat | đăng nhập, phòng, đề bài, chấm bài, báo hiệu |
| Đi đường nào | thẳng giữa hai máy (P2P) | qua máy chủ |
| Giao thức | UDP (bên trên là SRTP, DTLS, SCTP) | TCP (HTTP và WebSocket) |
| Code nằm ở | `web/src/rtc/`, `web/src/collab/` | `services/` |

## 3. Năm dịch vụ phía máy chủ

| Dịch vụ | Cổng | Làm gì | File chính |
|---|---|---|---|
| Gateway | 8443 (HTTPS), 8080 (chuyển hướng) | Cửa vào duy nhất, chuyển yêu cầu tới đúng dịch vụ | `services/gateway/index.mjs` |
| Auth | 4001 | Đăng ký, đăng nhập, cấp JWT | `services/auth/index.mjs` |
| Room | 4002 | Phòng, báo hiệu WebRTC, điều phối chạy code | `services/room/index.mjs` |
| Problem | 4003 | Đề bài và test | `services/problem/index.mjs` |
| Judge | 4004 | Biên dịch và chạy code | `services/judge/index.mjs` |

Trình duyệt chỉ biết Gateway (cổng 8443, HTTPS). Bốn dịch vụ còn lại nằm phía sau Gateway.

## 4. Một buổi phỏng vấn diễn ra thế nào (theo từng bước, kèm file code)

1. **Đăng nhập.** Trình duyệt gọi `POST /api/auth/login`. Auth kiểm tra mật khẩu, trả về một JWT. Từ đây mọi yêu cầu đều kèm JWT đó (`web/src/api.js` dòng 45).
2. **Tạo phòng.** Người phỏng vấn gọi `POST /api/rooms`. Room sinh mã phòng 8 ký tự (`services/room/routes-rooms.mjs` dòng 13) và lưu vào database.
3. **Vào phòng.** Trình duyệt mở WebSocket tới `/ws`, gửi tin đầu tiên `{type: "auth", token, room}` (`web/src/rtc/signal-socket.js` dòng 31). Room kiểm tra rồi trả `joined` (`services/room/ws-join.mjs` dòng 30).
4. **Người thứ hai vào.** Room báo `peer-joined` cho người đã có mặt. Người này tạo kết nối WebRTC và gửi "lời mời" (offer) qua WebSocket (`web/src/rtc/peer.js` dòng 84).
5. **Hai máy tìm đường tới nhau.** Hai bên trao đổi SDP và ICE candidate qua máy chủ. Máy chủ chỉ chuyển tiếp nguyên văn (`services/room/signaling.mjs` dòng 31).
6. **Nối thẳng.** Kết nối P2P mở ra. Từ lúc này video, âm thanh, code đi thẳng giữa hai máy trên UDP.
7. **Gõ code.** Mỗi lần gõ sinh một bản cập nhật nhỏ, gửi qua DataChannel (`web/src/collab/collab.js` dòng 49).
8. **Nộp bài.** `POST /api/rooms/:code/submit` → Room → Judge → Problem (lấy test ẩn) → chạy code → kết quả phát cho cả phòng (`services/room/routes-exec.mjs`).
9. **Kết thúc.** `POST /api/rooms/:code/end` lưu điểm, nhận xét và code cuối cùng (`services/room/routes-manage.mjs` dòng 34).

## 5. Bản đồ thư mục

```
services/            PHẦN MÁY CHỦ, mỗi thư mục con là một dịch vụ
  common/            phần dùng chung: cấu hình, database, HTTP, JWT, gọi dịch vụ khác
  gateway/ auth/ room/ problem/ judge/
web/src/             PHẦN GIAO DIỆN
  rtc/               kết nối: WebSocket báo hiệu + WebRTC P2P
  collab/            tài liệu code dùng chung (Yjs)
  editor/            trình soạn code Monaco
  pages/             các trang: đăng nhập, trang chính, phòng
scripts/run.mjs      chạy cả 5 dịch vụ trên máy cá nhân
docker-compose.yml   triển khai lên máy chủ
desktop/             vỏ ứng dụng desktop (Electron), chưa chạy được trên máy này
bao-cao/             báo cáo đồ án
```

## 6. Chạy dự án

```powershell
npm run setup     # cài thư viện, chỉ lần đầu
npm start         # chạy 5 dịch vụ, mở https://localhost:8443
```

Cần Node.js 22 trở lên và PostgreSQL đang chạy, mật khẩu PostgreSQL điền ở dòng `PGPASSWORD=` trong file `.env`.

Lần đầu trình duyệt sẽ cảnh báo chứng chỉ; bấm "Nâng cao" rồi "Tiếp tục truy cập" (lý do và cách hết cảnh báo: xem `11-https.md`).

Để thử một mình với hai vai: mở `https://localhost:8443` (người phỏng vấn) và `https://127.0.0.1:8443` (ứng viên). Trình duyệt coi đây là hai trang khác nhau nên có hai phiên đăng nhập riêng.

## 7. Thứ tự đọc code để hiểu nhanh nhất

1. `services/gateway/routes.mjs` (cửa vào, bảng định tuyến)
2. `services/room/signaling.mjs` (máy chủ báo hiệu)
3. `web/src/rtc/room-link.js` (ghép WebSocket với P2P)
4. `web/src/rtc/peer.js` (kết nối WebRTC)
5. `web/src/pages/room/live.js` (ghép mọi thứ thành trang phòng)
