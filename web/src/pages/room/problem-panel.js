// Tab "Đề bài": nội dung đề, các ví dụ. Người phỏng vấn có thêm ô đổi đề.
import { api } from '../../api.js';
import { h } from '../../dom.js';
import { toast, DIFFICULTY } from '../../ui.js';
import { renderRich } from '../../rich.js';

function sampleBlock(sample, index) {
  return h(
    'div',
    { class: 'sample' },
    h('h4', null, `Ví dụ ${index + 1}`),
    h('small', null, 'Dữ liệu vào'),
    h('pre', null, sample.input),
    h('small', null, 'Kết quả mong đợi'),
    h('pre', null, sample.expected),
  );
}

function problemView(problem) {
  const hidden = problem.testCount - problem.samples.length;
  return h(
    'div',
    { class: 'problem' },
    h('h3', null, problem.title, ' ', h('span', { class: `badge diff-${problem.difficulty}` }, DIFFICULTY[problem.difficulty])),
    h('div', { class: 'rich' }, renderRich(problem.description)),
    problem.samples.map(sampleBlock),
    h('p', { class: 'muted' }, `Bài nộp được chấm bằng ${problem.testCount} test (${hidden} test ẩn).`),
  );
}

// Trả về { el, load }.
export function createProblemPanel(ctx) {
  const el = h('div', { class: 'panel' });
  let allProblems = null; // danh sách đề cho ô chọn, chỉ tải một lần và chỉ cho người phỏng vấn

  // Ô chọn đề. Đổi đề thì gọi API; máy chủ sẽ báo cho cả phòng qua sự kiện 'room-updated'.
  function problemPicker() {
    const select = h('select', { 'aria-label': 'Chọn đề bài' }, h('option', { value: '' }, 'Không chọn đề (tự do)'));
    for (const p of allProblems || []) {
      select.append(h('option', { value: p.id }, `${p.title} (${DIFFICULTY[p.difficulty]})`));
    }
    select.value = ctx.room.problemId || '';

    select.addEventListener('change', async () => {
      try {
        await api(`/rooms/${ctx.code}`, { method: 'PATCH', body: { problemId: select.value || null } });
      } catch (err) {
        toast(err.message, 'error');
        select.value = ctx.room.problemId || ''; // đổi không được thì trả ô chọn về giá trị cũ
      }
    });
    return h('div', { class: 'field' }, h('label', null, 'Đề bài của phòng (chỉ bạn đổi được)'), select);
  }

  function render() {
    const children = [];
    if (ctx.room.isOwner) children.push(problemPicker());

    if (ctx.problem) {
      children.push(problemView(ctx.problem));
    } else {
      const hint = ctx.room.isOwner
        ? 'Phòng đang ở chế độ tự do. Chọn một đề ở trên để ứng viên thấy đề và nộp bài chấm tự động.'
        : 'Người phỏng vấn chưa chọn đề. Hai bạn vẫn có thể cùng viết và chạy thử code.';
      children.push(h('p', { class: 'muted' }, hint));
    }
    el.replaceChildren(...children);
    ctx.exec.refresh(); // nút "Nộp bài" chỉ bật khi phòng có đề
  }

  // Tải đề hiện tại của phòng rồi vẽ lại.
  async function load() {
    const id = ctx.room.problemId;
    try {
      ctx.problem = id ? await api(`/problems/${id}`) : null;
      if (ctx.room.isOwner && !allProblems) allProblems = await api('/problems');
    } catch {
      ctx.problem = null;
    }
    // Trong lúc chờ, có thể người dùng đã rời trang hoặc đề lại vừa bị đổi lần nữa.
    if (ctx.page.disposed || id !== ctx.room.problemId) return;
    render();
  }

  return { el, load };
}
