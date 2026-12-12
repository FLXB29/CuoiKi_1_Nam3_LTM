// Cấu hình dùng chung: đọc file .env ở thư mục gốc (nếu có) rồi lấy giá trị từ biến môi trường.
// Biến môi trường có sẵn luôn được ưu tiên hơn .env (Docker Compose dựa vào điều này).
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

const envFile = path.join(ROOT, '.env');
if (existsSync(envFile)) process.loadEnvFile(envFile);

const env = (key, fallback) => process.env[key] || fallback;
const list = (value) => value.split(',').map((s) => s.trim()).filter(Boolean);

export const config = {
  jwtSecret: env('JWT_SECRET', ''),
  internalKey: env('INTERNAL_KEY', ''),
  ports: {
    gateway: Number(env('GATEWAY_PORT', 8080)),
    auth: Number(env('AUTH_PORT', 4001)),
    room: Number(env('ROOM_PORT', 4002)),
    problem: Number(env('PROBLEM_PORT', 4003)),
    judge: Number(env('JUDGE_PORT', 4004)),
  },
  // Địa chỉ để các service gọi nhau. Chạy ở máy thì là 127.0.0.1, trong Docker là tên container.
  urls: {
    auth: env('AUTH_URL', 'http://127.0.0.1:4001'),
    room: env('ROOM_URL', 'http://127.0.0.1:4002'),
    problem: env('PROBLEM_URL', 'http://127.0.0.1:4003'),
    judge: env('JUDGE_URL', 'http://127.0.0.1:4004'),
  },
  stunUrls: list(env('STUN_URLS', 'stun:stun.l.google.com:19302')),
  turnUrls: list(env('TURN_URLS', '')),
  turnSecret: env('TURN_SECRET', ''),
  // Mã ứng dụng lấy từ Google Cloud Console. Để trống thì nút "Đăng nhập bằng Google" không hiện.
  googleClientId: env('GOOGLE_CLIENT_ID', ''),
};

export function requireSecrets(...names) {
  const missing = names.filter((n) => !config[n]);
  if (missing.length) {
    console.error(`Thiếu cấu hình bắt buộc: ${missing.join(', ')}. Hãy chạy "npm run dev" một lần để tạo file .env.`);
    process.exit(1);
  }
}
