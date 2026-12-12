// Bảng "Thông số đường truyền" ở cột phải, cập nhật mỗi 2 giây.
// Đây là chỗ nhìn thấy rõ kết nối là P2P trực tiếp hay đi vòng, dùng UDP hay TCP, trễ bao nhiêu.
import { h } from '../../dom.js';
import { readStats, speedKbps } from './stats-read.js';

function row(label, value, tooltip) {
  return h('div', { class: 'stat', title: tooltip || '' }, h('span', null, label), h('strong', null, value));
}

// Trả về { el, start }.
export function createStats(ctx) {
  const el = h('div', { class: 'stats' });
  let previous = null; // số liệu lần đo trước, để tính tốc độ

  function showMessage(text) {
    previous = null;
    el.replaceChildren(h('p', { class: 'muted' }, text));
  }

  async function poll() {
    const pc = ctx.link.getPeerConnection();
    if (!pc || pc.connectionState !== 'connected') {
      if (ctx.relayed) {
        ctx.relayed = false;
        ctx.topbar.render();
      }
      showMessage(ctx.peer ? 'Đang thiết lập kết nối…' : 'Thông số đường truyền sẽ hiện khi hai người đã kết nối.');
      return;
    }

    const stats = await readStats(pc);
    // Trong lúc chờ đọc số liệu, kết nối có thể đã đổi hoặc người dùng đã rời trang.
    if (!stats || ctx.page.disposed || ctx.link.getPeerConnection() !== pc) return;

    // Huy hiệu trên thanh trên cùng cũng cần biết đang đi trực tiếp hay qua TURN.
    if (stats.relayed !== ctx.relayed) {
      ctx.relayed = stats.relayed;
      ctx.topbar.render();
    }

    let speed = '…';
    if (previous) {
      const up = speedKbps(stats.bytesSent, previous.bytesSent, stats.timestamp, previous.timestamp);
      const down = speedKbps(stats.bytesReceived, previous.bytesReceived, stats.timestamp, previous.timestamp);
      speed = `↑ ${up} · ↓ ${down} kbps`;
    }
    previous = stats;

    const p2pChannel = ctx.link.transport() === 'p2p';
    el.replaceChildren(
      row(
        'Đường truyền',
        stats.relayed ? 'Qua máy chủ TURN' : 'Trực tiếp (P2P)',
        stats.relayed ? 'Hai máy không nối thẳng được nên dữ liệu đi qua máy chủ chuyển tiếp' : 'Video và code đi thẳng giữa hai máy, không qua máy chủ',
      ),
      row('Giao thức', stats.protocol, 'Giao thức tầng giao vận của đường truyền đang dùng'),
      row('Địa chỉ ICE', `${stats.localType} ↔ ${stats.remoteType}`, 'host: mạng nội bộ · srflx: địa chỉ công khai tìm bằng STUN · relay: máy chủ TURN'),
      row('Độ trễ khứ hồi', stats.rttMs === null ? '…' : `${stats.rttMs} ms`),
      row('Mất gói', stats.lossPercent === null ? '…' : `${stats.lossPercent.toFixed(1)}%`, 'Tỉ lệ gói hình và tiếng bị mất trên đường tới bạn'),
      row('Tốc độ', speed),
      row('Video nhận', stats.videoSize || 'chưa có'),
      row('Kênh code', p2pChannel ? 'Trực tiếp (DataChannel)' : 'Qua máy chủ (dự phòng)', 'Đường đi của nội dung code, con trỏ và chat'),
    );
  }

  function start() {
    poll();
    const timer = setInterval(poll, 2000);
    ctx.page.cleanups.push(() => clearInterval(timer));
  }

  return { el, start };
}
