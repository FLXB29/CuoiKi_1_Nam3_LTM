// Hai hàm chuyển tiếp của gateway, tự viết bằng module http và net của Node (không dùng thư viện proxy).
import http from 'node:http';
import net from 'node:net';

export function sendJson(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(JSON.stringify(body));
}

// Chuyển tiếp một yêu cầu HTTP tới service phía sau.
// targetUrl: địa chỉ service, ví dụ http://127.0.0.1:4001. path: đường dẫn sau khi đã bỏ tiền tố /api/...
export function proxyHttp(req, res, targetUrl, path) {
  const target = new URL(targetUrl);

  // Sao chép header của yêu cầu gốc, rồi sửa vài cái.
  const headers = Object.assign({}, req.headers);
  headers.host = target.host;
  headers['x-forwarded-for'] = req.socket.remoteAddress; // để service phía sau biết địa chỉ người gọi thật
  headers['x-forwarded-proto'] = req.socket.encrypted ? 'https' : 'http'; // người dùng vào bằng HTTPS hay HTTP
  delete headers['x-internal-key']; // khóa nội bộ không bao giờ được phép đi từ ngoài vào

  const options = { hostname: target.hostname, port: target.port, method: req.method, path, headers };
  const upstream = http.request(options, (upstreamRes) => {
    // Service trả lời: chép mã trạng thái và header, rồi nối luồng dữ liệu về trình duyệt.
    res.writeHead(upstreamRes.statusCode, upstreamRes.headers);
    upstreamRes.pipe(res);
  });

  upstream.on('error', () => {
    if (res.headersSent) res.destroy();
    else sendJson(res, 502, { error: 'Dịch vụ tạm thời không phản hồi, hãy thử lại sau ít giây' });
  });
  req.on('aborted', () => upstream.destroy()); // trình duyệt hủy thì cũng hủy phía sau

  // pipe: đọc được bao nhiêu từ trình duyệt thì ghi ngay bấy nhiêu sang service (không giữ cả body trong bộ nhớ).
  req.pipe(upstream);
}

// Chuyển tiếp một kết nối WebSocket.
// WebSocket bắt đầu bằng một yêu cầu HTTP có header "Upgrade". Gateway mở một kết nối TCP tới Room service,
// gửi lại nguyên văn yêu cầu đó, rồi nối hai socket với nhau. Từ đó gateway chỉ chuyển byte qua lại.
export function proxyUpgrade(req, socket, head, targetUrl) {
  const target = new URL(targetUrl);

  const upstream = net.connect(Number(target.port), target.hostname, () => {
    // Dựng lại dòng yêu cầu và các header đúng như trình duyệt đã gửi.
    // rawHeaders là mảng phẳng: [tên1, giá trị1, tên2, giá trị2, ...]
    let text = `${req.method} ${req.url} HTTP/${req.httpVersion}\r\n`;
    for (let i = 0; i < req.rawHeaders.length; i += 2) {
      text = text + `${req.rawHeaders[i]}: ${req.rawHeaders[i + 1]}\r\n`;
    }
    upstream.write(text + '\r\n');
    if (head && head.length > 0) upstream.write(head); // phần dữ liệu đã lỡ đọc kèm theo yêu cầu

    upstream.pipe(socket);
    socket.pipe(upstream);
  });

  // Một bên đóng hoặc lỗi thì đóng luôn bên kia.
  upstream.on('error', () => socket.destroy());
  socket.on('error', () => upstream.destroy());
  upstream.on('close', () => socket.destroy());
  socket.on('close', () => upstream.destroy());
}
