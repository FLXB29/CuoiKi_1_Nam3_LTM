// Chống dò mật khẩu: mỗi email chỉ được nhập sai tối đa 8 lần trong 10 phút.
// Số lần sai lưu trong bộ nhớ (Map), khởi động lại service thì đếm lại từ đầu.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_FAILS = 8;

// email -> { count: số lần sai, resetAt: thời điểm được đếm lại }
const failures = new Map();

export function isLocked(email) {
  const entry = failures.get(email);
  if (!entry) return false;
  if (Date.now() > entry.resetAt) {
    failures.delete(email);
    return false;
  }
  return entry.count >= MAX_FAILS;
}

export function noteFailure(email) {
  const entry = failures.get(email);
  if (!entry || Date.now() > entry.resetAt) {
    failures.set(email, { count: 1, resetAt: Date.now() + WINDOW_MS });
  } else {
    entry.count = entry.count + 1;
  }
}

export function clearFailures(email) {
  failures.delete(email);
}

// Dọn các mục đã hết hạn để Map không phình mãi.
// unref() để bộ hẹn giờ này không giữ tiến trình sống khi cần tắt.
const cleaner = setInterval(() => {
  for (const [email, entry] of failures) {
    if (Date.now() > entry.resetAt) failures.delete(email);
  }
}, WINDOW_MS);
cleaner.unref();
