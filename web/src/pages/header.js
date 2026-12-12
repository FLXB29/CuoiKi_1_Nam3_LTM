// Thanh trên cùng của các trang (trừ trang phòng): logo, tên người dùng, nút đăng xuất.
import { auth, clearSession } from '../api.js';
import { navigate } from '../router.js';
import { h } from '../dom.js';
import { icon } from '../icons.js';
import { ROLE } from '../ui.js';

export function header() {
  const user = auth.user;
  const initial = (user.name[0] || '?').toUpperCase(); // chữ cái đầu làm ảnh đại diện

  function logout() {
    clearSession();
    navigate('/login');
  }

  return h(
    'header',
    { class: 'topbar' },
    // data-link: liên kết nội bộ, router sẽ đổi trang mà không tải lại (xem router.js)
    h('a', { class: 'brand', href: '/', 'data-link': true }, h('span', { class: 'brand-mark' }, icon('code')), 'CodeMeet'),
    h('div', { class: 'spacer' }),
    h(
      'div',
      { class: 'user-chip' },
      h('span', { class: 'avatar' }, initial),
      h('div', null, h('strong', null, user.name), h('small', null, ROLE[user.role])),
    ),
    h('button', { class: 'btn btn-ghost', onClick: logout }, 'Đăng xuất'),
  );
}
