// "Chia sẻ ra Internet": mở một đường hầm công khai tạm thời để người ở mạng khác vào được ứng dụng đang chạy trên máy này.
// Gateway khởi động chương trình cloudflared; chương trình đó nối ra máy chủ của Cloudflare và in ra một địa chỉ
// dạng https://ten-ngau-nhien.trycloudflare.com. Ai mở địa chỉ đó sẽ được chuyển tiếp về Gateway của máy này.
//
//   GET    /api/share   xem trạng thái   -> { running, url, error }
//   POST   /api/share   bật chia sẻ      (chỉ người phỏng vấn)
//   DELETE /api/share   tắt chia sẻ      (chỉ người phỏng vấn)
// Cả ba chỉ nhận yêu cầu gửi từ CHÍNH MÁY NÀY: người ở xa không được tự bật hay tắt đường hầm.
import { spawn } from 'node:child_process';
import { config } from '../common/config.mjs';
import { verifyToken } from '../common/auth.mjs';
import { sendJson } from './proxy.mjs';

let child = null; // tiến trình cloudflared đang chạy, hoặc null
let url = ''; // địa chỉ công khai, có sau khi đường hầm mở xong
let error = '';

function start() {
  if (child) return;
  url = '';
  error = '';
  // Địa chỉ của chính Gateway mà đường hầm sẽ chuyển tiếp vào.
  const secure = config.httpsPort > 0;
  const target = secure ? `https://localhost:${config.httpsPort}` : `http://localhost:${config.ports.gateway}`;
  const args = ['tunnel', '--url', target];
  // Chứng chỉ của Gateway do CA tự tạo ký nên cloudflared không tin; đoạn nối này nằm trong máy nên bỏ qua kiểm tra.
  if (secure) args.push('--no-tls-verify');

  const started = spawn(config.shareCommand, args, { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
  child = started;
  // cloudflared in nhật ký ra stderr. Tìm trong đó địa chỉ công khai được cấp.
  const onOutput = (chunk) => {
    const found = /https:\/\/[a-z0-9-]+\.trycloudflare\.com/.exec(String(chunk));
    if (found) url = found[0];
  };
  started.stdout.on('data', onOutput);
  started.stderr.on('data', onOutput);
  started.on('error', () => {
    error = 'Không chạy được cloudflared. Hãy cài cloudflared và thêm vào PATH.';
    if (child === started) child = null;
  });
  started.on('exit', () => {
    if (child !== started) return;
    if (!url && !error) error = 'cloudflared đã dừng trước khi mở được đường hầm.';
    child = null;
    url = '';
  });
}

function stop() {
  if (child) child.kill();
}
process.on('exit', stop); // Gateway thoát thì đóng đường hầm theo

// Yêu cầu có được gửi từ chính máy này không.
function isLocalRequest(req) {
  const ip = req.socket.remoteAddress || '';
  const loopback = ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1';
  // Yêu cầu đi qua đường hầm cũng tới từ 127.0.0.1 (vì cloudflared chạy trên máy này),
  // nhưng nó mang header của Cloudflare và tên máy trong header Host không phải localhost.
  const viaTunnel = Boolean(req.headers['cf-connecting-ip'] || req.headers['cf-ray'] || req.headers['x-forwarded-for']);
  let hostname = '';
  try {
    hostname = new URL('http://' + req.headers.host).hostname;
  } catch {
    // header Host hỏng: coi như không phải máy này
  }
  const localName = hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]';
  return loopback && localName && !viaTunnel;
}

export function handleShare(req, res) {
  if (!isLocalRequest(req)) return sendJson(res, 403, { error: 'Chỉ dùng được trên máy đang chạy máy chủ' });

  const header = req.headers.authorization || '';
  const user = verifyToken(header.startsWith('Bearer ') ? header.slice(7) : '');
  if (!user) return sendJson(res, 401, { error: 'Bạn cần đăng nhập' });

  if (req.method === 'POST' || req.method === 'DELETE') {
    if (user.role !== 'interviewer') return sendJson(res, 403, { error: 'Chỉ người phỏng vấn mới bật, tắt được chia sẻ' });
    if (req.method === 'POST') start();
    else stop();
  }
  sendJson(res, 200, { running: Boolean(child), url, error });
}
