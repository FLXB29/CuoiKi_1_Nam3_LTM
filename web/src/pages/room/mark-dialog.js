// Hộp thoại đánh dấu đoạn code đang bôi đen, kèm câu hỏi hoặc ghi chú.
import { h } from '../../dom.js';
import { toast, modal } from '../../ui.js';
import { addMark } from '../../collab/marks.js';

export function openMarkDialog(ctx) {
  const selection = ctx.ed.editor.getSelection();
  if (!selection || selection.isEmpty()) {
    toast('Hãy bôi đen đoạn code cần đánh dấu trước', 'info');
    return;
  }
  // getOffsetAt đổi vị trí (dòng, cột) thành số thứ tự ký tự tính từ đầu file.
  const start = ctx.ed.model.getOffsetAt(selection.getStartPosition());
  const end = ctx.ed.model.getOffsetAt(selection.getEndPosition());

  const input = h('input', { type: 'text', maxlength: 300, placeholder: 'Ví dụ: Đoạn này chạy thế nào khi mảng rỗng?' });

  function save(close) {
    addMark(ctx.collab, start, end, input.value.trim());
    close();
    ctx.tabs.show('marks'); // mở tab "Đánh dấu" để thấy mục vừa thêm
  }

  const dialog = modal({
    title: 'Đánh dấu đoạn code',
    body: h('div', { class: 'field' }, h('label', null, 'Câu hỏi hoặc ghi chú (có thể để trống)'), input),
    actions: [
      { label: 'Hủy', onClick: (close) => close() },
      { label: 'Đánh dấu', kind: 'btn-primary', onClick: save },
    ],
  });

  // Bấm Enter trong ô nhập cũng lưu luôn.
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') save(dialog.close);
  });
}
