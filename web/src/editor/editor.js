// Trình soạn code Monaco (phần lõi của VS Code), gắn với tài liệu dùng chung.
import * as monaco from 'monaco-editor';
// Mỗi dòng dưới đây nạp phần tô màu cú pháp cho một ngôn ngữ.
import 'monaco-editor/esm/vs/basic-languages/javascript/javascript.contribution.js';
import 'monaco-editor/esm/vs/basic-languages/python/python.contribution.js';
import 'monaco-editor/esm/vs/basic-languages/cpp/cpp.contribution.js';
import 'monaco-editor/esm/vs/basic-languages/java/java.contribution.js';
// "?worker" là cú pháp của Vite: nạp file này thành một luồng chạy nền (Web Worker).
import EditorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';
// MonacoBinding nối hai chiều giữa Monaco và tài liệu Yjs: gõ ở đâu, bên kia cập nhật theo.
import { MonacoBinding } from 'y-monaco';
import { watchRemoteCursors } from './cursors.js';

export { monaco };

// Monaco cần một luồng nền để tính toán mà không làm đơ giao diện.
self.MonacoEnvironment = {
  getWorker: () => new EditorWorker(),
};

monaco.editor.defineTheme('codemeet', {
  base: 'vs', // "vs" là bộ màu nền sáng có sẵn của Monaco, ở đây chỉ chỉnh thêm vài màu
  inherit: true,
  rules: [],
  colors: {
    'editor.background': '#ffffff',
    'editor.lineHighlightBackground': '#f5f7fb',
    'editorLineNumber.foreground': '#a0a8b8',
  },
});

const LF = monaco.editor.EndOfLineSequence.LF;

// container: phần tử HTML chứa trình soạn thảo. Trả về { editor, model, setLanguage, dispose }.
export function createEditor(container, collab, language) {
  const model = monaco.editor.createModel('', language); // model: phần nội dung văn bản
  const editor = monaco.editor.create(container, {
    model,
    theme: 'codemeet',
    automaticLayout: true, // tự co giãn theo kích thước khung chứa
    fontSize: 14,
    fontFamily: "'Cascadia Code', Consolas, 'Courier New', monospace",
    minimap: { enabled: false },
    scrollBeyondLastLine: false,
    tabSize: 4,
    padding: { top: 10 },
    fixedOverflowWidgets: true,
  });

  // Vị trí ký tự trong tài liệu dùng chung tính theo xuống dòng kiểu "\n" (1 ký tự).
  // Windows mặc định dùng "\r\n" (2 ký tự). Nếu để vậy, vị trí giữa hai máy sẽ lệch nhau, nên ép về "\n".
  model.setEOL(LF);
  const binding = new MonacoBinding(collab.ytext, model, new Set([editor]), collab.awareness);
  model.setEOL(LF);
  const eolGuard = model.onDidChangeContent(() => {
    if (model.getEOL() !== '\n') model.setEOL(LF);
  });

  const stopCursors = watchRemoteCursors(collab);

  return {
    editor,
    model,
    setLanguage(lang) {
      monaco.editor.setModelLanguage(model, lang);
    },
    dispose() {
      stopCursors();
      eolGuard.dispose();
      binding.destroy();
      editor.dispose();
      model.dispose();
    },
  };
}
