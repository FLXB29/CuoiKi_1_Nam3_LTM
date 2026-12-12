// Tab "Chat". Tin nhắn nằm trong tài liệu dùng chung (mảng chat) nên tự đồng bộ giữa hai người.
import { h } from '../../dom.js';

// Trả về { el, render, onChange, onShow, markAllSeen }.
export function createChatPanel(ctx) {
  const chat = ctx.collab.chat;
  const list = h('div', { class: 'chat-list' });
  const input = h('input', { type: 'text', maxlength: 1000, placeholder: 'Nhập tin nhắn…', autocomplete: 'off' });
  let seen = 0; // số tin đã tính tới (để biết tin nào là mới)
  let unread = 0;

  function onSubmit(event) {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    // Thêm vào mảng dùng chung: Yjs tự gửi cho người kia.
    chat.push([{ from: ctx.me.id, name: ctx.me.name, text, at: Date.now() }]);
    input.value = '';
  }

  function bubble(message) {
    const mine = message.from === ctx.me.id;
    const time = new Date(message.at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    return h(
      'div',
      { class: mine ? 'msg mine' : 'msg' },
      h('small', null, `${mine ? 'Bạn' : message.name} · ${time}`),
      h('p', null, message.text),
    );
  }

  function render() {
    const all = chat.toArray();
    if (all.length === 0) list.replaceChildren(h('p', { class: 'empty' }, 'Chưa có tin nhắn nào.'));
    else list.replaceChildren(...all.map(bubble));
    list.scrollTop = list.scrollHeight; // cuộn xuống tin mới nhất
  }

  // Mảng chat vừa thay đổi (mình gửi hoặc người kia gửi).
  function onChange() {
    const all = chat.toArray();
    let fresh = 0;
    for (let i = seen; i < all.length; i++) {
      if (all[i].from !== ctx.me.id) fresh = fresh + 1;
    }
    seen = all.length;
    render();

    // Đang ở tab khác thì hiện số tin chưa đọc trên tên tab.
    if (ctx.tabs.active() !== 'chat' && fresh > 0) {
      unread = unread + fresh;
      ctx.tabs.setCount('chat', unread);
    }
  }

  // Người dùng mở tab Chat: coi như đã đọc hết.
  function onShow() {
    unread = 0;
    ctx.tabs.setCount('chat', 0);
    list.scrollTop = list.scrollHeight;
    input.focus();
  }

  // Tin nhắn cũ nạp về khi vừa vào phòng không tính là chưa đọc.
  function markAllSeen() {
    seen = chat.length;
  }

  const form = h('form', { class: 'chat-form', onSubmit }, input, h('button', { class: 'btn btn-primary', type: 'submit' }, 'Gửi'));
  const el = h('div', { class: 'panel panel-chat' }, list, form);

  return { el, render, onChange, onShow, markAllSeen };
}
