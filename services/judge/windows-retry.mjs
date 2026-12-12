// Chỉ dành cho Windows. Tính năng Smart App Control có thể chặn file .exe vừa biên dịch
// trong vài giây đầu (Node báo lỗi "spawn UNKNOWN"). Cách xử lý: thử lại trong tối đa 12 giây.
// Trên máy chủ Linux (Docker) không có hiện tượng này và file này không được dùng tới.
const MAX_WAIT_MS = 12000;
const RETRY_EVERY_MS = 800;

const BLOCKED_MESSAGE =
  'Windows (Smart App Control) đang chặn file vừa biên dịch. Hãy thử lại sau ít giây, ' +
  'chạy máy chấm bằng Docker, hoặc dùng ngôn ngữ khác trên máy này.';

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// runOnce(stdin) là hàm chạy chương trình một lần. Hàm này gọi lại nó cho tới khi chạy được hoặc hết giờ.
export async function runWithWindowsRetry(runOnce, stdin) {
  const deadline = Date.now() + MAX_WAIT_MS;
  while (true) {
    const result = await runOnce(stdin);
    if (!result.spawnError) return result; // chạy được

    if (Date.now() >= deadline) {
      result.spawnError = BLOCKED_MESSAGE;
      return result;
    }
    await sleep(RETRY_EVERY_MS);
  }
}
