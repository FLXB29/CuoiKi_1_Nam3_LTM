// Khối hành động chính ở đầu bảng điều khiển.
import { api } from '../../api.js';
import { navigate } from '../../router.js';
import { h } from '../../dom.js';
import { toast, DIFFICULTY } from '../../ui.js';

// Người phỏng vấn: form tạo phòng. Trả về { el, setProblems }.
export function createRoomCard() {
  const title = h('input', { type: 'text', id: 'new-title', maxlength: 100, placeholder: 'Ví dụ: Phỏng vấn Backend - Nguyễn Văn A' });
  const problemSelect = h('select', { id: 'new-problem' }, h('option', { value: '' }, 'Không chọn đề (tự do)'));
  const button = h('button', { class: 'btn btn-primary', type: 'submit' }, 'Tạo phòng');

  async function onSubmit(event) {
    event.preventDefault();
    button.disabled = true;
    try {
      const body = { title: title.value, problemId: problemSelect.value || null };
      const room = await api('/rooms', { method: 'POST', body });
      navigate(`/room/${room.code}`); // tạo xong thì vào phòng luôn
    } catch (err) {
      toast(err.message, 'error');
      button.disabled = false;
    }
  }

  const el = h(
    'form',
    { class: 'card action-card', onSubmit },
    h('h2', null, 'Tạo buổi phỏng vấn'),
    h(
      'div',
      { class: 'inline-form' },
      h('div', { class: 'field grow' }, h('label', { for: 'new-title' }, 'Tên buổi phỏng vấn'), title),
      h('div', { class: 'field' }, h('label', { for: 'new-problem' }, 'Đề bài'), problemSelect),
      button,
    ),
    h('p', { class: 'muted' }, 'Sau khi tạo, gửi link phòng cho ứng viên. Phòng chỉ nhận đúng một ứng viên.'),
  );

  // Điền danh sách đề vào ô chọn.
  function setProblems(problems) {
    const options = [h('option', { value: '' }, 'Không chọn đề (tự do)')];
    for (const p of problems) {
      options.push(h('option', { value: p.id }, `${p.title} (${DIFFICULTY[p.difficulty]})`));
    }
    problemSelect.replaceChildren(...options); // "..." trải mảng thành từng tham số riêng
  }

  return { el, setProblems };
}

// Ứng viên: ô nhập mã phòng.
export function joinRoomCard() {
  const code = h('input', { type: 'text', id: 'join-code', maxlength: 80, placeholder: 'Mã phòng hoặc dán link phòng', autocomplete: 'off' });

  function onSubmit(event) {
    event.preventDefault();
    // Nhận cả mã thuần (ABCD2345) lẫn link đầy đủ (.../room/ABCD2345): lấy cụm chữ số ở cuối.
    const match = code.value.trim().match(/([A-Za-z0-9]{4,16})\/?$/);
    if (!match) return toast('Mã phòng không hợp lệ', 'error');
    navigate(`/room/${match[1].toUpperCase()}`);
  }

  return h(
    'form',
    { class: 'card action-card', onSubmit },
    h('h2', null, 'Vào phòng phỏng vấn'),
    h(
      'div',
      { class: 'inline-form' },
      h('div', { class: 'field grow' }, h('label', { for: 'join-code' }, 'Mã phòng'), code),
      h('button', { class: 'btn btn-primary', type: 'submit' }, 'Vào phòng'),
    ),
    h('p', { class: 'muted' }, 'Người phỏng vấn sẽ gửi cho bạn mã 8 ký tự hoặc một đường link.'),
  );
}
