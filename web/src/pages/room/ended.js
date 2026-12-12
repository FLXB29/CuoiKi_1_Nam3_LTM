// Màn hình xem lại một buổi phỏng vấn đã kết thúc: thông tin, đánh giá, lịch sử nộp bài, code cuối cùng.
import { api } from '../../api.js';
import { h } from '../../dom.js';
import { fmtDate, stars, DIFFICULTY } from '../../ui.js';
import { LANG_LABEL } from '../../templates.js';
import { header } from '../header.js';

// Khối đánh giá, chỉ người phỏng vấn thấy.
function reviewBlock(room) {
  const score = room.rating ? `${stars(room.rating)} (${room.rating}/5)` : 'Chưa chấm điểm';
  const feedback = room.feedback
    ? h('p', { class: 'pre-wrap' }, room.feedback)
    : h('p', { class: 'muted' }, 'Không có nhận xét.');
  return h('div', { class: 'review' }, h('h3', null, 'Đánh giá của bạn'), h('p', null, score), feedback);
}

function submissionsTable(submissions) {
  if (submissions.length === 0) return h('p', { class: 'muted' }, 'Chưa có lần nộp bài nào.');

  const rows = [];
  for (const s of submissions) {
    rows.push(
      h(
        'tr',
        null,
        h('td', null, fmtDate(s.createdAt)),
        h('td', null, s.userName),
        h('td', null, LANG_LABEL[s.language] || s.language),
        h('td', null, `${s.passed}/${s.total} test`),
      ),
    );
  }
  const head = h('tr', null, h('th', null, 'Thời điểm'), h('th', null, 'Người nộp'), h('th', null, 'Ngôn ngữ'), h('th', null, 'Kết quả'));
  return h('table', { class: 'table' }, h('thead', null, head), h('tbody', null, rows));
}

export async function showEnded(root, page, room) {
  let problem = null;
  if (room.problemId) {
    try {
      problem = await api(`/problems/${room.problemId}`);
    } catch {
      problem = null; // đề đã bị xóa
    }
  }
  if (page.disposed) return;

  const people = `Người phỏng vấn: ${room.ownerName} · Ứng viên: ${room.guestName || 'không có'}`;
  const times = `Bắt đầu ${fmtDate(room.createdAt)} · Kết thúc ${fmtDate(room.endedAt)}`;
  const card = h(
    'section',
    { class: 'card' },
    h('div', { class: 'card-head' }, h('h2', null, room.title), h('span', { class: 'badge badge-gray' }, 'Đã kết thúc')),
    h('p', { class: 'muted' }, `${people} · ${times}`),
    problem && h('p', null, 'Đề bài: ', h('strong', null, problem.title), ` (${DIFFICULTY[problem.difficulty]})`),
    room.isOwner && reviewBlock(room),
  );

  // Chỉ hai người trong phòng mới được xem bài làm.
  if (room.isMember) {
    const language = LANG_LABEL[room.language] || room.language;
    card.append(
      h('h3', null, 'Các lần nộp bài'),
      submissionsTable(room.submissions || []),
      h('h3', null, `Code cuối cùng (${language})`),
      room.finalCode
        ? h('pre', { class: 'block final-code' }, room.finalCode)
        : h('p', { class: 'muted' }, 'Không có code nào được lưu.'),
    );
  }
  card.append(h('a', { class: 'btn btn-primary', href: '/', 'data-link': true }, 'Về trang chính'));

  root.replaceChildren(header(), h('main', { class: 'container' }, card));
}
