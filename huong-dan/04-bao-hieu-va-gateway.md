# 04. Báo hiệu (signaling) và Gateway

Câu hỏi mục tiêu: **"Hai máy tìm thấy nhau bằng cách nào? Gateway làm gì? Em có tự lập trình socket không?"**

## 1. Báo hiệu là gì

Trước khi nối thẳng, hai máy phải đổi cho nhau hai loại thông tin:

- **SDP** (bản mô tả phiên): tôi gửi được video/âm thanh kiểu gì, khóa mã hóa của tôi là gì. Bên mời gửi *offer*, bên kia đáp *answer*.
- **ICE candidate:** các địa chỉ có thể liên lạc được với tôi.

Hai máy chưa biết nhau nên phải nhờ máy chủ chuyển hộ. Việc đó gọi là **báo hiệu**. WebRTC không quy định báo hiệu bằng gì; dự án chọn **WebSocket**.

## 2. Vì sao chọn WebSocket

HTTP thông thường: trình duyệt hỏi thì máy chủ mới trả lời. Nhưng khi người thứ hai vào phòng, máy chủ cần **chủ động báo** cho người thứ nhất. WebSocket là một kết nối TCP giữ mở, hai bên gửi cho nhau bất cứ lúc nào.

WebSocket bắt đầu bằng một yêu cầu HTTP có header `Upgrade: websocket`; máy chủ đồng ý thì kết nối đó "đổi vai" thành WebSocket.

## 3. Giao thức báo hiệu của dự án

Mọi tin là JSON có trường `type`.

| Loại tin | Chiều | Ý nghĩa |
|---|---|---|
| `auth` | trình duyệt → máy chủ | xin vào phòng: kèm JWT và mã phòng |
| `joined` | máy chủ → trình duyệt | đã vào: thông tin phòng, ai đang có mặt, bản chụp code |
| `peer-joined`, `peer-left` | máy chủ → trình duyệt | người kia vừa vào / vừa rời |
| `signal` | chuyển tiếp | SDP, ICE candidate, yêu cầu dò lại đường |
| `relay` | chuyển tiếp | dữ liệu code đi vòng khi P2P chưa mở |
| `snapshot` | trình duyệt → máy chủ | bản chụp tài liệu để lưu |
| `exec-start`, `exec-result` | máy chủ → trình duyệt | một lượt chạy/chấm bắt đầu, kết thúc |
| `room-updated`, `room-ended` | máy chủ → trình duyệt | phòng đổi đề, có người mới, đã kết thúc |
| `error` | máy chủ → trình duyệt | bị từ chối kèm lý do |

## 4. Phía máy chủ: `services/room/signaling.mjs`

Đọc file này từ trên xuống, chú ý các điểm:

- **Dòng 89:** tạo máy chủ WebSocket ở đường dẫn `/ws`, giới hạn mỗi tin 2 MB.
- **Dòng 55:** kết nối mới phải gửi tin `auth` trong **8 giây**, không thì bị đóng. Chống kẻ mở kết nối rồi để treo.
- **Dòng 24 đến 35, hàm `handleMessage`:** phần lõi, rất ngắn. Tin `signal` và `relay` được **chuyển nguyên vẹn** cho người còn lại (dòng 31). Máy chủ không cần hiểu nội dung SDP.
- **Dòng 94:** cứ **30 giây** gửi một `ping`. Kết nối nào không trả `pong` trước lần ping kế tiếp thì bị đóng. Đây là cách phát hiện máy bị rớt mạng mà không kịp báo.

Bước vào phòng nằm ở `services/room/ws-join.mjs`, hàm `joinRoom` (dòng 30):

1. kiểm tra JWT,
2. tìm phòng, kiểm tra phòng còn mở,
3. giành chỗ (`claimSeat`, dòng 14): phòng chỉ có 2 người,
4. nếu tài khoản này đang mở phòng ở tab khác thì ngắt tab cũ với mã **4001** (dòng 54),
5. gửi `joined` cho người vừa vào (dòng 69) và `peer-joined` cho người kia (dòng 76).

Ai đang ở phòng nào được lưu trong bộ nhớ: `services/room/live.mjs` dòng 6, một `Map` từ mã phòng tới các kết nối WebSocket.

**Mã đóng tự đặt:** 4001 = bị tab khác thay thế, 4003 = bị từ chối (đừng nối lại).

## 5. Phía trình duyệt: `web/src/rtc/signal-socket.js`

- **Dòng 24:** trang HTTPS thì dùng `wss://` (WebSocket có mã hóa), HTTP thì `ws://`.
- **Dòng 31:** tin đầu tiên luôn là `auth`.
- **Dòng 56 đến 57:** đọc mã đóng 4001, 4003 để biết không nên nối lại.
- **Dòng 60:** rớt mạng thì **tự nối lại** sau 1 giây, 2 giây, 4 giây, tối đa 8 giây mỗi lần (gọi là "lùi dần theo cấp số nhân").

## 6. Trình tự thiết lập kết nối P2P

```
A (vào trước)            Room service              B (vào sau)
   │── auth ──────────────▶│                          │
   │◀─ joined (peers: []) ─│                          │
   │                       │◀──────────── auth ───────│
   │                       │── joined (peers: [A]) ──▶│
   │◀─ peer-joined (B) ────│                          │
   │── signal {offer} ────▶│── signal {offer} ───────▶│
   │◀─ signal {answer} ────│◀─ signal {answer} ───────│
   │── signal {candidate} ▶│── signal {candidate} ───▶│   (nhiều lần, cả hai chiều)
   │                                                  │
   │◀═════════ nối thẳng trên UDP (P2P) ═════════════▶│
```

Xử lý các gói `signal` ở trình duyệt: `web/src/rtc/peer-signal.js`, hàm `handleSignal` (dòng 32). Một chi tiết hay: candidate tới sớm hơn bản mô tả thì phải xếp hàng chờ (dòng 53).

## 7. Gateway: phần gần với lập trình socket nhất

Gateway **tự viết bằng module `http` và `net` của Node**, không dùng thư viện proxy. Đây là điểm đáng khoe với môn Lập trình mạng.

### Chuyển tiếp HTTP: `services/gateway/proxy.mjs` dòng 12, hàm `proxyHttp`

1. Chép header của yêu cầu gốc, sửa `host`, thêm `x-forwarded-for`.
2. Xóa `x-internal-key` (dòng 20) để người ngoài không giả làm dịch vụ nội bộ.
3. Mở một yêu cầu HTTP mới tới dịch vụ phía sau.
4. Dùng `pipe` để **đọc được bao nhiêu thì ghi ngay bấy nhiêu**, không giữ cả nội dung trong bộ nhớ.

### Chuyển tiếp WebSocket: `proxy.mjs` dòng 42, hàm `proxyUpgrade`

```js
const upstream = net.connect(Number(target.port), target.hostname, () => {   // mở socket TCP tới Room
  // ... dựng lại nguyên văn yêu cầu HTTP Upgrade của trình duyệt và gửi đi ...
  upstream.pipe(socket);      // dữ liệu từ Room chảy về trình duyệt
  socket.pipe(upstream);      // dữ liệu từ trình duyệt chảy sang Room
});
```

Ý tưởng: Gateway mở một **socket TCP thô** tới Room (dòng 45), gửi lại đúng yêu cầu nâng cấp mà trình duyệt đã gửi, rồi **nối hai socket với nhau** (dòng 55). Từ đó Gateway chỉ chuyển byte qua lại, không cần hiểu giao thức WebSocket.

Sự kiện kích hoạt: hàm `handleUpgrade` ở `services/gateway/routes.mjs` dòng 71, được gắn vào sự kiện `upgrade` của máy chủ HTTPS ở `services/gateway/secure.mjs` dòng 21.

## 8. Câu trả lời mẫu

**"Hai máy tìm thấy nhau thế nào?"**
> "Dạ, cả hai máy cùng mở một kết nối WebSocket tới dịch vụ Room. Máy vào trước tạo một bản mô tả phiên gọi là offer, gửi qua WebSocket; Room chuyển nguyên văn cho máy kia; máy kia trả lời bằng answer. Hai bên cũng gửi cho nhau các địa chỉ có thể liên lạc, gọi là ICE candidate. Sau đó trình duyệt thử từng cặp địa chỉ bằng gói UDP và chọn cặp thông được. Từ lúc đó dữ liệu đi thẳng, không qua Room nữa."

**"Em có tự lập trình socket không?"**
> "Dạ có ở Gateway. Em chuyển tiếp WebSocket bằng cách mở một socket TCP tới dịch vụ Room bằng `net.connect`, gửi lại yêu cầu Upgrade, rồi nối hai socket bằng `pipe`. Em không dùng thư viện proxy."
