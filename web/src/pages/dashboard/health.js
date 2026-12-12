// Dòng "Tình trạng dịch vụ" ở cuối bảng điều khiển: mỗi service một chấm xanh (đang chạy) hoặc đỏ (ngừng).
// Số liệu lấy từ /api/health của gateway, nơi gateway đi hỏi từng service.
import { api } from '../../api.js';
import { h } from '../../dom.js';

const LABELS = { gateway: 'Gateway', auth: 'Auth', room: 'Room', problem: 'Problem', judge: 'Judge' };

// Trả về { el, load }.
export function createHealth(state) {
  const el = h('div', { class: 'health' });

  async function load() {
    let report;
    try {
      report = await api('/health');
    } catch {
      return; // không hỏi được thì giữ nguyên hiển thị cũ
    }
    if (!state.alive) return;

    const items = [];
    for (const key of Object.keys(LABELS)) {
      const status = report[key] || { up: false };
      const text = status.up ? LABELS[key] : `${LABELS[key]} (ngừng)`;
      items.push(h('span', { class: status.up ? 'health-item up' : 'health-item down' }, h('i'), text));
    }
    el.replaceChildren(...items);
  }

  return { el, load };
}
