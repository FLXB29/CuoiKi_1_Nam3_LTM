# 11. HTTPS trong dự án

Câu hỏi mục tiêu: **"HTTPS em làm ở đâu trong code? HTTPS hoạt động thế nào?"**

## 1. Trả lời nhanh: làm ở đâu

| Việc | File | Dòng |
|---|---|---|
| Mở máy chủ HTTPS | `services/gateway/secure.mjs` | 20: `https.createServer(loadTlsOptions(), onRequest)` |
| Chuyển hướng HTTP sang HTTPS | `services/gateway/secure.mjs` | 37: trả mã 301 kèm địa chỉ `https://...` |
| Đọc khóa và chứng chỉ, đặt phiên bản TLS tối thiểu | `services/tls/load.mjs` | 10 đến 25 |
| Tạo CA và chứng chỉ máy chủ | `services/tls/make-cert.mjs` | cả file |
| Header HSTS | `services/gateway/routes.mjs` | 51 |
| Xem thông tin TLS của kết nối | `services/gateway/secure.mjs` | 46: hàm `tlsInfo` |
| Hiện "HTTPS · TLSv1.3" trên giao diện | `web/src/pages/dashboard/health.js` | 10: hàm `tlsItem` |
| WebSocket dùng `wss://` khi trang là HTTPS | `web/src/rtc/signal-socket.js` | 24 |
| Chọn bật hay tắt HTTPS | `services/gateway/index.mjs` | 11 |

Câu trả lời mẫu (30 giây):

> "Dạ, HTTPS em làm ở Gateway, file `services/gateway/secure.mjs`. Em dùng module `https` của Node, truyền vào khóa bí mật và chứng chỉ của máy chủ. Chứng chỉ do em tự tạo bằng file `services/tls/make-cert.mjs`: em dựng một CA riêng rồi dùng CA đó ký chứng chỉ cho máy chủ. Cổng HTTP cũ 8080 chỉ còn trả mã 301 để chuyển sang HTTPS ở cổng 8443. Gateway là nơi kết thúc TLS; từ Gateway vào các dịch vụ phía sau là HTTP nội bộ."

## 2. HTTPS là gì

**HTTPS = HTTP chạy bên trong một kết nối TLS.** Nội dung HTTP không đổi; TLS bọc bên ngoài và cho ba thứ:

| TLS cho | Nghĩa là | Nhờ cái gì |
|---|---|---|
| Bí mật | người đứng giữa không đọc được | mã hóa đối xứng (ví dụ AES) |
| Toàn vẹn | sửa nội dung là bị phát hiện | mã xác thực gắn kèm mỗi bản ghi |
| Xác thực | đúng là máy chủ mình muốn nói chuyện | chứng chỉ số |

Vị trí trong chồng giao thức:

```
   HTTP            ← yêu cầu, phản hồi (GET /api/rooms ...)
   TLS             ← bắt tay, mã hóa
   TCP
   IP
```

## 3. Chứng chỉ và CA

**Chứng chỉ** là một tờ "giấy chứng nhận" nói rằng: *khóa công khai này thuộc về máy chủ có tên này*, kèm chữ ký của bên cấp.

**CA** (tổ chức chứng thực) là bên ký chứng chỉ. Trình duyệt có sẵn danh sách các CA nó tin. Một chứng chỉ được tin khi lần ngược chữ ký lên tới một CA trong danh sách đó. Đây gọi là **chuỗi chứng chỉ**.

Trong dự án (`services/tls/make-cert.mjs`):

```
CodeMeet Local CA        ← tự ký cho chính mình (dòng 69: cA: true, được phép ký chứng chỉ khác)
        │ ký (dòng 41: SHA-256 + RSA)
        ▼
chứng chỉ máy chủ        ← CN=localhost, có hiệu lực cho localhost, 127.0.0.1 và các IP mạng nội bộ
```

Bốn file trong thư mục `certs/`:

| File | Là gì | Có được lộ không |
|---|---|---|
| `ca.key` | khóa bí mật của CA | **không** |
| `ca.crt` | chứng chỉ của CA | được, đây là thứ cài vào máy để máy tin |
| `server.key` | khóa bí mật của máy chủ | **không** |
| `server.crt` | chứng chỉ của máy chủ | được, máy chủ gửi nó cho mọi trình duyệt |

Thư mục `certs/` nằm trong `.gitignore` nên khóa bí mật không bị đưa lên GitHub.

**Subject Alternative Name** (`make-cert.mjs` dòng 46 và 84): danh sách tên miền và địa chỉ IP mà chứng chỉ có hiệu lực. Trình duyệt so địa chỉ trên thanh địa chỉ với danh sách này; không khớp là báo lỗi, dù chữ ký đúng.

**Vì sao trình duyệt vẫn cảnh báo "không an toàn":** vì CA của dự án chưa nằm trong danh sách CA mà máy tin. Trang web thật dùng CA công cộng (ví dụ Let's Encrypt) nên không bị cảnh báo. Muốn hết cảnh báo trên máy mình: cài `certs/ca.crt` vào kho "Trusted Root Certification Authorities" của Windows (xem mục 8).

## 4. Bắt tay TLS 1.3 (phần thầy hay hỏi sâu)

Trước khi gửi bất kỳ dữ liệu HTTP nào, hai bên "bắt tay" để thống nhất khóa:

```
Trình duyệt                                        Gateway
    │── ClientHello ─────────────────────────────────▶│  các bộ mật mã tôi hỗ trợ + khóa tạm của tôi
    │◀──────────────────────────────── ServerHello ───│  bộ mật mã được chọn + khóa tạm của máy chủ
    │        (từ đây mọi thứ đã được mã hóa)          │
    │◀───────────────── Certificate ──────────────────│  chuỗi chứng chỉ (server.crt + ca.crt)
    │◀───────────────── CertificateVerify ────────────│  chữ ký bằng khóa bí mật của máy chủ
    │◀───────────────── Finished ─────────────────────│
    │── Finished ────────────────────────────────────▶│
    │◀════════════ dữ liệu HTTP đã mã hóa ═══════════▶│
```

Bốn ý cần nói được:

1. **Trao đổi khóa (Diffie–Hellman tạm thời):** mỗi bên gửi một "khóa tạm" công khai; từ khóa tạm của bên kia và phần bí mật của mình, hai bên tính ra **cùng một khóa chung** mà người nghe lén không tính được.
2. **Chứng chỉ để xác thực:** máy chủ gửi chứng chỉ và ký lên nội dung bắt tay bằng khóa bí mật. Trình duyệt kiểm tra chữ ký bằng khóa công khai trong chứng chỉ, và kiểm tra chứng chỉ có được CA tin cậy ký không.
3. **Mã hóa đối xứng cho dữ liệu:** sau bắt tay, dữ liệu được mã hóa bằng khóa chung (nhanh hơn nhiều so với mã hóa bất đối xứng).
4. **TLS 1.3 chỉ cần một lượt đi về** (TLS 1.2 cần hai), và vì dùng khóa tạm cho mỗi phiên nên lộ khóa bí mật của máy chủ về sau cũng không giải mã được các phiên cũ (tính "bí mật chuyển tiếp").

Trong code, toàn bộ bắt tay do Node thực hiện bên trong `https.createServer`. Hàm xử lý yêu cầu (`handleRequest`) chỉ chạy **sau khi bắt tay xong**.

Kết quả đo thật trên máy này ngày 13/12/2026 (lấy từ `/api/tls-info`):

| Thông số | Giá trị |
|---|---|
| Phiên bản | TLSv1.3 |
| Bộ mật mã | TLS_AES_256_GCM_SHA384 |
| Chứng chỉ cấp cho | CN=localhost, O=CodeMeet |
| Bên ký | CN=CodeMeet Local CA, O=CodeMeet |

Đọc tên bộ mật mã: **AES_256_GCM** là thuật toán mã hóa đối xứng (kèm kiểm tra toàn vẹn), **SHA384** là hàm băm dùng để dẫn xuất khóa.

## 5. Các phần khác trong code

**Chuyển hướng HTTP sang HTTPS** (`secure.mjs` dòng 28 đến 42): một máy chủ HTTP nhỏ ở cổng 8080, mọi yêu cầu đều nhận mã **301** và header `Location: https://...:8443/...`.

**HSTS** (`routes.mjs` dòng 51): header `Strict-Transport-Security: max-age=31536000` dặn trình duyệt trong một năm tới chỉ vào trang này bằng HTTPS. Chống kiểu tấn công ép người dùng quay về HTTP.

**Phiên bản tối thiểu** (`load.mjs` dòng 23): `minVersion: 'TLSv1.2'`. TLS 1.0 và 1.1 bị từ chối vì đã lỗi thời.

**WSS** (`signal-socket.js` dòng 24): khi trang là HTTPS, kênh báo hiệu dùng `wss://`, tức WebSocket chạy trong cùng lớp TLS đó. Gateway nhận sự kiện `upgrade` trên máy chủ HTTPS (`secure.mjs` dòng 21).

**Kết thúc TLS tại Gateway:** trình duyệt ↔ Gateway là HTTPS; Gateway ↔ các dịch vụ là HTTP trên `127.0.0.1`. Gateway báo cho dịch vụ phía sau biết người dùng vào bằng gì qua header `x-forwarded-proto` (`proxy.mjs` dòng 19).

## 6. HTTPS liên quan gì tới P2P của đề tài

Ba mối nối, nên nói khi thầy hỏi "HTTPS thì liên quan gì tới đề tài":

1. **Không có HTTPS thì không mở được camera.** Trình duyệt chỉ cho `getUserMedia` trên trang HTTPS hoặc `localhost`. Nhờ Gateway có HTTPS, máy khác trong mạng nội bộ mở `https://192.168.x.x:8443` là dùng được camera.
2. **HTTPS bảo vệ kết nối P2P.** Kết nối WebRTC được mã hóa bằng DTLS, và "dấu vân tay" chứng chỉ DTLS của mỗi bên nằm trong SDP. SDP đi qua kênh báo hiệu. Nếu kênh báo hiệu không mã hóa, kẻ đứng giữa có thể tráo dấu vân tay rồi nghe lén cuộc gọi. Kênh báo hiệu đi trong WSS thì không tráo được.
3. **DTLS là họ hàng của TLS.** HTTPS dùng TLS trên TCP; WebRTC dùng DTLS trên UDP. Cùng ý tưởng bắt tay và chứng chỉ, chỉ khác là DTLS phải tự xử lý mất gói và sai thứ tự.

## 7. Chứng minh trước mặt thầy

| Cách | Làm gì | Thấy gì |
|---|---|---|
| Trên giao diện | cuối trang chính, mục "HTTPS · TLSv1.3"; rê chuột vào | bộ mật mã, chứng chỉ cấp cho ai, ai ký, hạn dùng |
| Thanh địa chỉ | bấm biểu tượng ổ khóa (hoặc "Không bảo mật") → xem chứng chỉ | chuỗi: CodeMeet Local CA → localhost, các trường SAN |
| `https://localhost:8443/api/tls-info` | mở thẳng trong trình duyệt | JSON có phiên bản TLS, bộ mật mã, dấu vân tay |
| Chuyển hướng | gõ `http://localhost:8080` | trình duyệt tự nhảy sang `https://localhost:8443` |
| F12 → Network → WS | vào một phòng | kết nối `wss://localhost:8443/ws` |
| F12 → Security (Chrome) | mở thẻ Security | phiên bản TLS, trao đổi khóa, bộ mật mã |

Lệnh kiểm tra bằng dòng lệnh (đã chạy thử, cho kết quả như ghi):

```bash
# Chuỗi chứng chỉ hợp lệ khi đưa CA của dự án vào: trả về JSON tình trạng dịch vụ
curl --ssl-no-revoke --cacert certs/ca.crt https://localhost:8443/api/health

# Không đưa CA: bị từ chối với lỗi "chuỗi chứng chỉ do một bên không được tin cấp"
curl --ssl-no-revoke https://localhost:8443/api/health

# HTTP cũ: nhận 301 và địa chỉ https
curl -I http://localhost:8080/login

# Ép dùng TLS 1.1: bị từ chối
curl -k --tls-max 1.1 https://localhost:8443/api/health
```

(`--ssl-no-revoke`: curl trên Windows mặc định hỏi danh sách thu hồi chứng chỉ; CA tự tạo không có danh sách đó nên phải bỏ bước này.)

Muốn cho thầy xem gói tin: mở Wireshark, bắt trên card "Adapter for loopback traffic capture", lọc `tcp.port == 8443`. Sẽ thấy `Client Hello`, `Server Hello`, rồi toàn `Application Data` đã mã hóa. So với bắt ở cổng 4001 (HTTP nội bộ) thì đọc được nguyên văn. Phần Wireshark này chưa được thử trong lúc viết hướng dẫn.

## 8. Cách chạy và cách hết cảnh báo của trình duyệt

```powershell
npm start          # lần đầu tự tạo chứng chỉ, rồi mở https://localhost:8443
npm run cert       # tạo lại chứng chỉ máy chủ (ví dụ khi máy đổi địa chỉ IP)
```

Lần đầu mở, trình duyệt cảnh báo. Có hai cách:

- **Nhanh:** bấm "Nâng cao" → "Tiếp tục truy cập localhost". Camera vẫn dùng được.
- **Đúng bài:** cài CA vào máy. Bấm đúp file `certs\ca.crt` → Install Certificate → Current User → "Place all certificates in the following store" → chọn **Trusted Root Certification Authorities**. Khởi động lại trình duyệt, ổ khóa sẽ hiện bình thường. Đây cũng là một màn demo hay: trước khi cài thì cảnh báo, cài CA xong thì hết.

Hai vai trên một máy: `https://localhost:8443` và `https://127.0.0.1:8443`.

Tắt HTTPS (quay về HTTP cổng 8080): thêm dòng `HTTPS_PORT=0` vào file `.env`.

## 9. Giới hạn nên nói thật

- Chứng chỉ do CA tự tạo ký, chỉ hợp cho máy cá nhân và mạng nội bộ. Đưa lên Internet thì dùng chứng chỉ của CA công cộng; bản Docker của dự án để Caddy tự xin chứng chỉ Let's Encrypt, và Gateway trong Docker chạy HTTP phía sau Caddy (`docker-compose.yml` dòng 103).
- Các dịch vụ phía sau Gateway vẫn nói chuyện với nhau bằng HTTP thường. Hướng phát triển: TLS hai chiều (mỗi dịch vụ có chứng chỉ riêng) thay cho khóa nội bộ.
- Chưa có cơ chế thu hồi chứng chỉ.
