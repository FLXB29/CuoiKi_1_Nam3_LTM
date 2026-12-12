// Điểm vào của trang phòng: tải thông tin phòng rồi quyết định hiện màn hình nào.
//   live.js   phòng đang diễn ra
//   ended.js  phòng đã kết thúc (chế độ xem lại)
import { api } from '../../api.js';
import { showLoading, showRoomError } from './screens.js';
import { showEnded } from './ended.js';
import { startLiveRoom } from './live.js';

async function load(root, code, page) {
  const room = await api(`/rooms/${code}`);
  const ice = await api('/ice'); // danh sách máy chủ STUN/TURN cho WebRTC

  // Danh sách ngôn ngữ máy chấm hỗ trợ. Không hỏi được thì coi như chưa biết.
  let langs = [];
  try {
    langs = await api('/judge/languages');
  } catch {
    langs = [];
  }

  if (page.disposed) return; // người dùng đã rời trang trong lúc chờ tải
  if (room.status === 'ended') {
    await showEnded(root, page, room);
  } else {
    startLiveRoom(root, page, { code, room, iceServers: ice.iceServers, langs });
  }
}

export function roomPage(root, code) {
  // page.cleanups: các hàm dọn dẹp (đóng kết nối, tắt camera...), chạy khi người dùng rời trang.
  const page = { disposed: false, cleanups: [] };

  showLoading(root, 'Đang vào phòng…');
  load(root, code, page).catch((err) => {
    console.error(err);
    if (!page.disposed) showRoomError(root, err.message);
  });

  return function leave() {
    page.disposed = true;
    // Dọn theo thứ tự ngược với lúc tạo: thứ tạo sau cùng được dọn trước.
    while (page.cleanups.length > 0) {
      const cleanup = page.cleanups.pop();
      try {
        cleanup();
      } catch (err) {
        console.error(err);
      }
    }
  };
}
