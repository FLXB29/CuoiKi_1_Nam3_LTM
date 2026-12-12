// Phần giữa của phòng: thanh công cụ (ngôn ngữ, đánh dấu, chạy, nộp), trình soạn code, khung kết quả.
import { h } from '../../dom.js';
import { icon } from '../../icons.js';
import { monaco } from '../../editor/editor.js';
import { TEMPLATES, LANG_LABEL } from '../../templates.js';
import { openMarkDialog } from './mark-dialog.js';

// Trả về { el, editorHost, applyLanguage, attachEditor }.
export function createCodeArea(ctx) {
  const collab = ctx.collab;

  // Ô chọn ngôn ngữ. Ngôn ngữ mà máy chấm chưa cài thì bị khóa.
  const langSelect = h('select', { 'aria-label': 'Ngôn ngữ' });
  for (const id of Object.keys(TEMPLATES)) {
    let installed = true;
    if (ctx.langs.length > 0) {
      const info = ctx.langs.find((lang) => lang.id === id); // tìm ngôn ngữ này trong danh sách của máy chấm
      installed = Boolean(info && info.available);
    }
    const label = installed ? LANG_LABEL[id] : `${LANG_LABEL[id]} (máy chấm chưa cài)`;
    langSelect.append(h('option', { value: id, disabled: !installed }, label));
  }

  // Người dùng đổi ngôn ngữ: ghi vào tài liệu dùng chung để bên kia đổi theo.
  langSelect.addEventListener('change', () => {
    const next = langSelect.value;
    const previous = ctx.currentLang();
    const text = collab.ytext.toString();
    // transact gộp nhiều thay đổi thành một lần cập nhật duy nhất gửi cho người kia.
    collab.doc.transact(() => {
      collab.meta.set('language', next);
      // Chỉ thay code khi người dùng chưa viết gì ngoài code khung, để không xóa mất bài đang làm.
      if (text.trim() === '' || text === TEMPLATES[previous]) {
        collab.ytext.delete(0, collab.ytext.length);
        collab.ytext.insert(0, TEMPLATES[next]);
      }
    });
  });

  // Đưa ngôn ngữ trong tài liệu dùng chung lên giao diện (ô chọn và kiểu tô màu cú pháp).
  function applyLanguage() {
    const lang = ctx.currentLang();
    langSelect.value = lang;
    if (ctx.ed) ctx.ed.setLanguage(lang);
  }

  // Gọi sau khi trình soạn thảo đã được tạo: gắn phím tắt.
  function attachEditor() {
    const editor = ctx.ed.editor;
    // KeyMod.CtrlCmd là Ctrl trên Windows và Cmd trên Mac. Dấu | ghép phím bổ trợ với phím chính.
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => ctx.exec.execute('run'));
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyM, () => openMarkDialog(ctx));
  }

  const markButton = h(
    'button',
    { class: 'btn btn-ghost', title: 'Đánh dấu đoạn code đang bôi đen để hỏi (Ctrl+M)', onClick: () => openMarkDialog(ctx) },
    icon('marker'),
    'Đánh dấu',
  );
  const toolbar = h('div', { class: 'editor-bar' }, langSelect, markButton, h('div', { class: 'spacer' }), ctx.exec.runBtn, ctx.exec.submitBtn);
  const editorHost = h('div', { class: 'editor-host' });
  const el = h('section', { class: 'center' }, toolbar, editorHost, ctx.consoleBox.el);

  return { el, editorHost, applyLanguage, attachEditor };
}
