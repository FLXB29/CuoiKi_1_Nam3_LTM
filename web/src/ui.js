// Các thành phần giao diện nhỏ dùng chung: thông báo nổi, hộp thoại, định dạng ngày.
import { h } from './dom.js';
import { icon } from './icons.js';

export const DIFFICULTY = { easy: 'Dễ', medium: 'Trung bình', hard: 'Khó' };
export const ROLE = { interviewer: 'Người phỏng vấn', candidate: 'Ứng viên' };

// Thông báo nổi ở góc màn hình, tự biến mất. type: 'info' | 'success' | 'error'.
export function toast(message, type = 'info') {
  const el = h('div', { class: `toast toast-${type}` }, message);
  document.getElementById('toasts').append(el);
  setTimeout(() => {
    el.classList.add('toast-out'); // mờ dần
    setTimeout(() => el.remove(), 250);
  }, 3500);
}

// Hộp thoại. options: { title, body, actions, wide, onClose }
//   actions: mảng { label, kind, onClick(close) }, mỗi cái là một nút ở chân hộp thoại.
// Trả về { close } để đóng từ bên ngoài.
export function modal(options) {
  function close() {
    overlay.remove();
    document.removeEventListener('keydown', onKey);
    if (options.onClose) options.onClose();
  }
  function onKey(event) {
    if (event.key === 'Escape') close();
  }

  const buttons = [];
  for (const action of options.actions || []) {
    buttons.push(h('button', { class: `btn ${action.kind || ''}`, onClick: () => action.onClick(close) }, action.label));
  }

  const box = h(
    'div',
    { class: options.wide ? 'modal modal-wide' : 'modal', role: 'dialog' },
    h(
      'div',
      { class: 'modal-head' },
      h('h3', null, options.title),
      h('button', { class: 'icon-btn', 'aria-label': 'Đóng', onClick: close }, icon('x')),
    ),
    h('div', { class: 'modal-body' }, options.body),
    buttons.length > 0 && h('div', { class: 'modal-foot' }, buttons),
  );

  // Lớp phủ tối phía sau. Bấm vào chính lớp phủ (không phải vào hộp) thì đóng.
  const overlay = h('div', { class: 'overlay' }, box);
  overlay.addEventListener('mousedown', (event) => {
    if (event.target === overlay) close();
  });

  document.body.append(overlay);
  document.addEventListener('keydown', onKey);
  const firstField = overlay.querySelector('input, textarea, select');
  if (firstField) firstField.focus();
  return { close };
}

// Hộp thoại hỏi lại trước một việc quan trọng. Dùng với await: trả true nếu người dùng đồng ý.
export function confirmDialog(title, message, confirmLabel) {
  return new Promise((resolve) => {
    let answered = false;
    modal({
      title,
      body: h('p', null, message),
      onClose: () => {
        if (!answered) resolve(false); // đóng hộp thoại mà không chọn = không đồng ý
      },
      actions: [
        { label: 'Hủy', onClick: (close) => close() },
        {
          label: confirmLabel,
          kind: 'btn-danger',
          onClick: (close) => {
            answered = true;
            resolve(true);
            close();
          },
        },
      ],
    });
  });
}

// Sao chép chữ vào bộ nhớ tạm. Trình duyệt không cho thì hiện hộp thoại để người dùng tự chép.
export async function copyText(text, doneMessage) {
  try {
    await navigator.clipboard.writeText(text);
    toast(doneMessage, 'success');
  } catch {
    const input = h('input', { class: 'copy-input', readonly: true, value: text });
    input.addEventListener('focus', () => input.select());
    modal({ title: 'Sao chép thủ công', body: input });
  }
}

export function fmtDate(value) {
  if (!value) return '';
  const options = { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' };
  return new Date(value).toLocaleString('vi-VN', options);
}

// Chuỗi sao đánh giá, ví dụ stars(4) -> "★★★★☆"
export function stars(count) {
  return '★'.repeat(count) + '☆'.repeat(5 - count);
}
