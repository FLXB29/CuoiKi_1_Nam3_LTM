// Hộp thoại kết thúc buổi phỏng vấn (chỉ người phỏng vấn): chấm điểm và ghi nhận xét.
import { api } from '../../api.js';
import { h } from '../../dom.js';
import { toast, modal, stars } from '../../ui.js';

export function openEndDialog(ctx) {
  const rating = h('select', null, h('option', { value: '' }, 'Chưa chấm'));
  for (let score = 5; score >= 1; score--) {
    rating.append(h('option', { value: score }, `${stars(score)}  ${score}/5`));
  }
  const feedback = h('textarea', { rows: 5, maxlength: 5000, placeholder: 'Nhận xét về ứng viên. Chỉ bạn xem được.' });

  async function finish(close) {
    try {
      ctx.collab.flushSnapshot(); // lưu bản code mới nhất trước khi đóng phòng
      const body = {
        rating: rating.value || null,
        feedback: feedback.value,
        finalCode: ctx.collab.ytext.toString(),
      };
      await api(`/rooms/${ctx.code}/end`, { method: 'POST', body });
      close();
      // Không cần chuyển trang ở đây: máy chủ sẽ phát sự kiện 'room-ended' cho cả hai người (xem events.js).
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  const note = 'Sau khi kết thúc, phòng đóng lại với cả hai người. Code cuối cùng và các lần nộp bài được lưu để xem lại.';
  modal({
    title: 'Kết thúc buổi phỏng vấn',
    body: h(
      'div',
      { class: 'form-grid' },
      h('p', { class: 'muted' }, note),
      h('div', { class: 'field' }, h('label', null, 'Đánh giá'), rating),
      h('div', { class: 'field' }, h('label', null, 'Nhận xét'), feedback),
    ),
    actions: [
      { label: 'Tiếp tục phỏng vấn', onClick: (close) => close() },
      { label: 'Kết thúc', kind: 'btn-danger', onClick: finish },
    ],
  });
}
