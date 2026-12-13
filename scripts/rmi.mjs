// Biên dịch phần Java (thư mục rmi/) rồi khởi động máy chấm con.
//   npm run rmi           biên dịch và chạy máy chấm con (để cửa sổ này mở trong lúc dùng)
//   npm run rmi:build     chỉ biên dịch
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCES = path.join(ROOT, 'rmi', 'src', 'codemeet', 'rmi');
const CLASSES = path.join(ROOT, 'rmi', 'out');

// Danh sách đầy đủ các file .java cần biên dịch.
const files = [];
for (const name of fs.readdirSync(SOURCES)) {
  if (name.endsWith('.java')) files.push(path.join(SOURCES, name));
}

console.log(`Đang biên dịch ${files.length} file Java…`);
// javac -d <thư mục>: đặt các file .class vào thư mục đó, theo đúng cấu trúc package.
const compiled = spawnSync('javac', ['-encoding', 'UTF-8', '-d', CLASSES, ...files], { stdio: 'inherit' });
if (compiled.error) {
  console.error('Không chạy được javac. Hãy cài JDK (bản 17 trở lên) và thêm vào PATH.');
  process.exit(1);
}
if (compiled.status !== 0) process.exit(compiled.status || 1);
console.log('Biên dịch xong: rmi/out');

if (process.argv.includes('--build-only')) process.exit(0);

// Chạy máy chấm con. cwd là gốc dự án để nó đọc được file .env.
const worker = spawn('java', ['-Dfile.encoding=UTF-8', '-cp', CLASSES, 'codemeet.rmi.WorkerMain'], { cwd: ROOT, stdio: 'inherit' });
worker.on('exit', (code) => process.exit(code || 0));
process.on('SIGINT', () => worker.kill());
