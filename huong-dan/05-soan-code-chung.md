# 05. Soạn code chung theo thời gian thực

Câu hỏi mục tiêu: **"Hai người gõ cùng lúc sao không bị loạn? Máy chủ có phân xử không?"**

## 1. Vấn đề

A gõ chữ `x` ở vị trí 5. Cùng lúc đó B xóa ký tự ở vị trí 2. Thao tác của A tới máy B **sau** khi B đã xóa, nên "vị trí 5" ở máy B không còn là chỗ A muốn nữa. Nếu cứ áp dụng theo thứ tự nhận được, hai máy sẽ ra hai nội dung khác nhau.

Cách cũ: để máy chủ quyết định thứ tự. Nhưng dự án muốn dữ liệu đi thẳng giữa hai máy, không qua máy chủ.

## 2. Giải pháp: CRDT

**CRDT** (kiểu dữ liệu sao chép không xung đột) là cấu trúc dữ liệu được thiết kế sao cho: hai máy nhận các bản cập nhật **theo thứ tự nào cũng ra cùng một kết quả**, không cần ai phân xử.

Ý tưởng đơn giản hóa: mỗi ký tự có một **mã định danh riêng** (ai gõ + số thứ tự). Thao tác "chèn" không nói "chèn vào vị trí 5" mà nói "chèn sau ký tự có mã X". Vì mã không đổi dù người khác gõ thêm hay xóa, thao tác luôn rơi đúng chỗ.

Dự án dùng thư viện **Yjs**. Bạn không cần biết thuật toán bên trong, chỉ cần nắm ba tính chất:

1. Thứ tự nhận không quan trọng.
2. Nhận trùng một bản cập nhật không sao (áp dụng lại không đổi gì).
3. Không cần máy chủ phân xử.

## 3. Trong code: `web/src/collab/collab.js`

**Dòng 27 đến 31:** tạo tài liệu và các phần của nó.

| Phần | Chứa gì |
|---|---|
| `code` (văn bản) | nội dung trình soạn thảo |
| `meta` | ngôn ngữ đang chọn |
| `marks` | các vùng code được đánh dấu |
| `chat` | tin nhắn |

Vì chat và đánh dấu cũng nằm trong tài liệu này nên chúng tự đồng bộ theo, không cần viết thêm giao thức riêng.

**Dòng 49, khi mình gõ:**

```js
doc.on('update', (update, origin) => {
  if (origin === REMOTE) return;                 // thay đổi đến từ người kia thì không gửi ngược lại
  link.sendPeer(pack(TYPE_DOC, update));         // gửi bản cập nhật cho người kia
  clearTimeout(snapshotTimer);
  snapshotTimer = setTimeout(sendSnapshot, 1500);   // ngừng gõ 1,5 giây thì lưu bản chụp lên máy chủ
});
```

**Dòng 69, khi nhận từ người kia:** hàm `handlePeerData` đọc byte đầu để biết loại gói rồi áp dụng.

**Dòng 81, hàm `syncNow`:** gửi toàn bộ trạng thái hiện có. Được gọi khi có người mới vào hoặc kênh P2P vừa mở. Gửi trùng không sao (tính chất 2).

## 4. Định dạng gói tin trên kênh P2P

Hàm `pack` (dòng 18) ghép **1 byte loại tin** vào trước nội dung:

| Byte đầu | Loại | Nội dung |
|---|---|---|
| `0` | cập nhật tài liệu | bản cập nhật Yjs (code, đánh dấu, chat, ngôn ngữ) |
| `1` | cập nhật "awareness" | tên, màu, vị trí con trỏ, vùng đang bôi đen |
| (chuỗi JSON) | trạng thái thiết bị | micro, camera, chia sẻ màn hình đang bật hay tắt |

"Awareness" là trạng thái tạm thời của mỗi người. Nó không được lưu lại, vì vị trí con trỏ của hôm qua không có ý nghĩa gì.

## 5. Dữ liệu đi đường nào

```
Máy A: gõ phím ─▶ Yjs sinh bản cập nhật ─▶ sendPeer ─┬─▶ DataChannel (UDP, đường chính) ─▶ Máy B
                                                     └─▶ WebSocket qua máy chủ (đường dự phòng)
```

Vì bản cập nhật áp dụng theo thứ tự nào cũng được, việc chuyển qua lại giữa hai đường không cần cơ chế đồng bộ nào thêm.

DataChannel được cấu hình **tin cậy và có thứ tự** (mặc định của WebRTC), nên dù tầng dưới là UDP, tầng SCTP phía trên vẫn gửi lại gói bị mất. Không mất ký tự nào.

## 6. Máy chủ giữ gì

Máy chủ **không phân xử nội dung**. Nó chỉ giữ một **bản chụp** để người vào sau hoặc tải lại trang không mất code:

- Trình duyệt gửi `{type: "snapshot", state, code, language}` sau 1,5 giây ngừng gõ (`collab.js` dòng 38).
- Room lưu vào cột `doc_state` của bảng `room.rooms` (`services/room/signaling.mjs` dòng 12).
- Khi có người vào phòng, bản chụp được gửi kèm trong tin `joined` (`services/room/ws-join.mjs` dòng 69).

## 7. Đánh dấu vùng code: `web/src/collab/marks.js`

Vị trí vùng đánh dấu được lưu dạng **vị trí tương đối** (dòng 10): bám vào ký tự chứ không phải số thứ tự. Khi ai đó gõ thêm ở phía trên, vùng đánh dấu tự trôi theo đúng đoạn code ban đầu.

## 8. Câu trả lời mẫu

> "Dạ, nội dung code là một tài liệu CRDT, em dùng thư viện Yjs. Mỗi lần gõ sinh ra một bản cập nhật nhỏ gửi thẳng sang máy kia qua DataChannel của WebRTC. CRDT bảo đảm hai máy áp dụng các bản cập nhật theo thứ tự nào cũng ra cùng một nội dung, nên không cần máy chủ phân xử. Máy chủ chỉ giữ một bản chụp để tải lại trang không mất code."
