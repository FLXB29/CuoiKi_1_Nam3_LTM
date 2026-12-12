// Đọc cấu hình của ứng dụng desktop: địa chỉ máy chủ CodeMeet và tên hồ sơ người dùng.
// Thứ tự ưu tiên của địa chỉ máy chủ:
//   1. tham số dòng lệnh   --server=http://192.168.1.10:8080
//   2. file config.json    (nằm cạnh file .exe, hoặc trong thư mục desktop)
//   3. mặc định            http://localhost:8080
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Thư mục chứa file này. Trong module kiểu "import" không có sẵn biến __dirname nên phải tự tính.
const HERE = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_URL = 'http://localhost:8080';

// Tìm tham số dạng --ten=giatri trong dòng lệnh. Không có thì trả về chuỗi rỗng.
function readArgument(name) {
  const prefix = '--' + name + '=';
  for (const arg of process.argv) {
    if (arg.startsWith(prefix)) return arg.slice(prefix.length);
  }
  return '';
}

// Đọc serverUrl từ một file config.json. File không có hoặc viết sai thì trả về chuỗi rỗng.
function readServerUrlFrom(file) {
  try {
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (typeof data.serverUrl === 'string') return data.serverUrl.trim();
  } catch {
    // không có file hoặc JSON hỏng: bỏ qua, dùng nguồn khác
  }
  return '';
}

// Kiểm tra địa chỉ có đúng dạng http://... hoặc https://... không. Trả về dạng chuẩn hoặc chuỗi rỗng.
function cleanUrl(text) {
  try {
    const url = new URL(text);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return '';
    return url.origin; // origin = giao thức + tên máy + cổng, ví dụ "http://localhost:8080"
  } catch {
    return '';
  }
}

// Trả về { serverUrl, profile }.
export function loadConfig() {
  // process.execPath là đường dẫn tới file .exe đang chạy.
  const besideExe = path.join(path.dirname(process.execPath), 'config.json');
  const inFolder = path.join(HERE, 'config.json');

  const candidates = [readArgument('server'), readServerUrlFrom(besideExe), readServerUrlFrom(inFolder), DEFAULT_URL];
  let serverUrl = DEFAULT_URL;
  for (const candidate of candidates) {
    const cleaned = cleanUrl(candidate);
    if (cleaned) {
      serverUrl = cleaned;
      break;
    }
  }

  // Hồ sơ: mỗi hồ sơ là một phiên đăng nhập riêng. Chỉ nhận chữ và số để dùng được làm tên thư mục.
  const profile = readArgument('profile').replace(/[^A-Za-z0-9]/g, '');
  return { serverUrl, profile };
}

// Trình duyệt chỉ cho mở camera và micro trên trang HTTPS hoặc localhost.
// Hàm này cho biết địa chỉ máy chủ có cần được "tin cậy thêm" hay không (xem main.js).
export function isPlainHttpOnNetwork(serverUrl) {
  const url = new URL(serverUrl);
  if (url.protocol === 'https:') return false;
  const local = ['localhost', '127.0.0.1', '[::1]'];
  return !local.includes(url.hostname);
}
