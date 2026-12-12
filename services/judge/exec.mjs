// Chạy một lệnh trong tiến trình con, có giới hạn thời gian và giới hạn lượng chữ in ra.
// Đây là lớp bảo vệ để code của người dùng không làm treo hay làm đầy bộ nhớ máy chủ.
import { spawn } from 'node:child_process';

export const IS_WIN = process.platform === 'win32';
const MAX_OUTPUT = 100 * 1024; // tối đa 100 KB chữ in ra

// Trong Docker, code người dùng chạy dưới một tài khoản quyền thấp (uid lấy từ biến môi trường).
export let RUNNER = null;
if (!IS_WIN && process.env.RUNNER_UID) {
  RUNNER = { uid: Number(process.env.RUNNER_UID), gid: Number(process.env.RUNNER_GID || process.env.RUNNER_UID) };
}

// Biến môi trường cho tiến trình con: chỉ những thứ tối thiểu.
// KHÔNG chuyển JWT_SECRET, mật khẩu database... nên code người dùng không đọc được chúng.
export function childEnv(dir) {
  const env = {
    PATH: process.env.PATH || process.env.Path || '',
    HOME: dir,
    TMPDIR: dir,
    TEMP: dir,
    TMP: dir,
    LANG: 'C.UTF-8',
    PYTHONIOENCODING: 'utf-8',
    NODE_OPTIONS: '--max-old-space-size=256', // giới hạn bộ nhớ cho code JavaScript
  };
  if (IS_WIN) {
    // Windows cần thêm vài biến hệ thống thì trình biên dịch và Java mới chạy được.
    const needed = ['SystemRoot', 'SystemDrive', 'windir', 'PATHEXT', 'ComSpec', 'LOCALAPPDATA', 'APPDATA', 'USERPROFILE', 'ProgramFiles'];
    for (const key of needed) {
      if (process.env[key]) env[key] = process.env[key];
    }
  }
  return env;
}

// Dừng tiến trình con cùng mọi tiến trình mà nó sinh ra.
function killTree(child) {
  if (!child.pid) return;
  try {
    if (IS_WIN) {
      // taskkill /T: dừng cả cây tiến trình, /F: buộc dừng.
      const killer = spawn('taskkill', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' });
      killer.on('error', () => {});
    } else {
      // Số âm nghĩa là gửi tín hiệu cho cả nhóm tiến trình (xem tùy chọn detached bên dưới).
      process.kill(-child.pid, 'SIGKILL');
    }
  } catch {
    // tiến trình đã tự thoát
  }
}

// Chạy lệnh cmd với các tham số args. options: { cwd, stdin, timeoutMs, env }.
// Không bao giờ ném lỗi. Luôn trả về:
//   { stdout, stderr, code, timedOut, truncated, timeMs, spawnError }
export function execLimited(cmd, args, options) {
  return new Promise((resolve) => {
    const started = Date.now();
    const result = { stdout: '', stderr: '', code: null, timedOut: false, truncated: false, timeMs: 0, spawnError: null };
    let size = 0;
    let finished = false;
    let timer = null;

    function finish() {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      result.timeMs = Date.now() - started;
      resolve(result);
    }

    const spawnOptions = {
      cwd: options.cwd,
      env: options.env,
      windowsHide: true,
      detached: !IS_WIN, // trên Linux: cho tiến trình con làm trưởng một nhóm riêng để dừng được cả nhóm
      stdio: ['pipe', 'pipe', 'pipe'],
    };
    if (RUNNER) {
      spawnOptions.uid = RUNNER.uid;
      spawnOptions.gid = RUNNER.gid;
    }

    let child;
    try {
      child = spawn(cmd, args, spawnOptions);
    } catch (err) {
      result.spawnError = err.message;
      return finish();
    }

    // Quá thời gian thì dừng.
    timer = setTimeout(() => {
      result.timedOut = true;
      killTree(child);
    }, options.timeoutMs);

    // Gom chữ in ra. In quá nhiều thì dừng (ví dụ vòng lặp in vô hạn).
    function collect(name, chunk) {
      if (result.truncated) return; // đã vượt giới hạn và đang dừng: bỏ qua phần còn lại
      size = size + chunk.length;
      if (size > MAX_OUTPUT) {
        result.truncated = true;
        killTree(child); // chỉ gọi đúng một lần, nếu không mỗi khúc dữ liệu lại sinh thêm một lệnh dừng
        // destroy: đóng hai ống đọc để không nhận thêm dữ liệu trong lúc chờ tiến trình con dừng hẳn.
        child.stdout.destroy();
        child.stderr.destroy();
        return;
      }
      result[name] = result[name] + chunk;
    }
    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', (chunk) => collect('stdout', chunk));
    child.stderr.on('data', (chunk) => collect('stderr', chunk));

    child.on('error', (err) => {
      result.spawnError = err.message; // không khởi động được chương trình
      finish();
    });
    child.on('close', (code) => {
      result.code = code;
      finish();
    });

    // Đưa dữ liệu vào stdin rồi đóng lại. Chương trình thoát sớm thì bỏ qua lỗi ghi.
    child.stdin.on('error', () => {});
    child.stdin.end(options.stdin || '');
  });
}
