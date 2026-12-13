// Dòng "Tình trạng dịch vụ" ở cuối bảng điều khiển: mỗi service một chấm xanh (đang chạy) hoặc đỏ (ngừng).
// Số liệu lấy từ /api/health của gateway, nơi gateway đi hỏi từng service.
// Cuối dòng có thêm một mục cho biết kết nối tới máy chủ có được mã hóa (HTTPS) hay không.
import { api } from '../../api.js';
import { h } from '../../dom.js';

const LABELS = { gateway: 'Gateway', auth: 'Auth', room: 'Room', problem: 'Problem', judge: 'Judge' };

// Mục HTTPS. info là kết quả của /api/tls-info (xem services/gateway/secure.mjs).
function tlsItem(info) {
  if (!info || !info.secure) {
    return h('span', { class: 'health-item down', title: 'Kết nối tới máy chủ không được mã hóa' }, h('i'), 'HTTP (không mã hóa)');
  }
  // title: dòng chú thích hiện ra khi rê chuột vào.
  const detail = `Bộ mật mã: ${info.cipher}\nChứng chỉ cấp cho: ${info.certificate.subject}\nDo: ${info.certificate.issuer} ký\nHết hạn: ${info.certificate.validTo}`;
  return h('span', { class: 'health-item up', title: detail }, h('i'), `HTTPS · ${info.protocol}`);
}

// Trả về { el, load }.
export function createHealth(state) {
  const el = h('div', { class: 'health' });

  async function load() {
    let report;
    let tls = null;
    try {
      report = await api('/health');
      tls = await api('/tls-info');
    } catch {
      if (!report) return; // không hỏi được thì giữ nguyên hiển thị cũ
    }
    if (!state.alive) return;

    const items = [];
    for (const key of Object.keys(LABELS)) {
      const status = report[key] || { up: false };
      const text = status.up ? LABELS[key] : `${LABELS[key]} (ngừng)`;
      items.push(h('span', { class: status.up ? 'health-item up' : 'health-item down' }, h('i'), text));
    }
    items.push(tlsItem(tls));
    el.replaceChildren(...items);
  }

  return { el, load };
}
