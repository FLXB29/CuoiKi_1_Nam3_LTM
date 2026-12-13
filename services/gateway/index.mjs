// API GATEWAY: cửa vào duy nhất của hệ thống. Trình duyệt chỉ biết địa chỉ này.
//   routes.mjs  định tuyến từng yêu cầu tới đúng service
//   proxy.mjs   chuyển tiếp HTTP và WebSocket tới các service
//   static.mjs  phục vụ giao diện web
//   secure.mjs  máy chủ HTTPS (TLS) và chuyển hướng HTTP sang HTTPS
import http from 'node:http';
import { config } from '../common/config.mjs';
import { handleRequest, handleUpgrade } from './routes.mjs';
import { startSecure } from './secure.mjs';

if (config.httpsPort > 0) {
  // Chế độ thường dùng: Gateway tự phục vụ HTTPS.
  startSecure(handleRequest, handleUpgrade);
} else {
  // HTTPS_PORT=0: chỉ chạy HTTP. Dùng khi đã có một máy chủ khác lo HTTPS ở phía trước
  // (bản Docker có Caddy), hoặc khi sửa giao diện bằng "npm run dev".
  const server = http.createServer(handleRequest);
  server.on('upgrade', handleUpgrade);
  server.listen(config.ports.gateway, () => {
    console.log(`[gateway] đang chạy ở cổng ${config.ports.gateway} (HTTP)`);
  });
}
