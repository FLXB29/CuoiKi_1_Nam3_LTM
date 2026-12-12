// API GATEWAY: cửa vào duy nhất của hệ thống. Trình duyệt chỉ biết địa chỉ này.
//   proxy.mjs   chuyển tiếp HTTP và WebSocket tới các service
//   static.mjs  phục vụ giao diện web
import http from 'node:http';
import { config } from '../common/config.mjs';
import { proxyHttp, proxyUpgrade, sendJson } from './proxy.mjs';
import { serveStatic } from './static.mjs';

// Bảng định tuyến: đường dẫn bắt đầu bằng prefix thì chuyển tới target, sau khi bỏ đoạn strip.
// Ví dụ: /api/auth/login -> Auth service, đường dẫn còn lại /login.
const ROUTES = [
  { prefix: '/api/auth', target: config.urls.auth, strip: '/api/auth' },
  { prefix: '/api/problems', target: config.urls.problem, strip: '/api' },
  { prefix: '/api/rooms', target: config.urls.room, strip: '/api' },
  { prefix: '/api/ice', target: config.urls.room, strip: '/api' },
  { prefix: '/api/judge', target: config.urls.judge, strip: '/api/judge' },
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

const server = http.createServer((req, res) => {
  // Tách đường dẫn và phần tham số sau dấu "?".
  const questionMark = req.url.indexOf('?');
  const pathname = questionMark === -1 ? req.url : req.url.slice(0, questionMark);
  const query = questionMark === -1 ? '' : req.url.slice(questionMark);

  if (pathname === '/api/health') return health(res);

  if (pathname.startsWith('/api/')) {
    // Các đường dẫn nội bộ giữa các service không bao giờ được mở ra ngoài.
    if (pathname.includes('/internal')) return sendJson(res, 404, { error: 'Không tìm thấy' });
    const route = findRoute(pathname);
    if (!route) return sendJson(res, 404, { error: 'Không tìm thấy' });
    const rest = pathname.slice(route.strip.length) || '/';
    return proxyHttp(req, res, route.target, rest + query);
  }

  serveStatic(req, res, pathname);
});

// Sự kiện 'upgrade' xảy ra khi trình duyệt xin chuyển một kết nối HTTP thành WebSocket.
server.on('upgrade', (req, socket, head) => {
  const pathname = req.url.split('?')[0];
  if (pathname !== '/ws') return socket.destroy();
  proxyUpgrade(req, socket, head, config.urls.room);
});

server.listen(config.ports.gateway, () => {
  console.log(`[gateway] đang chạy ở cổng ${config.ports.gateway}`);
});
