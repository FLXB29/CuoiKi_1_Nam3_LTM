// Xử lý tin nhắn đầu tiên của một kết nối WebSocket: xác thực và cho vào phòng.
import { verifyToken } from '../common/auth.mjs';
import { db, COLS, view } from './db.mjs';
import { live, send, broadcast, broadcastRoom } from './live.mjs';

// Từ chối: gửi lý do rồi đóng kết nối với mã 4003 (trình duyệt sẽ không tự nối lại).
export function deny(ws, message) {
  send(ws, { type: 'error', fatal: true, message });
  ws.close(4003);
}

// Phòng chỉ có 2 người: chủ phòng và người đầu tiên vào bằng link.
// Trả về dòng phòng (đã cập nhật) nếu người này được vào, hoặc null nếu phòng đã đủ người.
async function claimSeat(row, user) {
  if (row.owner_id === user.id || row.guest_id === user.id) return row;

  // Điều kiện "guest_id IS NULL" nằm ngay trong câu UPDATE: nếu hai người vào cùng một lúc,
  // database chỉ cho đúng một người cập nhật thành công.
  const claimed = await db.query(
    `UPDATE room.rooms SET guest_id = $1, guest_name = $2
      WHERE id = $3 AND guest_id IS NULL RETURNING ${COLS}, doc_state`,
    [user.id, user.name, row.id],
  );
  if (claimed.rowCount === 0) return null;
  broadcastRoom('room-updated', claimed.rows[0]);
  return claimed.rows[0];
}

// msg = { type: 'auth', token, room }
export async function joinRoom(ws, msg) {
  const user = verifyToken(String(msg.token || ''));
  if (!user) return deny(ws, 'Phiên đăng nhập đã hết hạn, hãy đăng nhập lại');

  const code = String(msg.room || '').toUpperCase();
  const result = await db.query(`SELECT ${COLS}, doc_state FROM room.rooms WHERE code = $1`, [code]);
  let row = result.rows[0];
  if (!row) return deny(ws, 'Phòng không tồn tại');
  if (row.status !== 'open') return deny(ws, 'Buổi phỏng vấn đã kết thúc');

  row = await claimSeat(row, user);
  if (!row) return deny(ws, 'Phòng đã đủ 2 người');
  if (ws.readyState !== ws.OPEN) return; // người dùng đã đóng tab trong lúc chờ database

  let peers = live.get(code);
  if (!peers) {
    peers = new Map();
    live.set(code, peers);
  }

  // Cùng một tài khoản mở phòng ở tab khác: ngắt tab cũ (mã 4001 = "bị thay thế").
  const oldSocket = peers.get(user.id);
  if (oldSocket) {
    broadcast(code, { type: 'peer-left', peer: { id: user.id } }, user.id);
    oldSocket.close(4001);
  }

  const role = row.owner_id === user.id ? 'interviewer' : 'candidate';
  const me = { id: user.id, name: user.name, role };
  ws.ctx = { user: me, code }; // ghi nhớ kết nối này là của ai, ở phòng nào
  peers.set(user.id, ws);

  // Danh sách những người khác đang có mặt.
  const others = [];
  for (const socket of peers.values()) {
    if (socket !== ws) others.push(socket.ctx.user);
  }

  send(ws, {
    type: 'joined',
    you: me,
    peers: others,
    room: view(row, user.id),
    // Bản chụp tài liệu lưu dạng nhị phân, gửi qua JSON phải đổi sang chuỗi base64.
    docState: row.doc_state ? row.doc_state.toString('base64') : null,
  });
  broadcast(code, { type: 'peer-joined', peer: me }, user.id);
}
