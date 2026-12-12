// Điểm khởi động của giao diện: nạp CSS, khai báo các trang, chạy bộ định tuyến.
import './styles/base.css';
import './styles/widgets.css';
import './styles/pages.css';
import './styles/room.css';
import './styles/room-editor.css';
import './styles/room-video.css';
import './styles/responsive.css';
import { addRoute, startRouter } from './router.js';
import { authPage } from './pages/auth.js';
import { dashboardPage } from './pages/dashboard/index.js';
import { showLoading, showRoomError } from './pages/room/screens.js';

// guest: true nghĩa là trang dành cho người chưa đăng nhập.
addRoute(/^\/login$/, (root) => authPage(root, 'login'), { guest: true });
addRoute(/^\/register$/, (root) => authPage(root, 'register'), { guest: true });
addRoute(/^\/$/, (root) => dashboardPage(root));

// Trang phòng kéo theo trình soạn code (khá nặng) nên chỉ tải khi thật sự vào phòng.
// import('...') dạng hàm là "nạp động": trình duyệt chỉ tải file đó khi dòng này chạy.
addRoute(/^\/room\/([A-Za-z0-9]{4,16})$/, (root, params) => {
  const code = params[0].toUpperCase();
  let leaveRoom = null;
  let left = false;

  showLoading(root, 'Đang tải phòng phỏng vấn…');
  import('./pages/room/index.js')
    .then((module) => {
      if (!left) leaveRoom = module.roomPage(root, code);
    })
    .catch((err) => {
      console.error(err);
      showRoomError(root, 'Không tải được trang phòng. Hãy tải lại trang.');
    });

  // Hàm dọn dẹp khi rời trang.
  return function leave() {
    left = true;
    if (leaveRoom) leaveRoom();
  };
});

startRouter(document.getElementById('app'));
