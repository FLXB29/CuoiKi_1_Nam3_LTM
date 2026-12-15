// ROOM SERVICE: quản lý phòng phỏng vấn (REST) và làm máy chủ báo hiệu WebRTC (WebSocket).
// Video, âm thanh và code đi thẳng giữa hai trình duyệt. Service này chỉ giúp hai bên tìm thấy nhau.
//   db.mjs             bảng dữ liệu và hàm đọc phòng
//   live.mjs           ai đang trực tuyến, gửi tin cho cả phòng
//   routes-rooms.mjs   tạo phòng, xem phòng
//   routes-manage.mjs  đổi đề, kết thúc, xóa
//   routes-exec.mjs    chạy thử, nộp bài
//   signaling.mjs      WebSocket báo hiệu (ws-join.mjs xử lý bước vào phòng)
import crypto from 'node:crypto';
import { config, requireSecrets } from '../common/config.mjs';
import { createApp, listen } from '../common/http.mjs';
import { requireAuth } from '../common/auth.mjs';
import { registerRoomRoutes } from './routes-rooms.mjs';
import { registerManageRoutes } from './routes-manage.mjs';
import { registerExecRoutes } from './routes-exec.mjs';
import { startSignaling } from './signaling.mjs';

requireSecrets('jwtSecret');

const app = createApp('room');

// Danh sách máy chủ ICE cho trình duyệt:
//   STUN giúp trình duyệt biết địa chỉ công khai của mình (để nối thẳng qua NAT).
//   TURN chuyển tiếp dữ liệu khi hai máy không nối thẳng được.
// Có hai kiểu đăng nhập TURN, tùy máy chủ TURN lấy ở đâu:
//   1. Dịch vụ TURN thuê ngoài (ví dụ Open Relay): họ cấp sẵn một tên đăng nhập và mật khẩu cố định
//      (TURN_USERNAME, TURN_PASSWORD trong .env).
//   2. coturn tự cài (bản Docker): mật khẩu dùng tạm, hết hạn sau 6 giờ, tính bằng HMAC theo cách của coturn:
//      tên đăng nhập = "thời điểm hết hạn:id người dùng", mật khẩu = HMAC-SHA1(khóa bí mật, tên đăng nhập).
app.get('/ice', requireAuth, (req, res) => {
  const iceServers = [];
  if (config.stunUrls.length > 0) iceServers.push({ urls: config.stunUrls });

  if (config.turnUrls.length > 0 && config.turnUsername && config.turnPassword) {
    iceServers.push({ urls: config.turnUrls, username: config.turnUsername, credential: config.turnPassword });
  } else if (config.turnUrls.length > 0 && config.turnSecret) {
    const expiresAt = Math.floor(Date.now() / 1000) + 6 * 3600;
    const username = `${expiresAt}:${req.user.id}`;
    const credential = crypto.createHmac('sha1', config.turnSecret).update(username).digest('base64');
    iceServers.push({ urls: config.turnUrls, username, credential });
  }
  res.json({ iceServers });
});

registerRoomRoutes(app);
registerManageRoutes(app);
registerExecRoutes(app);

const server = listen(app, 'room', config.ports.room);
startSignaling(server);
