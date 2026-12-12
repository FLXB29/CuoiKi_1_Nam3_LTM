// Máy chủ báo hiệu (signaling) qua WebSocket.
// Hai trình duyệt muốn nối thẳng với nhau (P2P) thì trước hết phải trao đổi địa chỉ và thông số.
// Chúng chưa biết nhau, nên gửi các gói đó qua máy chủ này. Máy chủ chỉ chuyển tiếp, không cần hiểu nội dung.
import { WebSocketServer } from 'ws';
import { db } from './db.mjs';
import { live, broadcast } from './live.mjs';
import { joinRoom, deny } from './ws-join.mjs';

const LANG_RE = /^[a-z]{1,20}$/;

// Lưu bản chụp tài liệu để người vào sau (hoặc tải lại trang) không mất code.
function saveSnapshot(code, msg) {
  if (typeof msg.state !== 'string' || msg.state.length > 1500000) return;
  const language = LANG_RE.test(msg.language || '') ? msg.language : 'javascript';
  const text = typeof msg.code === 'string' ? msg.code.slice(0, 200000) : '';
  const state = Buffer.from(msg.state, 'base64'); // đổi chuỗi base64 về lại dạng nhị phân
  db.query(
    `UPDATE room.rooms SET doc_state = $1, final_code = $2, language = $3 WHERE code = $4 AND status = 'open'`,
    [state, text, language, code],
  ).catch((err) => console.error('[room] lưu bản chụp lỗi:', err.message));
}

// Tin nhắn từ một người đã vào phòng.
function handleMessage(ws, msg) {
  const user = ws.ctx.user;
  const code = ws.ctx.code;
  if (msg.type === 'signal' || msg.type === 'relay') {
    // signal: gói báo hiệu WebRTC (SDP, ICE candidate).
    // relay : dữ liệu code gửi vòng qua máy chủ khi kênh P2P chưa mở.
    // Cả hai đều chỉ cần chuyển nguyên vẹn cho người còn lại.
    broadcast(code, { type: msg.type, from: user.id, data: msg.data }, user.id);
  } else if (msg.type === 'snapshot') {
    saveSnapshot(code, msg);
  }
}

// Một kết nối đóng: gỡ khỏi danh sách và báo cho người còn lại.
function leave(ws) {
  if (!ws.ctx) return; // chưa kịp vào phòng
  const user = ws.ctx.user;
  const code = ws.ctx.code;
  const peers = live.get(code);
  if (!peers || peers.get(user.id) !== ws) return; // đã bị một kết nối mới thay thế
  peers.delete(user.id);
  if (peers.size === 0) live.delete(code);
  broadcast(code, { type: 'peer-left', peer: { id: user.id } });
}

function onConnection(ws) {
  ws.isAlive = true;
  ws.on('pong', () => {
    ws.isAlive = true;
  });
  // Kết nối phải gửi tin xác thực trong 8 giây, không thì bị đóng.
  const authTimer = setTimeout(() => ws.close(4003), 8000);

  ws.on('message', async (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return; // không phải JSON thì bỏ qua
    }
    if (!msg || typeof msg !== 'object') return;

    if (ws.ctx) return handleMessage(ws, msg);

    // Chưa vào phòng: tin đầu tiên bắt buộc là tin xác thực.
    if (msg.type !== 'auth' || ws.joining) return;
    ws.joining = true;
    clearTimeout(authTimer);
    try {
      await joinRoom(ws, msg);
    } catch (err) {
      console.error('[room] lỗi khi vào phòng:', err.message);
      deny(ws, 'Lỗi máy chủ, hãy thử lại');
    }
  });

  ws.on('close', () => {
    clearTimeout(authTimer);
    leave(ws);
  });
  ws.on('error', () => {});
}

// Gắn WebSocket vào máy chủ HTTP có sẵn, ở đường dẫn /ws.
export function startSignaling(server) {
  const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 2 * 1024 * 1024 });
  wss.on('connection', onConnection);

  // Phát hiện kết nối chết (rớt mạng mà không báo): cứ 30 giây gửi "ping".
  // Kết nối nào không trả "pong" trước lần ping kế tiếp thì bị đóng.
  const heartbeat = setInterval(() => {
    for (const ws of wss.clients) {
      if (!ws.isAlive) {
        ws.terminate();
        continue;
      }
      ws.isAlive = false;
      ws.ping();
    }
  }, 30000);
  heartbeat.unref();
}
