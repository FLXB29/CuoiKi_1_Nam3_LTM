// Xử lý từng yêu cầu tới Gateway: định tuyến HTTP tới các service, chuyển tiếp WebSocket, phục vụ giao diện.
// File này không quan tâm kết nối là HTTP hay HTTPS. Phần đó nằm ở index.mjs và secure.mjs.
import { config } from '../common/config.mjs';
import { proxyHttp, proxyUpgrade, sendJson } from './proxy.mjs';
import { serveStatic } from './static.mjs';
import { tlsInfo } from './secure.mjs';
import { handleShare } from './share.mjs';

// Bảng định tuyến: đường dẫn bắt đầu bằng prefix thì chuyển tới target, sau khi bỏ đoạn strip.
// Ví dụ: /api/auth/login -> Auth service, đường dẫn còn lại /login.
const ROUTES = [
  { prefix: '/api/auth', target: config.urls.auth, strip: '/api/auth' },
  { prefix: '/api/problems', target: config.urls.problem, strip: '/api' },
  { prefix: '/api/rooms', target: config.urls.room, strip: '/api' },
  { prefix: '/api/ice', target: config.urls.room, strip: '/api' },
  { prefix: '/api/judge', target: config.urls.judge, strip: '/api/judge' },
  // Đường hầm RMI: lời gọi hàm từ xa của máy chấm đi qua đây trong một yêu cầu HTTPS POST.
  { prefix: '/api/rmi', target: config.rmiWorkerUrl, strip: '/api' },
];

function findRoute(pathname) {
  for (const route of ROUTES) {
    if (pathname === route.prefix || pathname.startsWith(route.prefix + '/')) return route;
  }
  return null;
}

// Hỏi từng service xem còn sống không, gộp lại thành một câu trả lời.
async function health(res) {
  const report = { gateway: { up: true } };
  for (const name of Object.keys(config.urls)) {
    const started = Date.now();
    try {
      const response = await fetch(`${config.urls[name]}/health`, { signal: AbortSignal.timeout(1500) });
      report[name] = { up: response.ok, ms: Date.now() - started };
    } catch {
      report[name] = { up: false };
    }
  }
  sendJson(res, 200, report);
}

export function handleRequest(req, res) {
  // Tách đường dẫn và phần tham số sau dấu "?".
  const questionMark = req.url.indexOf('?');
  const pathname = questionMark === -1 ? req.url : req.url.slice(0, questionMark);
  const query = questionMark === -1 ? '' : req.url.slice(questionMark);

  // req.socket.encrypted là true khi kết nối này đi qua TLS (tức là HTTPS).
  if (req.socket.encrypted) {
    // HSTS: dặn trình duyệt trong 1 năm tới chỉ được vào trang này bằng HTTPS, kể cả khi người dùng gõ http://
    res.setHeader('strict-transport-security', 'max-age=31536000');
  }

  if (pathname === '/api/health') return health(res);
  if (pathname === '/api/tls-info') return sendJson(res, 200, tlsInfo(req));
  if (pathname === '/api/share') return handleShare(req, res);

  if (pathname.startsWith('/api/')) {
    // Các đường dẫn nội bộ giữa các service không bao giờ được mở ra ngoài.
    if (pathname.includes('/internal')) return sendJson(res, 404, { error: 'Không tìm thấy' });
    const route = findRoute(pathname);
    if (!route) return sendJson(res, 404, { error: 'Không tìm thấy' });
    const rest = pathname.slice(route.strip.length) || '/';
    return proxyHttp(req, res, route.target, rest + query);
  }

  serveStatic(req, res, pathname);
}

// Sự kiện 'upgrade' xảy ra khi trình duyệt xin chuyển một kết nối HTTP thành WebSocket.
// Với HTTPS, WebSocket này là "wss": dữ liệu báo hiệu cũng được TLS mã hóa.
export function handleUpgrade(req, socket, head) {
  const pathname = req.url.split('?')[0];
  if (pathname !== '/ws') return socket.destroy();
  proxyUpgrade(req, socket, head, config.urls.room);
}
