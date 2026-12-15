// Khối "Mời người ở mạng khác" trên bảng điều khiển của người phỏng vấn.
// Bấm một nút để máy chủ mở đường hầm công khai, rồi sao chép địa chỉ gửi cho người kia.
// Khối này chỉ hiện khi trang đang mở trên chính máy chạy máy chủ.
import { h } from '../../dom.js';
import { toast, copyText } from '../../ui.js';
import { shareStatus, startShare, stopShare } from '../../share.js';

// Trả về { el, load }. state.alive = false khi người dùng đã rời trang.
export function createShareCard(state) {
  const body = h('div', { class: 'form-grid' });
  const el = h('section', { class: 'card', hidden: true }, h('h2', null, 'Mời người ở mạng khác'), body);
  let timer = null;

  // Vẽ lại khối theo trạng thái máy chủ trả về.
  function render(status) {
    clearTimeout(timer);
    if (!state.alive) return;
    if (!status) {
      el.hidden = true; // máy này không được dùng chức năng (đang mở từ máy khác)
      return;
    }
    el.hidden = false;

    if (status.running && status.url) {
      const input = h('input', { type: 'text', class: 'copy-input', readonly: true, value: status.url });
      body.replaceChildren(
        h('p', { class: 'muted' }, 'Ứng dụng đang được chia sẻ ra Internet. Gửi địa chỉ dưới đây cho người kia, hoặc vào phòng rồi sao chép link phòng.'),
        h(
          'div',
          { class: 'inline-form' },
          h('div', { class: 'field grow' }, input),
          h('button', { class: 'btn btn-primary', onClick: () => copyText(status.url, 'Đã sao chép địa chỉ') }, 'Sao chép'),
          h('button', { class: 'btn', onClick: () => change(stopShare) }, 'Tắt chia sẻ'),
        ),
        h('p', { class: 'muted' }, 'Bạn không cần mở địa chỉ này: cứ dùng tiếp trang hiện tại. Nhớ tắt chia sẻ khi xong.'),
      );
    } else if (status.running) {
      body.replaceChildren(h('div', { class: 'running' }, h('div', { class: 'spinner small' }), 'Đang mở đường hầm công khai…'));
      timer = setTimeout(load, 1000); // chưa có địa chỉ: hỏi lại sau 1 giây
    } else {
      body.replaceChildren(
        h('p', { class: 'muted' }, 'Tạo một địa chỉ công khai tạm thời để người ở mạng khác mở được ứng dụng đang chạy trên máy này.'),
        status.error && h('div', { class: 'form-error' }, status.error),
        h('div', null, h('button', { class: 'btn btn-primary', onClick: () => change(startShare) }, 'Tạo link công khai')),
      );
    }
  }

  // Gọi một lệnh bật hoặc tắt rồi vẽ lại.
  async function change(action) {
    try {
      render(await action());
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  async function load() {
    render(await shareStatus());
  }

  return { el, load };
}
