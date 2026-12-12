// Các màn hình đơn giản của trang phòng: đang tải, báo lỗi.
import { h } from '../../dom.js';
import { header } from '../header.js';

// Khối nội dung căn giữa màn hình.
export function centerScreen(...children) {
  return h('div', { class: 'center-screen' }, children);
}

export function showLoading(root, text) {
  root.replaceChildren(centerScreen(h('div', { class: 'spinner' }), h('p', null, text)));
}

export function showRoomError(root, message) {
  root.replaceChildren(
    header(),
    centerScreen(
      h('h2', null, 'Không vào được phòng'),
      h('p', { class: 'muted' }, message),
      h('a', { class: 'btn btn-primary', href: '/', 'data-link': true }, 'Về trang chính'),
    ),
  );
}

// Tài khoản này vừa mở phòng ở tab khác: tab hiện tại bị ngắt.
export function showReplaced(root) {
  root.replaceChildren(
    centerScreen(
      h('h2', null, 'Phòng đang mở ở nơi khác'),
      h('p', { class: 'muted' }, 'Tài khoản của bạn vừa vào phòng này từ một tab hoặc thiết bị khác.'),
      h('button', { class: 'btn btn-primary', onClick: () => location.reload() }, 'Dùng tab này'),
    ),
  );
}
