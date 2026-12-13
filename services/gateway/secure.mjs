// Phần HTTPS của Gateway.
// HTTPS = HTTP chạy bên trong một kết nối TLS. TLS cho ba thứ:
//   bí mật    : người đứng giữa không đọc được nội dung (mã hóa)
//   toàn vẹn  : không sửa được nội dung mà không bị phát hiện
//   xác thực  : trình duyệt biết chắc đang nói chuyện với đúng máy chủ (nhờ chứng chỉ)
// Gateway là nơi "kết thúc TLS": từ trình duyệt tới Gateway là HTTPS,
// còn từ Gateway tới các service phía sau là HTTP thường trong nội bộ máy chủ.
import http from 'node:http';
import https from 'node:https';
import { config } from '../common/config.mjs';
import { loadTlsOptions, describeServerCert } from '../tls/load.mjs';

// Mở hai máy chủ:
//   cổng HTTPS (mặc định 8443): phục vụ thật
//   cổng HTTP  (mặc định 8080): chỉ trả lời "hãy sang HTTPS"
// onRequest, onUpgrade: hai hàm xử lý trong routes.mjs.
export function startSecure(onRequest, onUpgrade) {
  // https.createServer giống http.createServer, chỉ thêm khóa và chứng chỉ.
  // Mỗi kết nối mới đều phải "bắt tay TLS" xong rồi mới tới lượt onRequest chạy.
  const server = https.createServer(loadTlsOptions(), onRequest);
  server.on('upgrade', onUpgrade);
  // tlsClientError: bắt tay TLS thất bại (ví dụ trình duyệt chưa tin chứng chỉ). Bỏ qua, không làm sập máy chủ.
  server.on('tlsClientError', () => {});
  server.listen(config.httpsPort, () => {
    console.log(`[gateway] HTTPS đang chạy ở cổng ${config.httpsPort}`);
  });

  const redirect = http.createServer((req, res) => {
    // Lấy tên máy từ header Host (bỏ số cổng), rồi dựng lại địa chỉ với https và cổng HTTPS.
    let hostname = 'localhost';
    try {
      hostname = new URL('http://' + req.headers.host).hostname;
    } catch {
      // header Host hỏng: dùng localhost
    }
    // 301 = "đã chuyển hẳn": trình duyệt tự mở địa chỉ mới trong header Location.
    res.writeHead(301, { location: `https://${hostname}:${config.httpsPort}${req.url}` });
    res.end();
  });
  redirect.listen(config.ports.gateway, () => {
    console.log(`[gateway] HTTP ở cổng ${config.ports.gateway} chuyển hướng sang HTTPS`);
  });
}

// Thông tin TLS của chính kết nối đang gửi yêu cầu này. Giao diện hiển thị nó ở cuối trang chính.
export function tlsInfo(req) {
  const socket = req.socket;
  if (!socket.encrypted) return { secure: false };
  const cipher = socket.getCipher(); // bộ mật mã hai bên đã thống nhất khi bắt tay
  return {
    secure: true,
    protocol: socket.getProtocol(), // ví dụ "TLSv1.3"
    cipher: cipher.standardName || cipher.name, // ví dụ "TLS_AES_256_GCM_SHA384"
    certificate: describeServerCert(),
  };
}
