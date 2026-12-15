// Chia sẻ ứng dụng ra Internet: hỏi và điều khiển đường hầm công khai của Gateway (xem services/gateway/share.mjs).
// Chỉ có tác dụng khi trang đang mở trên chính máy chạy máy chủ. Ở máy khác, máy chủ từ chối và mọi thứ như cũ.
import { api, auth } from './api.js';
import { toast } from './ui.js';

const WAIT_MS = 20000; // chờ đường hầm mở tối đa 20 giây

// Hỏi trạng thái hiện tại. Trả về { running, url, error }, hoặc null nếu máy này không được phép dùng chức năng.
export async function shareStatus() {
  try {
    return await api('/share');
  } catch {
    return null;
  }
}

export function startShare() {
  return api('/share', { method: 'POST' });
}

export function stopShare() {
  return api('/share', { method: 'DELETE' });
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Bật chia sẻ rồi chờ tới khi có địa chỉ công khai. Trả về địa chỉ đó, hoặc chuỗi rỗng nếu không mở được.
async function startAndWait() {
  toast('Đang tạo link công khai, đợi vài giây…');
  try {
    let status = await startShare();
    const deadline = Date.now() + WAIT_MS;
    // Hỏi lại mỗi giây cho tới khi có địa chỉ, có lỗi, hoặc hết thời gian chờ.
    while (status.running && !status.url && Date.now() < deadline) {
      await sleep(1000);
      status = await api('/share');
    }
    if (status.url) return status.url;
    toast(status.error || 'Chưa mở được link công khai, tạm dùng link trong máy.', 'error');
  } catch (err) {
    toast(err.message, 'error');
  }
  return '';
}

// Link để gửi cho người kia vào một phòng.
//   - Đang ở máy chạy máy chủ: dùng địa chỉ công khai. Chưa bật chia sẻ thì người phỏng vấn được tự bật luôn.
//   - Đang ở máy khác (đã vào qua link công khai hoặc qua mạng nội bộ): dùng địa chỉ trên thanh địa chỉ.
export async function roomLink(code) {
  const status = await shareStatus();
  let base = location.origin;
  if (status && status.url) base = status.url;
  else if (status && auth.user && auth.user.role === 'interviewer') base = (await startAndWait()) || location.origin;
  return `${base}/room/${code}`;
}
