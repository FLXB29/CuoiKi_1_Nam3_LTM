// Chạy toàn bộ hệ thống trên máy cá nhân: 5 service, mỗi service là một tiến trình riêng.
//   npm start      -> build giao diện (nếu chưa có) rồi mở http://localhost:8080
//   npm run dev    -> thêm máy chủ Vite ở http://localhost:5173, sửa code giao diện là thấy ngay
import { spawn, spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEV = process.argv.includes('--dev');
const envFile = path.join(ROOT, '.env');

// Lần chạy đầu: tạo .env với khóa bí mật ngẫu nhiên.
if (!fs.existsSync(envFile)) {
  const secret = () => crypto.randomBytes(32).toString('hex');
  const template = fs.readFileSync(path.join(ROOT, '.env.example'), 'utf8');
  fs.writeFileSync(
    envFile,
    template.replace('JWT_SECRET=', `JWT_SECRET=${secret()}`).replace('INTERNAL_KEY=', `INTERNAL_KEY=${secret()}`),
  );
  console.log('Đã tạo file .env với khóa bí mật mới.');
}
process.loadEnvFile(envFile);
if (!process.env.PGPASSWORD) {
  console.error('\nChưa có mật khẩu PostgreSQL. Mở file .env, điền mật khẩu vào dòng PGPASSWORD= rồi chạy lại.\n');
  process.exit(1);
}

for (const dir of ['services', 'web']) {
  if (!fs.existsSync(path.join(ROOT, dir, 'node_modules'))) {
    console.error(`\nChưa cài thư viện cho thư mục ${dir}. Chạy "npm run setup" trước.\n`);
    process.exit(1);
  }
}

// Khi sửa giao diện (--dev), máy chủ Vite gọi gateway bằng HTTP nên tắt HTTPS của gateway.
if (DEV) process.env.HTTPS_PORT = '0';
const httpsPort = Number(process.env.HTTPS_PORT || 8443);
// Lần chạy đầu: tạo chứng chỉ cho HTTPS (xem services/tls/make-cert.mjs).
if (httpsPort > 0 && !fs.existsSync(path.join(ROOT, 'certs', 'server.crt'))) {
  console.log('Đang tạo chứng chỉ HTTPS (chỉ lần đầu)…');
  const made = spawnSync(process.execPath, ['tls/make-cert.mjs'], { cwd: path.join(ROOT, 'services'), stdio: 'inherit' });
  if (made.status !== 0) process.exit(made.status || 1);
}

const vite = path.join(ROOT, 'web', 'node_modules', 'vite', 'bin', 'vite.js');
if (!DEV && !fs.existsSync(path.join(ROOT, 'web', 'dist', 'index.html'))) {
  console.log('Đang build giao diện web (chỉ lần đầu)…');
  const r = spawnSync(process.execPath, [vite, 'build'], { cwd: path.join(ROOT, 'web'), stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status || 1);
}

const COLORS = { auth: 36, problem: 35, judge: 33, room: 32, gateway: 34, web: 90 };
const children = [];
let stopping = false;

function start(name, args, cwd) {
  const child = spawn(process.execPath, args, { cwd, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
  const tag = `\x1b[${COLORS[name]}m${name.padEnd(8)}\x1b[0m`;
  const pipe = (stream, out) => {
    let buffer = '';
    stream.setEncoding('utf8').on('data', (chunk) => {
      buffer += chunk;
      const lines = buffer.split('\n');
      buffer = lines.pop();
      for (const line of lines) if (line.trim()) out.write(`${tag} ${line}\n`);
    });
  };
  pipe(child.stdout, process.stdout);
  pipe(child.stderr, process.stderr);
  child.on('exit', (code) => {
    if (stopping) return;
    console.error(`\n${name} đã dừng (mã ${code}). Tắt các service còn lại.`);
    stop(1);
  });
  children.push(child);
}

function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  for (const c of children) {
    // Windows: taskkill /T dừng cả tiến trình con cháu (ví dụ cloudflared do gateway mở). Hệ khác: kill là đủ.
    if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(c.pid), '/T', '/F'], { stdio: 'ignore' });
    else c.kill();
  }
  setTimeout(() => process.exit(code), 300);
}
process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));

const services = path.join(ROOT, 'services');
for (const name of ['auth', 'problem', 'judge', 'room', 'gateway']) start(name, [`${name}/index.mjs`], services);
if (DEV) start('web', [vite], path.join(ROOT, 'web'));

let address = `http://localhost:${process.env.GATEWAY_PORT || 8080}`;
if (DEV) address = 'http://localhost:5173';
else if (httpsPort > 0) address = `https://localhost:${httpsPort}`;
setTimeout(() => {
  if (!stopping) console.log(`\nMở trình duyệt tại: ${address}   (Ctrl+C để dừng)\n`);
}, 2500);
