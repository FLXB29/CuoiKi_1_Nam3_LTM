// Hộp thoại thêm đề bài mới, kèm bộ test.
import { api } from '../../api.js';
import { h } from '../../dom.js';
import { icon } from '../../icons.js';
import { toast, modal } from '../../ui.js';

// Một dòng nhập test: dữ liệu vào, kết quả mong đợi, ô "hiện làm ví dụ", nút bỏ.
function testRow(isSample) {
  const row = h(
    'div',
    { class: 'test-edit' },
    h('textarea', { rows: 3, placeholder: 'Dữ liệu vào (stdin)', 'data-field': 'input' }),
    h('textarea', { rows: 3, placeholder: 'Kết quả mong đợi (stdout)', 'data-field': 'expected' }),
    h(
      'div',
      { class: 'test-edit-side' },
      h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: isSample }), 'Hiện làm ví dụ'),
      h('button', { class: 'icon-btn', type: 'button', title: 'Bỏ test này', onClick: () => row.remove() }, icon('x')),
    ),
  );
  return row;
}

// Đọc các test người dùng đã nhập trong khung testsBox.
function readTests(testsBox) {
  const tests = [];
  for (const row of testsBox.children) {
    tests.push({
      input: row.querySelector('[data-field=input]').value,
      expected: row.querySelector('[data-field=expected]').value,
      sample: row.querySelector('input[type=checkbox]').checked,
    });
  }
  return tests;
}

// onSaved(): được gọi sau khi lưu thành công (để tải lại danh sách đề).
export function openProblemDialog(onSaved) {
  const title = h('input', { type: 'text', maxlength: 120, placeholder: 'Ví dụ: Đếm số chẵn trong mảng' });
  const difficulty = h(
    'select',
    null,
    h('option', { value: 'easy' }, 'Dễ'),
    h('option', { value: 'medium' }, 'Trung bình'),
    h('option', { value: 'hard' }, 'Khó'),
  );
  const description = h('textarea', {
    rows: 7,
    placeholder: 'Mô tả đề, định dạng dữ liệu vào/ra, giới hạn.\nDùng `mã` để tô mã và **chữ** để in đậm.',
  });
  const error = h('div', { class: 'form-error', hidden: true });
  const testsBox = h('div', { class: 'tests-edit' }, testRow(true), testRow(false));

  async function save(close) {
    const body = {
      title: title.value,
      difficulty: difficulty.value,
      description: description.value,
      tests: readTests(testsBox),
    };
    try {
      await api('/problems', { method: 'POST', body });
      close();
      toast('Đã lưu đề bài', 'success');
      onSaved();
    } catch (err) {
      error.textContent = err.message;
      error.hidden = false;
    }
  }

  const body = h(
    'div',
    { class: 'form-grid' },
    error,
    h('div', { class: 'field' }, h('label', null, 'Tên đề'), title),
    h('div', { class: 'field' }, h('label', null, 'Độ khó'), difficulty),
    h('div', { class: 'field' }, h('label', null, 'Mô tả'), description),
    h(
      'div',
      { class: 'field' },
      h('label', null, 'Bộ test (chương trình đọc từ stdin, in ra stdout)'),
      testsBox,
      h('button', { class: 'btn btn-ghost', type: 'button', onClick: () => testsBox.append(testRow(false)) }, '+ Thêm test'),
    ),
  );

  modal({
    title: 'Thêm đề bài',
    wide: true,
    body,
    actions: [
      { label: 'Hủy', onClick: (close) => close() },
      { label: 'Lưu đề', kind: 'btn-primary', onClick: save },
    ],
  });
}
