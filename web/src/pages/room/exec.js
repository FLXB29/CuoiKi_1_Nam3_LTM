// Hai nút "Chạy thử" và "Nộp bài", cùng việc hiển thị kết quả cho cả hai người trong phòng.
import { api } from '../../api.js';
import { h } from '../../dom.js';
import { icon } from '../../icons.js';
import { resultNodes } from './result-view.js';

// Trả về { runBtn, submitBtn, execute, onStart, onResult, refresh }.
export function createExec(ctx) {
  let busy = false;
  let guardTimer = null;
  const shownIds = []; // các lượt chạy đã hiển thị, để không hiện hai lần

  const runBtn = h('button', { class: 'btn btn-run', title: 'Chạy với dữ liệu ở tab "Dữ liệu vào" (Ctrl+Enter)' }, icon('play'), 'Chạy thử');
  const submitBtn = h('button', { class: 'btn btn-primary' }, icon('check'), 'Nộp bài');
  runBtn.addEventListener('click', () => execute('run'));
  submitBtn.addEventListener('click', () => execute('submit'));

  // Bật/tắt nút theo trạng thái hiện tại. Nộp bài cần phòng đã chọn đề.
  function refresh() {
    runBtn.disabled = busy;
    submitBtn.disabled = busy || !ctx.room.problemId;
    submitBtn.title = ctx.room.problemId ? 'Chấm bằng bộ test của đề' : 'Phòng chưa chọn đề bài';
  }

  function setBusy(value) {
    busy = value;
    refresh();
  }

  function showSpinner(text) {
    ctx.consoleBox.setOutput([h('div', { class: 'running' }, h('div', { class: 'spinner small' }), text)]);
  }

  // Mình bấm chạy. kind: 'run' hoặc 'submit'.
  async function execute(kind) {
    if (busy) return;
    const body = { language: ctx.currentLang(), code: ctx.collab.ytext.toString() };
    if (kind === 'run') body.stdin = ctx.consoleBox.getStdin();

    setBusy(true);
    showSpinner(kind === 'run' ? 'Đang chạy…' : 'Đang chấm bài…');
    try {
      const message = await api(`/rooms/${ctx.code}/${kind}`, { method: 'POST', body });
      onResult(message); // thường bản phát qua WebSocket đã tới trước; onResult tự bỏ qua bản trùng
    } catch (err) {
      onResult({ kind, by: { id: ctx.me.id }, language: body.language, error: err.message });
    }
  }

  // Người kia bấm chạy: khóa nút và báo đang chạy.
  function onStart(msg) {
    if (msg.by.id === ctx.me.id) return;
    setBusy(true);
    showSpinner(`${msg.by.name} đang ${msg.kind === 'run' ? 'chạy code' : 'nộp bài'}…`);
    // Phòng khi kết quả không bao giờ về (rớt mạng): sau 100 giây tự mở khóa nút.
    clearTimeout(guardTimer);
    guardTimer = setTimeout(() => setBusy(false), 100000);
  }

  // Có kết quả (của mình hoặc của người kia).
  function onResult(msg) {
    if (msg.id) {
      if (shownIds.includes(msg.id)) return;
      shownIds.push(msg.id);
    }
    clearTimeout(guardTimer);
    setBusy(false);
    ctx.consoleBox.setOutput(resultNodes(msg, ctx.me.id));
  }

  ctx.page.cleanups.push(() => clearTimeout(guardTimer));
  return { runBtn, submitBtn, execute, onStart, onResult, refresh };
}
