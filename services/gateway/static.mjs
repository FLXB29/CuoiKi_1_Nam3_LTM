// Phục vụ giao diện web đã build (thư mục web/dist).
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from '../common/config.mjs';
import { sendJson } from './proxy.mjs';

const DIST = path.join(ROOT, 'web', 'dist');

// Đuôi file -> kiểu nội dung, để trình duyệt biết cách xử lý.
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
};

export function serveStatic(req, res, pathname) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return sendJson(res, 405, { error: 'Phương thức không được hỗ trợ' });
  }

  let relative;
  try {
    relative = decodeURIComponent(pathname); // đổi %20 thành dấu cách, v.v.
  } catch {
    return sendJson(res, 400, { error: 'Đường dẫn không hợp lệ' });
  }

  let file = path.join(DIST, relative);
  // Chặn kiểu đường dẫn "/../../file-bi-mat" hòng đọc file ngoài thư mục giao diện.
  if (!file.startsWith(DIST)) return sendJson(res, 403, { error: 'Không được phép' });

  // Đường dẫn không có đuôi file (ví dụ /room/ABC) là một trang của ứng dụng:
  // trả index.html, phần JavaScript trong trình duyệt sẽ tự hiển thị đúng trang.
  if (path.extname(file) === '') file = path.join(DIST, 'index.html');

  fs.stat(file, (err, stat) => {
    if (err || !stat.isFile()) {
      if (path.basename(file) === 'index.html') {
        res.writeHead(503, { 'content-type': 'text/plain; charset=utf-8' });
        return res.end('Chưa build giao diện. Hãy chạy "npm run build" rồi tải lại trang.');
      }
      return sendJson(res, 404, { error: 'Không tìm thấy' });
    }

    // File trong /assets có mã băm trong tên (đổi nội dung là đổi tên) nên cho trình duyệt lưu lâu dài.
    const longCache = relative.startsWith('/assets/');
    res.writeHead(200, {
      'content-type': MIME[path.extname(file)] || 'application/octet-stream',
      'content-length': stat.size,
      'cache-control': longCache ? 'public, max-age=31536000, immutable' : 'no-cache',
      'x-content-type-options': 'nosniff',
    });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res); // đọc file theo từng khúc và gửi dần
  });
}
