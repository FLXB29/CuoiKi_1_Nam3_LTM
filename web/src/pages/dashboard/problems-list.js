// Ngân hàng đề: danh sách đề, xem chi tiết, xóa đề của mình.
import { api } from '../../api.js';
import { h } from '../../dom.js';
import { icon } from '../../icons.js';
import { toast, modal, confirmDialog, DIFFICULTY } from '../../ui.js';
import { renderRich } from '../../rich.js';
import { openProblemDialog } from './problem-dialog.js';

// Một ví dụ vào/ra của đề.
function sampleBlock(sample, index) {
  return h(
    'div',
    { class: 'sample' },
    h('h4', null, `Ví dụ ${index + 1}`),
    h(
      'div',
      { class: 'sample-grid' },
      h('div', null, h('small', null, 'Dữ liệu vào'), h('pre', null, sample.input)),
      h('div', null, h('small', null, 'Kết quả mong đợi'), h('pre', null, sample.expected)),
    ),
  );
}

// Mở hộp thoại xem chi tiết một đề.
async function viewProblem(id) {
  try {
    const p = await api(`/problems/${id}`);
    const hidden = p.testCount - p.samples.length;
    const body = h(
      'div',
      { class: 'problem' },
      h('span', { class: `badge diff-${p.difficulty}` }, DIFFICULTY[p.difficulty]),
      h('div', { class: 'rich' }, renderRich(p.description)),
      p.samples.map(sampleBlock),
      h('p', { class: 'muted' }, `Tổng cộng ${p.testCount} test, trong đó ${hidden} test ẩn.`),
    );
    modal({ title: p.title, wide: true, body });
  } catch (err) {
    toast(err.message, 'error');
  }
}

// onLoaded(list): được gọi mỗi khi tải xong danh sách đề. Trả về { el, load }.
export function createProblemsList(state, onLoaded) {
  const list = h('div', { class: 'list' });

  async function deleteProblem(problem) {
    const ok = await confirmDialog('Xóa đề bài', `Xóa đề "${problem.title}"?`, 'Xóa');
    if (!ok) return;
    try {
      await api(`/problems/${problem.id}`, { method: 'DELETE' });
      load();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  function row(problem) {
    const owner = problem.mine ? 'Đề của bạn' : 'Đề mẫu của hệ thống';
    return h(
      'div',
      { class: 'row' },
      h(
        'div',
        { class: 'row-main' },
        h('div', { class: 'row-title' }, problem.title, h('span', { class: `badge diff-${problem.difficulty}` }, DIFFICULTY[problem.difficulty])),
        h('div', { class: 'row-meta' }, `${problem.testCount} test · ${owner}`),
      ),
      h(
        'div',
        { class: 'row-actions' },
        h('button', { class: 'btn btn-ghost', onClick: () => viewProblem(problem.id) }, 'Xem đề'),
        problem.mine && h('button', { class: 'icon-btn', title: 'Xóa đề', 'aria-label': 'Xóa đề', onClick: () => deleteProblem(problem) }, icon('trash')),
      ),
    );
  }

  async function load() {
    try {
      const problems = await api('/problems');
      if (!state.alive) return;
      list.replaceChildren(...problems.map(row));
      onLoaded(problems);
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
      h('h2', null, 'Ngân hàng đề'),
      h('button', { class: 'btn btn-ghost', onClick: () => openProblemDialog(load) }, '+ Thêm đề'),
    ),
    list,
  );
  return { el, load };
}
