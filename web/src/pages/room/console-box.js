// Khung phía dưới trình soạn code, có hai tab: "Kết quả" (đầu ra khi chạy) và "Dữ liệu vào" (stdin).
import { h } from '../../dom.js';

// Trả về { el, show, setOutput, getStdin }.
export function createConsoleBox() {
  const hint = 'Bấm "Chạy thử" để chạy code với dữ liệu ở tab "Dữ liệu vào". Kết quả hiện cho cả hai người.';
  const output = h('div', { class: 'console-out' }, h('p', { class: 'empty' }, hint));
  const stdin = h('textarea', {
    class: 'console-in',
    hidden: true,
    spellcheck: 'false',
    placeholder: 'Dữ liệu đưa vào chương trình qua stdin khi bấm "Chạy thử".',
  });

  const outputTab = h('button', { class: 'tab active', onClick: () => show('output') }, 'Kết quả');
  const stdinTab = h('button', { class: 'tab', onClick: () => show('stdin') }, 'Dữ liệu vào');

  // key: 'output' hoặc 'stdin'
  function show(key) {
    output.hidden = key !== 'output';
    stdin.hidden = key !== 'stdin';
    outputTab.classList.toggle('active', key === 'output');
    stdinTab.classList.toggle('active', key === 'stdin');
  }

  // Thay toàn bộ nội dung tab "Kết quả" bằng các phần tử mới và chuyển sang tab đó.
  function setOutput(nodes) {
    output.replaceChildren(...nodes.filter(Boolean)); // filter(Boolean) bỏ các giá trị rỗng
    show('output');
  }

  function getStdin() {
    return stdin.value;
  }

  const el = h('div', { class: 'console' }, h('div', { class: 'tabs' }, outputTab, stdinTab), output, stdin);
  return { el, show, setOutput, getStdin };
}
