// Cột trái của phòng: ba tab "Đề bài", "Đánh dấu", "Chat". Mỗi lúc chỉ hiện một bảng.
import { h } from '../../dom.js';

const TABS = [
  { key: 'problem', label: 'Đề bài' },
  { key: 'marks', label: 'Đánh dấu' },
  { key: 'chat', label: 'Chat' },
];

// Trả về { el, show, setCount, active }.
export function createSideTabs(ctx) {
  // Bảng nội dung của từng tab, do các file khác tạo ra.
  const panels = {
    problem: ctx.problemPanel.el,
    marks: ctx.marksPanel.el,
    chat: ctx.chatPanel.el,
  };
  const buttons = {};
  let activeKey = 'problem';

  function show(key) {
    activeKey = key;
    for (const tab of TABS) {
      panels[tab.key].hidden = tab.key !== key;
      // classList.toggle(tên, điều kiện): thêm class nếu điều kiện đúng, gỡ nếu sai.
      buttons[tab.key].classList.toggle('active', tab.key === key);
    }
    if (key === 'chat') ctx.chatPanel.onShow();
  }

  // Con số nhỏ bên cạnh tên tab (số đánh dấu, số tin chưa đọc). 0 thì ẩn.
  function setCount(key, count) {
    const badge = buttons[key].querySelector('.count');
    badge.hidden = count === 0;
    badge.textContent = count;
  }

  const bar = h('div', { class: 'tabs' });
  for (const tab of TABS) {
    const button = h(
      'button',
      { class: 'tab', onClick: () => show(tab.key) },
      h('span', null, tab.label),
      h('b', { class: 'count', hidden: true }),
    );
    buttons[tab.key] = button;
    bar.append(button);
  }

  const el = h('aside', { class: 'side-left' }, bar, panels.problem, panels.marks, panels.chat);

  return {
    el,
    show,
    setCount,
    active: () => activeKey,
  };
}
