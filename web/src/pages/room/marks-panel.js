// Tab "Đánh dấu": danh sách các vùng code được đánh dấu, đồng thời tô nền các vùng đó trong trình soạn thảo.
import { h } from '../../dom.js';
import { icon } from '../../icons.js';
import { monaco } from '../../editor/editor.js';
import { removeMark, resolveMark } from '../../collab/marks.js';
import { COLOR } from './constants.js';

// Trả về { el, attachEditor, render, queueRender }.
export function createMarksPanel(ctx) {
  const el = h('div', { class: 'panel' });
  let decorations = null; // nhóm các vùng tô nền trong Monaco
  let queued = false;

  // Gọi sau khi trình soạn thảo đã được tạo.
  function attachEditor() {
    decorations = ctx.ed.editor.createDecorationsCollection();
  }

  // Đổi một đánh dấu thành vùng (dòng, cột) trong trình soạn thảo. Trả null nếu đoạn code đã bị xóa.
  function rangeOf(mark) {
    const position = resolveMark(ctx.collab, mark);
    if (!position) return null;
    const from = ctx.ed.model.getPositionAt(position.start);
    const to = ctx.ed.model.getPositionAt(position.end);
    return new monaco.Range(from.lineNumber, from.column, to.lineNumber, to.column);
  }

  function goTo(range) {
    ctx.ed.editor.revealRangeInCenter(range); // cuộn tới đoạn code
    ctx.ed.editor.setSelection(range); // và bôi đen nó
    ctx.ed.editor.focus();
  }

  // Một mục trong danh sách.
  function item(mark, range) {
    let where = ' · đã bị xóa';
    let snippet = '';
    if (range) {
      where = ` · dòng ${range.startLineNumber}`;
      if (range.endLineNumber > range.startLineNumber) where = where + `-${range.endLineNumber}`;
      // Trích tối đa 80 ký tự của đoạn code, gộp các khoảng trắng liền nhau thành một dấu cách.
      snippet = ctx.ed.model.getValueInRange(range).trim().replace(/\s+/g, ' ').slice(0, 80);
    }
    const canRemove = mark.authorId === ctx.me.id || ctx.room.isOwner;

    return h(
      'div',
      { class: range ? 'mark-item' : 'mark-item gone', style: { '--c': COLOR[mark.role] } },
      h(
        'button',
        { class: 'mark-go', disabled: !range, title: 'Tới đoạn code này', onClick: () => goTo(range) },
        h('div', { class: 'mark-meta' }, h('strong', null, mark.author), where),
        snippet && h('code', null, snippet),
        mark.note && h('p', null, mark.note),
      ),
      canRemove && h('button', { class: 'icon-btn', title: 'Bỏ đánh dấu', onClick: () => removeMark(ctx.collab, mark.id) }, icon('x')),
    );
  }

  function render() {
    const highlights = [];
    const items = [];
    for (const mark of ctx.collab.marks.toArray()) {
      const range = rangeOf(mark);
      if (range) {
        highlights.push({
          range,
          options: {
            className: `code-mark code-mark-${mark.role}`, // class CSS tô nền (xem styles/room-editor.css)
            hoverMessage: { value: `${mark.author} đánh dấu đoạn này` }, // chữ hiện khi rê chuột vào
          },
        });
      }
      items.push(item(mark, range));
    }

    if (decorations) decorations.set(highlights);
    ctx.tabs.setCount('marks', items.length);

    const hint = 'Bôi đen một đoạn code rồi bấm "Đánh dấu" để người kia thấy ngay đoạn bạn đang hỏi.';
    if (items.length === 0) items.push(h('p', { class: 'empty' }, 'Chưa có đánh dấu nào.'));
    el.replaceChildren(h('p', { class: 'muted' }, hint), ...items);
  }

  // Code thay đổi liên tục khi gõ. Thay vì vẽ lại ngay ở mỗi phím, hẹn vẽ một lần sau khi
  // trình soạn thảo đã cập nhật xong nội dung (setTimeout 0 = "ngay sau các việc đang dở").
  function queueRender() {
    if (queued) return;
    queued = true;
    setTimeout(() => {
      queued = false;
      if (!ctx.page.disposed) render();
    }, 0);
  }

  return { el, attachEditor, render, queueRender };
}
