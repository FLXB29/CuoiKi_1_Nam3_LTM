// Danh sách ngôn ngữ máy chấm hỗ trợ: tên file nguồn, lệnh biên dịch, lệnh chạy.
import os from 'node:os';
import path from 'node:path';
import { execLimited, childEnv, IS_WIN, RUNNER } from './exec.mjs';

// probes: các lệnh thử lần lượt để xem máy có cài công cụ không (lệnh đầu tiên chạy được sẽ được dùng).
export const LANGS = {
  javascript: {
    name: 'JavaScript (Node.js)',
    file: 'main.js',
    timeoutMs: 5000,
    probes: [[process.execPath, ['--version']]], // process.execPath: đường dẫn tới chính node đang chạy
  },
  python: {
    name: 'Python 3',
    file: 'main.py',
    timeoutMs: 5000,
    probes: IS_WIN
      ? [['py', ['-3', '--version']], ['python', ['--version']]]
      : [['python3', ['--version']], ['python', ['--version']]],
  },
  cpp: {
    name: 'C++17 (g++)',
    file: 'main.cpp',
    timeoutMs: 5000,
    probes: [['g++', ['--version']]],
  },
  java: {
    name: 'Java',
    file: 'Main.java',
    timeoutMs: 8000,
    probes: [['javac', ['-version']]],
  },
};

// Kết quả dò tìm: id ngôn ngữ -> { cmd, baseArgs }. Ngôn ngữ không có trong đây là máy chưa cài.
export const found = {};

// Chạy lúc khởi động: thử từng lệnh probe với --version.
export async function detectLanguages() {
  const dir = os.tmpdir();
  for (const id of Object.keys(LANGS)) {
    for (const probe of LANGS[id].probes) {
      const cmd = probe[0];
      const args = probe[1];
      const result = await execLimited(cmd, args, { cwd: dir, timeoutMs: 10000, env: childEnv(dir) });
      if (!result.spawnError && result.code === 0) {
        // Bỏ tham số cuối (--version), giữ phần còn lại. Ví dụ "py -3 --version" -> cmd "py", baseArgs ["-3"].
        found[id] = { cmd, baseArgs: args.slice(0, -1) };
        break;
      }
    }
  }
  const names = Object.keys(LANGS).map((id) => (found[id] ? id : `${id} (thiếu)`));
  const runner = RUNNER ? `; chạy code dưới uid ${RUNNER.uid}` : '';
  console.log(`[judge] ngôn ngữ: ${names.join(', ')}${runner}`);
}

// Đường dẫn file chạy sau khi biên dịch C++.
export function exePath(dir) {
  return path.join(dir, IS_WIN ? 'main.exe' : 'main');
}

// Lệnh biên dịch. Trả về null với ngôn ngữ không cần biên dịch.
export function compileCommand(id, dir) {
  if (id === 'cpp') {
    const args = ['-O2', '-std=c++17', '-pipe', '-o', exePath(dir), 'main.cpp'];
    if (IS_WIN) args.unshift('-static'); // gộp thư viện vào file .exe để chạy được ở mọi thư mục
    return { cmd: found.cpp.cmd, args };
  }
  if (id === 'java') {
    return { cmd: found.java.cmd, args: ['-encoding', 'UTF-8', '-d', '.', 'Main.java'] };
  }
  return null;
}

// Lệnh chạy chương trình.
export function runCommand(id, dir) {
  if (id === 'cpp') return { cmd: exePath(dir), args: [] };
  if (id === 'java') {
    // -Xmx256m: tối đa 256 MB bộ nhớ. -XX:-UsePerfData: không ghi file thống kê ra thư mục tạm.
    return { cmd: 'java', args: ['-Xmx256m', '-Xss32m', '-XX:+UseSerialGC', '-XX:-UsePerfData', '-cp', '.', 'Main'] };
  }
  // JavaScript và Python: gọi trình thông dịch với tên file nguồn.
  const tool = found[id];
  return { cmd: tool.cmd, args: tool.baseArgs.concat([LANGS[id].file]) };
}
