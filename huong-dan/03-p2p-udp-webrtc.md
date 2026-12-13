# 03. P2P, UDP và WebRTC

Câu hỏi mục tiêu: **"P2P ở đâu? UDP ở đâu? Có phải P2P thuần không?"**

## 1. Khái niệm cần thuộc

- **Khách – chủ (client–server):** mọi dữ liệu đi qua máy chủ.
- **Ngang hàng (P2P):** hai máy gửi dữ liệu thẳng cho nhau.
- **TCP:** có kết nối, bảo đảm đủ và đúng thứ tự; mất một gói thì các gói sau phải chờ gửi lại.
- **UDP:** không kết nối, không bảo đảm; gói nào tới thì dùng ngay. Phần đầu gói chỉ 8 byte.

Vì sao gọi video dùng UDP: một khung hình tới muộn thì vô dụng. Thà mất một khung hình còn hơn cả cuộc gọi khựng lại để chờ gửi lại.

## 2. WebRTC là gì

WebRTC là bộ giao thức có sẵn trong trình duyệt để hai máy truyền video, âm thanh và dữ liệu thẳng cho nhau. Nó là một **chồng giao thức đặt trên UDP**:

```
  video, âm thanh            code, con trỏ, chat
        │                           │
      SRTP                        SCTP          ← SCTP tự lo gửi lại nên không mất ký tự nào
        └──────────┬────────────────┘
                 DTLS                           ← mã hóa (họ hàng của TLS, dành cho UDP)
                   │
          ICE / STUN / TURN                     ← tìm đường xuyên qua NAT
                   │
                 UDP
```

Trong code, mình không tự mở socket UDP. Trình duyệt mở giúp khi tạo `RTCPeerConnection`.

## 3. P2P nằm ở đâu trong code

Tất cả trong thư mục `web/src/rtc/`.

| Việc | File và dòng |
|---|---|
| Tạo kết nối P2P | `peer.js` dòng 28: `new RTCPeerConnection({ iceServers })` |
| Tạo kênh dữ liệu cho code, chat | `peer.js` dòng 42: `createDataChannel('collab', { negotiated: true, id: 0 })` |
| Mở sẵn đường âm thanh và video | `peer.js` dòng 35: `addTransceiver('audio' / 'video')` |
| Gửi địa chỉ của mình cho bên kia | `peer.js` dòng 62: `pc.onicecandidate` |
| Soạn lời mời (offer) | `peer.js` dòng 84: `pc.onnegotiationneeded` |
| Trả lời (answer) | `peer-signal.js` dòng 18: hàm `answer` |
| Dò lại đường khi mạng đổi | `peer.js` dòng 78: `pc.restartIce()` |
| Chọn đường gửi dữ liệu | `room-link.js` dòng 102: hàm `sendPeer` |
| Lấy camera, micro | `web/src/pages/room/media.js` dòng 41: `getUserMedia` |

Quy ước tránh đụng nhau: **ai vào phòng trước là bên khởi tạo** và luôn là bên gửi lời mời; người vào sau chỉ trả lời (`room-link.js`, hàm `onServerMessage`).

## 4. Vì sao hai máy không tự nối được ngay (NAT)

Máy ở nhà có địa chỉ riêng kiểu `192.168.1.5`, nằm sau bộ định tuyến (NAT). Máy ngoài Internet không gửi thẳng tới được. Ba thứ giải quyết việc này:

- **STUN:** máy hỏi một máy chủ trên Internet "anh thấy địa chỉ của tôi là gì?" để biết địa chỉ công khai của mình.
- **TURN:** nếu vẫn không nối thẳng được, dữ liệu đi vòng qua một máy chủ chuyển tiếp (phương án dự phòng).
- **ICE:** thủ tục tổng. Mỗi bên gom mọi địa chỉ có thể liên lạc (gọi là *candidate*), gửi cho bên kia, rồi thử từng cặp và chọn cặp tốt nhất.

Ba loại candidate, theo thứ tự ưu tiên:

| Loại | Nghĩa là | Khi nào được chọn |
|---|---|---|
| `host` | địa chỉ trên card mạng | hai máy cùng mạng LAN |
| `srflx` | địa chỉ công khai tìm bằng STUN | hai máy khác mạng, NAT cho nối thẳng |
| `relay` | địa chỉ trên máy chủ TURN | NAT quá chặt, phải đi vòng |

Danh sách máy chủ STUN/TURN do Room cấp: `services/room/index.mjs` dòng 27 (route `/ice`). Mật khẩu TURN là loại dùng tạm 6 giờ, tính bằng HMAC (dòng 34).

## 5. Chứng minh là P2P và UDP

**Cách 1: bảng "Thông số đường truyền" trong phòng** (cột phải). Số liệu lấy từ `pc.getStats()` của trình duyệt, code ở `web/src/pages/room/stats-read.js` dòng 9:

- "Đường truyền: Trực tiếp (P2P)"
- "Giao thức: UDP"
- "Địa chỉ ICE: host ↔ host"
- "Kênh code: Trực tiếp (DataChannel)"

**Cách 2: `chrome://webrtc-internals`** (Brave: `brave://webrtc-internals`). Trang này của trình duyệt liệt kê mọi candidate và cặp đang dùng, không phải do mình viết nên thầy khó nghi ngờ.

**Cách 3 (mạnh nhất): tắt máy chủ giữa buổi.** Đã thử ngày 12/12/2026 trên máy này, với hai trình duyệt đang ở trong phòng:

| Sau khi tắt toàn bộ 5 dịch vụ | Kết quả quan sát |
|---|---|
| Video | vẫn phát, khoảng 510 kbps, 640×480, 20 hình/giây (đo 23 giây sau khi tắt) |
| Gõ code | chữ gõ sau khi tắt máy chủ vẫn hiện ở máy kia |
| Thanh trạng thái | "Mất kết nối máy chủ, đang nối lại…" |
| Bảng thông số | vẫn "Trực tiếp (P2P)", "UDP" |

Điều này chứng minh video và code **không đi qua máy chủ**. (Chạy thử, nộp bài thì không dùng được lúc đó, vì hai việc này cần máy chủ.)

## 6. Có phải P2P thuần không? Phải trả lời thật

**Không. Đây là P2P lai (hybrid P2P).**

- Phần **dữ liệu** (video, âm thanh, code, chat): P2P thật, đã chứng minh ở mục 5.
- Phần **tìm nhau và quản lý** vẫn cần máy chủ: đăng nhập, tạo phòng, báo hiệu, STUN/TURN, chấm bài.

Câu trả lời mẫu:

> "Dạ, em làm theo mô hình P2P lai. Toàn bộ dữ liệu trong buổi phỏng vấn đi thẳng giữa hai máy trên UDP; em có thể tắt máy chủ giữa chừng để thầy thấy video và code vẫn chạy. Máy chủ chỉ cần ở lúc bắt đầu để hai máy tìm thấy nhau, vì hai máy nằm sau NAT không thể tự biết địa chỉ của nhau. Hầu hết hệ thống P2P thực tế như BitTorrent hay Skype đời đầu cũng cần một thành phần trung tâm cho việc này."

Nếu thầy hỏi "muốn thành P2P thuần thì làm sao":

> "Dạ cần bỏ máy chủ báo hiệu: trong mạng LAN có thể cho hai máy tìm nhau bằng UDP broadcast, hoặc hai người tự chép tay đoạn SDP cho nhau. Phần tài khoản, đề bài và chấm bài khi đó phải nằm ngay trên từng máy. Qua Internet thì vẫn cần ít nhất một máy chủ STUN, nên P2P thuần chỉ thực tế trong mạng nội bộ."

## 7. Đường dự phòng khi chưa nối được P2P

`web/src/rtc/room-link.js` dòng 102:

```js
sendPeer(data) {
  if (this.rtc && this.rtc.send(data)) return true;     // ưu tiên DataChannel (UDP)
  if (!this.peer) return false;
  const packed = typeof data === 'string' ? { t: data } : { b: toBase64(data) };
  return this.socket.send({ type: 'relay', data: packed });   // không được thì đi vòng qua WebSocket (TCP)
}
```

Khi kênh P2P chưa mở (đang kết nối, hoặc mạng chặn UDP), dữ liệu **code** tạm đi vòng qua máy chủ để người dùng không bị gián đoạn. Video và âm thanh thì không có đường vòng này; chúng chỉ đi qua WebRTC (trực tiếp hoặc qua TURN).

Hàm `transport()` (dòng 94) cho biết đang dùng đường nào: `'p2p'`, `'relay'` hoặc `'none'`. Giao diện hiển thị ở dòng "Kênh code".
