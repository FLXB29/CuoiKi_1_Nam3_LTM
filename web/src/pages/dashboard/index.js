// Bảng điều khiển sau khi đăng nhập. Ghép các khối:
//   action-card.js    tạo phòng (người phỏng vấn) hoặc nhập mã vào phòng (ứng viên)
//   rooms-list.js     các buổi phỏng vấn đã tạo / đã tham gia
//   problems-list.js  ngân hàng đề (chỉ người phỏng vấn)
//   health.js         tình trạng các service
//   share-card.js     mời người ở mạng khác (mở link công khai)
import { auth } from '../../api.js';
import { h } from '../../dom.js';
import { header } from '../header.js';
import { createRoomCard, joinRoomCard } from './action-card.js';
import { createRoomsList } from './rooms-list.js';
import { createProblemsList } from './problems-list.js';
import { createHealth } from './health.js';
import { createShareCard } from './share-card.js';

export function dashboardPage(root) {
  const isInterviewer = auth.user.role === 'interviewer';

  // state.alive = false khi người dùng đã rời trang: các khối kiểm tra nó để không vẽ lên trang khác.
  const state = { alive: true };

  const rooms = createRoomsList(state, isInterviewer);
  const health = createHealth(state);
  const main = h('main', { class: 'container' });

  if (isInterviewer) {
    const actionCard = createRoomCard();
    // Khi danh sách đề tải xong, đưa vào ô chọn đề của khối tạo phòng.
    const problems = createProblemsList(state, (list) => actionCard.setProblems(list));
    const share = createShareCard(state);
    main.append(actionCard.el, share.el, rooms.el, problems.el);
    problems.load();
    share.load();
  } else {
    main.append(joinRoomCard(), rooms.el);
  }
  main.append(h('footer', { class: 'foot' }, h('span', { class: 'muted' }, 'Tình trạng dịch vụ:'), health.el));

  root.append(header(), main);
  rooms.load();
  health.load();
  const timer = setInterval(health.load, 15000); // cập nhật tình trạng service mỗi 15 giây

  // Hàm dọn dẹp: router gọi khi người dùng chuyển sang trang khác.
  return function leave() {
    state.alive = false;
    clearInterval(timer);
  };
}
