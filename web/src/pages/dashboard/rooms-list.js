// Danh sách các buổi phỏng vấn của người dùng.
import { api } from '../../api.js';
import { h } from '../../dom.js';
import { icon } from '../../icons.js';
import { toast, confirmDialog, copyText, fmtDate, stars } from '../../ui.js';
import { roomLink } from '../../share.js';

// Dòng chữ nhỏ mô tả một phòng: mã, người còn lại, thời gian, kết quả.
function metaLine(room) {
  let other;
  if (room.isOwner) other = `Ứng viên: ${room.guestName || 'chưa có'}`;
  else other = `Người phỏng vấn: ${room.ownerName}`;

  let text = ` · ${other} · ${fmtDate(room.createdAt)}`;
  if (room.lastResult) text = text + ` · Lần nộp gần nhất: ${room.lastResult} test`;
  if (room.isOwner && room.rating) text = text + ` · Đánh giá: ${stars(room.rating)}`;
  return h('div', { class: 'row-meta' }, h('code', null, room.code), text);
}

// Trả về { el, load }.
export function createRoomsList(state, isInterviewer) {
  const list = h('div', { class: 'list' }, h('p', { class: 'muted' }, 'Đang tải…'));

  async function deleteRoom(room) {
    const message = `Xóa phòng "${room.title}" cùng toàn bộ code và kết quả? Không khôi phục được.`;
    const ok = await confirmDialog('Xóa phòng', message, 'Xóa');
    if (!ok) return;
    try {
      await api(`/rooms/${room.code}`, { method: 'DELETE' });
      load();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  function row(room) {
    const open = room.status === 'open';
    const badge = h('span', { class: open ? 'badge badge-green' : 'badge badge-gray' }, open ? 'Đang mở' : 'Đã kết thúc');

    return h(
      'div',
      { class: 'row' },
      h('div', { class: 'row-main' }, h('div', { class: 'row-title' }, room.title, badge), metaLine(room)),
      h(
        'div',
        { class: 'row-actions' },
        open && h('button', { class: 'btn btn-ghost', onClick: async () => copyText(await roomLink(room.code), 'Đã sao chép link phòng') }, 'Sao chép link'),
        h('a', { class: 'btn btn-primary', href: `/room/${room.code}`, 'data-link': true }, open ? 'Vào phòng' : 'Xem lại'),
        room.isOwner && h('button', { class: 'icon-btn', title: 'Xóa phòng', 'aria-label': 'Xóa phòng', onClick: () => deleteRoom(room) }, icon('trash')),
      ),
    );
  }

  async function load() {
    try {
      const rooms = await api('/rooms');
      if (!state.alive) return;
      if (rooms.length === 0) {
        const hint = isInterviewer
          ? 'Chưa có buổi phỏng vấn nào. Tạo phòng đầu tiên ở trên.'
          : 'Bạn chưa tham gia buổi phỏng vấn nào. Nhập mã phòng ở trên để bắt đầu.';
        list.replaceChildren(h('p', { class: 'muted' }, hint));
      } else {
        list.replaceChildren(...rooms.map(row));
      }
    } catch (err) {
      if (state.alive) list.replaceChildren(h('p', { class: 'form-error' }, err.message));
    }
  }

  const el = h(
    'section',
    { class: 'card' },
    h(
      'div',
      { class: 'card-head' },
      h('h2', null, isInterviewer ? 'Các buổi phỏng vấn của bạn' : 'Các buổi bạn đã tham gia'),
      h('button', { class: 'btn btn-ghost', onClick: load }, 'Làm mới'),
    ),
    list,
  );
  return { el, load };
}
