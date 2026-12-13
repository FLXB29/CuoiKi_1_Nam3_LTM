// Dựng phần hiển thị kết quả chạy thử và kết quả chấm bài.
import { h } from '../../dom.js';
import { LANG_LABEL } from '../../templates.js';
import { TEST_STATUS } from './constants.js';

function chip(color, text) {
  return h('span', { class: `chip chip-${color}` }, text);
}

// Kết quả "Chạy thử".
function runNodes(result, who) {
  let badge = chip('green', 'Chạy xong');
  if (result.phase === 'compile') badge = chip('red', 'Lỗi biên dịch');
  else if (result.timedOut) badge = chip('yellow', 'Quá thời gian');
  else if (result.truncated) badge = chip('yellow', 'In ra quá nhiều');
  else if (!result.ok) badge = chip('red', `Lỗi khi chạy (mã thoát ${result.exitCode})`);

  const time = result.timeMs === undefined ? '' : ` · ${result.timeMs} ms`;
  return [
    h('div', { class: 'result-head' }, badge, who + time),
    result.phase !== 'compile' && h('pre', { class: 'out' }, result.stdout || '(chương trình không in gì)'),
    result.stderr && h('pre', { class: 'out err' }, result.stderr),
  ];
}

// Chi tiết một test. Test ví dụ hiện đủ dữ liệu, test ẩn thì không.
function testDetail(test) {
  if (!test.sample) {
    if (test.stderr) return h('div', { class: 'test-detail' }, h('pre', { class: 'err' }, test.stderr));
    return h('div', { class: 'test-detail' }, h('p', { class: 'muted' }, 'Test ẩn: không hiển thị dữ liệu.'));
  }
  return h(
    'div',
    { class: 'test-detail' },
    h('small', null, 'Dữ liệu vào'),
    h('pre', null, test.input),
    h('small', null, 'Mong đợi'),
    h('pre', null, test.expected),
    h('small', null, 'Chương trình in ra'),
    h('pre', null, test.actual || '(không in gì)'),
    test.stderr && h('pre', { class: 'err' }, test.stderr),
  );
}

// Một dòng test. Thẻ <details> của HTML tự có sẵn chức năng bấm để mở/đóng phần chi tiết.
function testRow(test) {
  const failedSample = test.sample && test.status !== 'AC' && test.status !== 'SKIP';
  const kind = test.sample ? '(ví dụ)' : '(ẩn)';
  const time = test.status === 'SKIP' ? '' : `${test.timeMs} ms`;
  return h(
    'details',
    { class: `test test-${test.status}`, open: failedSample }, // test ví dụ bị sai thì mở sẵn
    h(
      'summary',
      null,
      h('span', { class: 'test-name' }, `Test ${test.ord} ${kind}`),
      h('span', { class: 'test-status' }, TEST_STATUS[test.status] || test.status),
      h('span', { class: 'test-time' }, time),
    ),
    testDetail(test),
  );
}

// Kết quả "Nộp bài".
function submitNodes(result, who) {
  // Bài được chấm bởi máy chấm con Java (gọi qua RMI trong đường hầm HTTPS): ghi rõ máy nào đã chấm.
  if (result.via === 'rmi-https') who = `${who} · chấm qua RMI/HTTPS bởi máy "${result.worker}"`;
  if (result.compileError) {
    return [
      h('div', { class: 'result-head' }, chip('red', 'Lỗi biên dịch'), who),
      h('pre', { class: 'out err' }, result.compileError),
    ];
  }
  const allPassed = result.passed === result.total;
  return [
    h('div', { class: 'result-head' }, chip(allPassed ? 'green' : 'red', `Đạt ${result.passed}/${result.total} test`), who),
    h('div', { class: 'tests' }, result.results.map(testRow)),
  ];
}

// msg: tin 'exec-result' từ máy chủ. myId: id của người đang xem. Trả về mảng phần tử để hiển thị.
export function resultNodes(msg, myId) {
  const name = msg.by.id === myId ? 'Bạn' : msg.by.name;
  const who = `${name} · ${LANG_LABEL[msg.language] || ''}`;

  if (msg.error) return [h('div', { class: 'result-head' }, chip('red', 'Không chạy được'), `${who} · ${msg.error}`)];
  if (msg.kind === 'run') return runNodes(msg.result, who);
  return submitNodes(msg.result, who);
}
