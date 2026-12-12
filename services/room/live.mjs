// Trạng thái trực tuyến: ai đang mở kết nối WebSocket trong phòng nào.
// Dữ liệu này chỉ nằm trong bộ nhớ, vì kết nối mạng không lưu vào database được.
import { view } from './db.mjs';

// mã phòng -> Map(userId -> WebSocket của người đó)
export const live = new Map();

// Gửi một tin nhắn (object) cho một kết nối, dưới dạng chuỗi JSON.
export function send(ws, message) {
  // readyState OPEN nghĩa là kết nối đang mở. Gửi vào kết nối đã đóng sẽ gây lỗi.
  if (ws.readyState === ws.OPEN) ws.send(JSON.stringify(message));
}

// Gửi cho mọi người trong phòng, trừ người có id là exceptUserId (nếu có).
export function broadcast(code, message, exceptUserId) {
  const peers = live.get(code);
  if (!peers) return;
  for (const [userId, ws] of peers) {
    if (userId !== exceptUserId) send(ws, message);
  }
}

// Gửi thông tin phòng mới nhất. Mỗi người nhận bản phù hợp với quyền của mình (xem view()).
export function broadcastRoom(type, row) {
  const peers = live.get(row.code);
  if (!peers) return;
  for (const [userId, ws] of peers) {
    send(ws, { type, room: view(row, userId) });
  }
}

// Số người đang trực tuyến trong phòng.
export function onlineCount(code) {
  const peers = live.get(code);
  return peers ? peers.size : 0;
}
