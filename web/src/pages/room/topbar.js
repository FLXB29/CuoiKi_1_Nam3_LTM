// Thanh trên cùng của phòng: tên phòng, mã phòng, ai đang có mặt, trạng thái kết nối, đồng hồ.
import { h } from '../../dom.js';
import { icon } from '../../icons.js';
import { copyText, ROLE } from '../../ui.js';
import { roomLink } from '../../share.js';
import { COLOR } from './constants.js';
import { openEndDialog } from './end-dialog.js';

// Nhãn một người: chấm màu (sáng nếu đang trực tuyến), tên, vai trò.
function personChip(name, role, online, isSelf) {
  const label = isSelf ? `${name} (bạn)` : name;
  return h(
    'span',
    { class: online ? 'person on' : 'person off', style: { '--c': COLOR[role] } },
    h('i'),
    label,
    h('small', null, ROLE[role]),
  );
}

// Chọn màu và câu chữ cho huy hiệu kết nối, dựa trên trạng thái hiện tại.
function connStatus(ctx) {
  if (!ctx.wsUp) return ['red', 'Mất kết nối máy chủ, đang nối lại…'];
  if (!ctx.peer) return ['gray', 'Đang chờ người còn lại'];
  if (ctx.pcState === 'connected') {
    if (ctx.relayed) return ['yellow', 'Đã kết nối qua máy chủ TURN'];
    return ['green', 'Đã kết nối trực tiếp (P2P)'];
  }
  if (ctx.pcState === 'failed') return ['red', 'Không nối được P2P, đang thử lại…'];
  return ['yellow', 'Đang thiết lập kết nối P2P…'];
}

// Trả về { el, render }.
export function createTopbar(ctx) {
  const people = h('div', { class: 'people' });
  const conn = h('span', { class: 'conn-badge' });
  const clock = h('span', { class: 'timer', title: 'Thời gian bạn ở trong phòng' }, '00:00');

  function render() {
    const room = ctx.room;
    const otherRole = ctx.myRole === 'interviewer' ? 'candidate' : 'interviewer';
    // Tên người kia: lấy từ kết nối nếu họ đang ở đây, không thì lấy tên đã lưu trong phòng.
    let otherName = room.isOwner ? room.guestName : room.ownerName;
    if (ctx.peer) otherName = ctx.peer.name;

    const chips = [personChip(ctx.me.name, ctx.myRole, ctx.wsUp, true)];
    if (otherName) chips.push(personChip(otherName, otherRole, Boolean(ctx.peer), false));
    else chips.push(h('span', { class: 'person off' }, h('i'), 'Chưa có ứng viên'));
    people.replaceChildren(...chips);

    const status = connStatus(ctx);
    conn.className = `conn-badge ${status[0]}`;
    conn.replaceChildren(h('i'), status[1]);
  }

  // Đồng hồ đếm thời gian ở trong phòng, dạng phút:giây.
  const startedAt = Date.now();
  const timer = setInterval(() => {
    const seconds = Math.floor((Date.now() - startedAt) / 1000);
    const mm = String(Math.floor(seconds / 60)).padStart(2, '0'); // padStart: thêm số 0 phía trước cho đủ 2 chữ số
    const ss = String(seconds % 60).padStart(2, '0');
    clock.textContent = `${mm}:${ss}`;
  }, 1000);
  ctx.page.cleanups.push(() => clearInterval(timer));

  const exitButton = ctx.room.isOwner
    ? h('button', { class: 'btn btn-danger', onClick: () => openEndDialog(ctx) }, 'Kết thúc')
    : h('a', { class: 'btn btn-ghost', href: '/', 'data-link': true }, 'Rời phòng');

  const el = h(
    'header',
    { class: 'room-bar' },
    h('a', { class: 'brand', href: '/', 'data-link': true, title: 'Về trang chính' }, h('span', { class: 'brand-mark' }, icon('code'))),
    h(
      'div',
      { class: 'room-title' },
      h('strong', null, ctx.room.title),
      h('button', { class: 'code-chip', title: 'Sao chép link phòng', onClick: async () => copyText(await roomLink(ctx.code), 'Đã sao chép link phòng') }, ctx.code, icon('copy')),
    ),
    people,
    h('div', { class: 'spacer' }),
    conn,
    clock,
    exitButton,
  );

  return { el, render };
}
