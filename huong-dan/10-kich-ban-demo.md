# 10. Kịch bản demo

Mục tiêu: trong khoảng 7 phút cho thầy thấy đủ các chức năng, và **chứng minh được P2P, UDP, SOA** bằng thứ thầy tự nhìn thấy.

## Chuẩn bị trước buổi

1. PostgreSQL đang chạy. Mở PowerShell tại thư mục dự án, gõ `npm start`, đợi dòng "Mở trình duyệt tại…".
2. Mở `https://localhost:8443/api/health`: cả 5 mục phải là `"up": true`. Lần đầu trình duyệt cảnh báo chứng chỉ: bấm "Nâng cao" rồi "Tiếp tục truy cập", hoặc cài CA trước theo `11-https.md` mục 8.
3. Mở sẵn hai cửa sổ trình duyệt đặt cạnh nhau:
   - cửa sổ trái: `https://localhost:8443`, đăng nhập tài khoản **người phỏng vấn**;
   - cửa sổ phải: `https://127.0.0.1:8443`, đăng nhập tài khoản **ứng viên**.
4. Mở thêm một tab `chrome://webrtc-internals` (Brave: `brave://webrtc-internals`).
5. Mở sẵn trình soạn code ở các file: `scripts/run.mjs`, `services/common/call.mjs`, `services/gateway/proxy.mjs`, `web/src/rtc/peer.js`.
6. Chuẩn bị sẵn lời giải đề "Hai số có tổng bằng K" để dán (xem cuối file).

Nếu demo trên một máy, cả hai cửa sổ dùng chung camera và micro: tắt tiếng loa để không bị hú.

## Trình tự

| Bước | Làm gì | Nói gì |
|---|---|---|
| 1 | Cửa sổ trái: chỉ dòng "Tình trạng dịch vụ" cuối trang chính, rê chuột vào mục "HTTPS · TLSv1.3" | "Hệ thống gồm 5 dịch vụ độc lập. Kết nối tới Gateway là HTTPS, đang dùng TLS 1.3." |
| 2 | Tạo buổi phỏng vấn, chọn đề "Hai số có tổng bằng K", bấm "Tạo phòng" | "Dịch vụ Room hỏi dịch vụ Problem xem đề có tồn tại không rồi mới tạo phòng." |
| 3 | Bấm vào mã phòng để sao chép link, dán sang cửa sổ phải | "Ứng viên vào bằng link. Phòng chỉ nhận đúng một ứng viên." |
| 4 | Đợi dòng "Đã kết nối trực tiếp (P2P)" ở thanh trên | "Hai máy vừa trao đổi SDP và ICE candidate qua WebSocket, giờ đã nối thẳng." |
| 5 | Chỉ bảng "Thông số đường truyền" ở cột phải | "Đường truyền trực tiếp, giao thức UDP, số liệu lấy từ getStats của trình duyệt." |
| 6 | Cửa sổ phải: dán lời giải. Chỉ con trỏ có tên ở cửa sổ trái | "Mỗi lần gõ là một bản cập nhật CRDT gửi qua DataChannel." |
| 7 | Cửa sổ trái: bôi đen một dòng, bấm "Đánh dấu", nhập câu hỏi | "Vùng đánh dấu bám theo ký tự nên gõ thêm phía trên nó vẫn đúng chỗ." |
| 8 | Nhắn một tin ở tab Chat | "Chat cũng nằm trong tài liệu dùng chung nên tự đồng bộ." |
| 9 | Cửa sổ phải: bấm "Nộp bài" | "Yêu cầu đi qua ba dịch vụ: Room, Judge, Problem. Có 2 test ví dụ và 3 test ẩn." |
| 10 | **Tắt máy chủ:** sang PowerShell bấm Ctrl+C | "Bây giờ em tắt toàn bộ máy chủ." |
| 11 | Quay lại hai cửa sổ: video vẫn chạy, gõ thêm một dòng code | "Video và code vẫn chạy vì chúng không đi qua máy chủ. Đây là P2P." |
| 12 | Gõ lại `npm start`, đợi thanh trên hết báo mất kết nối | "Trình duyệt tự nối lại kênh báo hiệu." |
| 13 | Cửa sổ trái: bấm "Kết thúc", chấm điểm, ghi nhận xét | "Code cuối cùng và lịch sử nộp bài được lưu để xem lại." |

Bước 10 và 11 là điểm nhấn. Đã thử ngày 12/12/2026: sau khi tắt máy chủ, video vẫn phát khoảng 510 kbps và chữ gõ thêm vẫn sang máy kia. Lưu ý trong lúc máy chủ tắt thì **không** bấm "Chạy thử" hay "Nộp bài" (hai việc này cần máy chủ).

Bước 12 chưa được thử tự động; hãy tự thử trước buổi bảo vệ. Nếu thấy không ổn thì dừng demo phần tắt máy chủ ở bước 11 và bỏ qua bước 12, 13 (hoặc làm bước 13 trước bước 10).

## Chứng minh từng ý khi thầy hỏi lại

**"Sao biết là UDP?"**
Mở tab `chrome://webrtc-internals`, tìm mục `candidate-pair` đang được chọn: thấy `protocol: udp` và loại candidate. Đây là trang của trình duyệt, không phải do em viết.

**"Sao biết là 5 dịch vụ riêng?"**
Mở Task Manager, thẻ Details, sắp theo tên: có nhiều `node.exe`. Hoặc mở `scripts/run.mjs` dòng 80.

**"Thử tắt một dịch vụ xem."**
Chạy từng dịch vụ ở cửa sổ riêng sẽ dễ tắt riêng lẻ hơn. Trong thư mục `services`, mở 5 cửa sổ PowerShell và gõ lần lượt `node auth/index.mjs`, `node problem/index.mjs`, `node judge/index.mjs`, `node room/index.mjs`, `node gateway/index.mjs`. Tắt cửa sổ của Judge: trang chính báo Judge màu đỏ, bấm "Chạy thử" nhận thông báo dịch vụ không phản hồi, còn phòng và video vẫn dùng được. (Cách chạy riêng này chưa được thử trong lúc viết hướng dẫn; hãy thử trước.)

**"Cho xem gói tin báo hiệu."**
Bấm F12, thẻ Network, lọc WS, chọn kết nối `ws`, thẻ Messages: thấy các tin `auth`, `joined`, `signal`.

## Nếu có sự cố

| Hiện tượng | Xử lý |
|---|---|
| `npm start` báo không kết nối được PostgreSQL | mở Services của Windows, khởi động `postgresql-x64-18` |
| Trang báo "Chưa build giao diện" | chạy `npm run build` rồi tải lại |
| Không thấy camera | kiểm tra đã cho phép camera; hai cửa sổ trên một máy vẫn dùng chung camera được |
| C++ báo lỗi không chạy được | do Smart App Control chặn file `.exe` vừa biên dịch; demo bằng JavaScript hoặc Python |
| Thanh trên báo "Không nối được P2P" | tải lại cả hai cửa sổ; kiểm tra tường lửa không chặn UDP |

## Lời giải mẫu để dán (JavaScript)

```js
// Đọc toàn bộ dữ liệu vào từ stdin, in kết quả ra stdout.
const lines = require('fs').readFileSync(0, 'utf8').replace(/\r/g, '').split('\n');

function solve(lines) {
  const [n, k] = lines[0].split(' ').map(Number);
  const a = lines[1].split(' ').map(Number);
  const seen = new Map(); // giá trị -> chỉ số đã gặp
  for (let j = 0; j < n; j++) {
    if (seen.has(k - a[j])) return seen.get(k - a[j]) + ' ' + j;
    seen.set(a[j], j);
  }
  return '';
}

console.log(solve(lines));
```

Lời giải này đã được chấm đạt 5/5 test trên máy này.
