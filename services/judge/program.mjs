// Chuẩn bị một chương trình để chạy: tạo thư mục tạm, ghi file nguồn, biên dịch.
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { execLimited, childEnv, IS_WIN, RUNNER } from './exec.mjs';
import { LANGS, compileCommand, runCommand } from './languages.mjs';
import { runWithWindowsRetry } from './windows-retry.mjs';

const COMPILE_TIMEOUT = 20000;

// Mỗi lượt chấm dùng một thư mục tạm riêng, xong thì xóa.
export async function makeWorkDir() {
  // mkdtemp tạo thư mục với tên ngẫu nhiên, ví dụ /tmp/judge-a1B2c3
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'judge-'));
  if (RUNNER) {
    // Giao thư mục cho tài khoản quyền thấp, và chỉ tài khoản đó vào được (700).
    await fs.chown(dir, RUNNER.uid, RUNNER.gid);
    await fs.chmod(dir, 0o700);
  }
  return dir;
}

export async function removeWorkDir(dir) {
  try {
    // Windows đôi khi còn giữ file vài mili giây sau khi chương trình thoát, nên cho thử lại.
    await fs.rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  } catch {
    // không xóa được thư mục tạm thì bỏ qua
  }
}

// Ghi file nguồn và biên dịch (nếu ngôn ngữ cần).
// Trả về { compileError: '...' } nếu biên dịch lỗi, hoặc { run } với run(stdin) để chạy chương trình.
export async function prepare(language, code, dir) {
  const lang = LANGS[language];
  const env = childEnv(dir);

  const sourceFile = path.join(dir, lang.file);
  await fs.writeFile(sourceFile, code);
  if (RUNNER) await fs.chown(sourceFile, RUNNER.uid, RUNNER.gid);

  const compile = compileCommand(language, dir);
  if (compile) {
    const result = await execLimited(compile.cmd, compile.args, { cwd: dir, timeoutMs: COMPILE_TIMEOUT, env });
    const failed = result.spawnError || result.timedOut || result.code !== 0;
    if (failed) {
      let message = (result.stderr + result.stdout).trim();
      if (result.timedOut) message = 'Biên dịch quá thời gian cho phép';
      else if (result.spawnError) message = result.spawnError;
      else if (!message) message = 'Lỗi biên dịch';
      // Bỏ đường dẫn thư mục tạm khỏi thông báo cho gọn và không lộ cấu trúc máy chủ.
      message = message.replaceAll(dir + path.sep, '');
      return { compileError: message.slice(0, 20000) };
    }
  }

  const command = runCommand(language, dir);
  function runOnce(stdin) {
    return execLimited(command.cmd, command.args, { cwd: dir, stdin, timeoutMs: lang.timeoutMs, env });
  }

  // Riêng C++ trên Windows: file .exe vừa biên dịch có thể bị hệ điều hành chặn tạm thời.
  if (IS_WIN && language === 'cpp') {
    return { run: (stdin) => runWithWindowsRetry(runOnce, stdin) };
  }
  return { run: runOnce };
}
