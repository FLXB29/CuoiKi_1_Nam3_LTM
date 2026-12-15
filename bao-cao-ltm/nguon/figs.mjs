// Vẽ 2 sơ đồ mới của báo cáo Lập trình mạng bằng SVG rồi chụp thành PNG bằng Chrome headless.
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import os from 'node:os';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const BROWSER = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const INK = '#1f2733';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function text(x, y, s, o = {}) {
  const lines = String(s).split('\n'); const size = o.size || 17; const lh = size * 1.3;
  const y0 = y - ((lines.length - 1) * lh) / 2;
  return `<text x="${x}" y="${y0}" font-size="${size}" fill="${o.fill || INK}" text-anchor="${o.anchor || 'middle'}" dominant-baseline="middle" font-weight="${o.bold ? 700 : 400}" font-style="${o.italic ? 'italic' : 'normal'}">` +
    lines.map((l, i) => `<tspan x="${x}" dy="${i ? lh : 0}">${esc(l)}</tspan>`).join('') + '</text>';
}
function box(x, y, w, h, title, sub, o = {}) {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${o.fill || '#fff'}" stroke="${INK}" stroke-width="1.6" ${o.dash ? 'stroke-dasharray="8 6"' : ''}/>`;
  if (sub) s += text(x + w / 2, y + 22, title, { bold: true }) + text(x + w / 2, y + 22 + (h - 22) / 2, sub, { size: 15, fill: '#444' });
  else if (title) s += text(x + w / 2, y + h / 2, title, { bold: true });
  return s;
}
function arrow(x1, y1, x2, y2, o = {}) {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="${o.sw || 1.6}" ${o.dash ? 'stroke-dasharray="7 5"' : ''} marker-end="url(#m)" ${o.both ? 'marker-start="url(#ms)"' : ''}/>`;
}
function svg(w, h, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" font-family="Arial, Helvetica, sans-serif"><defs>` +
    `<marker id="m" markerWidth="12" markerHeight="10" refX="11" refY="5" orient="auto"><path d="M0 0L12 5L0 10z" fill="${INK}"/></marker>` +
    `<marker id="ms" markerWidth="12" markerHeight="10" refX="1" refY="5" orient="auto"><path d="M12 0L0 5L12 10z" fill="${INK}"/></marker>` +
    `</defs><rect width="${w}" height="${h}" fill="#fff"/>${body}</svg>`;
}

const F = {};
{ // Kiến trúc tổng thể
  let b = '';
  b += `<rect x="25" y="135" width="825" height="365" fill="none" stroke="#888" stroke-width="1.4" stroke-dasharray="9 6"/>` + text(40, 168, 'Máy chủ (kiến trúc hướng dịch vụ)', { anchor: 'start', bold: true, size: 15, fill: '#555' });
  b += box(40, 25, 230, 70, 'Trình duyệt A\n(người phỏng vấn)') + box(840, 25, 230, 70, 'Trình duyệt B\n(ứng viên)');
  b += arrow(270, 68, 840, 68, { both: true, sw: 3 }) + text(555, 42, 'WebRTC nối thẳng (P2P) trên UDP: SRTP + DataChannel');
  b += box(330, 175, 440, 70, 'API Gateway – HTTPS :8443 (TLS 1.3)', 'định tuyến REST, chuyển tiếp WebSocket', { fill: '#f2f2f2' });
  b += arrow(160, 95, 400, 175, { both: true }) + text(335, 112, 'HTTPS + WSS', { size: 15 });
  b += arrow(880, 95, 700, 175, { both: true }) + text(745, 118, 'HTTPS + WSS', { size: 15 });
  const sv = [['Auth :4001', 'tài khoản, JWT'], ['Room :4002', 'phòng, báo hiệu'], ['Problem :4003', 'đề bài, bộ test'], ['Judge :4004', 'chạy và chấm code']];
  sv.forEach(([t, s], i) => { const x = 50 + i * 195; b += box(x, 300, 170, 75, t, s) + arrow(550, 245, x + 85, 300); });
  b += text(560, 272, 'HTTP/JSON', { size: 15, italic: true });
  b += box(50, 425, 560, 55, 'PostgreSQL: schema auth, room, problem', null, { fill: '#f2f2f2' });
  [135, 330, 525].forEach((x) => { b += arrow(x, 375, x, 425); });
  b += box(635, 420, 200, 68, 'Máy chấm Java :4005', 'skeleton RMI', { fill: '#f2f2f2' });
  b += arrow(720, 375, 720, 420) + text(732, 400, 'RMI qua HTTPS', { anchor: 'start', size: 14, italic: true });
  b += box(880, 175, 190, 70, 'STUN / TURN', 'Metered Open Relay') + arrow(960, 95, 960, 175, { both: true, dash: true });
  F.arch = svg(1100, 515, b);
}
{ // Đường hầm RMI qua HTTPS
  let b = '';
  b += box(20, 95, 200, 95, 'Judge (Node.js)', 'remote.mjs');
  b += box(275, 95, 225, 95, 'GradeClient + HttpsStub', 'stub phía gọi (Java)');
  b += box(585, 95, 200, 95, 'API Gateway :8443', 'kết thúc TLS', { fill: '#f2f2f2' });
  b += box(860, 95, 225, 95, 'TunnelServer :4005', 'skeleton + registry\n→ GraderImpl.grade()');
  b += arrow(220, 142, 275, 142) + arrow(500, 142, 585, 142, { sw: 3 }) + arrow(785, 142, 860, 142);
  b += text(247, 70, 'gọi tiến trình', { size: 14 }) + text(542, 70, 'HTTPS POST\n/api/rmi', { size: 14, bold: true }) + text(822, 70, 'HTTP\nnội bộ', { size: 14 });
  b += `<rect x="20" y="220" width="1065" height="62" fill="#fff8dc" stroke="#c9a94a" stroke-width="1.2"/>`;
  b += text(552, 251, 'Thân yêu cầu: Invocation {tên đối tượng, tên phương thức, tham số} đã tuần tự hoá  ·  Tiêu đề: X-Rmi-Key\nPhản hồi: Reply {GradeResult hoặc ngoại lệ} – stub trả lại cho nơi gọi như một lời gọi hàm thường', { size: 15 });
  F.rmi = svg(1105, 300, b);
}

mkdirSync(path.join(HERE, 'fig'), { recursive: true });
const tmp = path.join(HERE, 'fig', '_tmp'); mkdirSync(tmp, { recursive: true });
for (const [name, s] of Object.entries(F)) {
  const [, w, h] = s.match(/width="(\d+)" height="(\d+)"/).map(Number);
  const html = path.join(tmp, name + '.html');
  writeFileSync(html, `<!doctype html><html><body style="margin:0;background:#fff">${s}</body></html>`);
  const out = path.join(HERE, 'fig', name + '.png');
  const r = spawnSync(BROWSER, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', `--user-data-dir=${path.join(os.tmpdir(), 'codemeet-fig-profile')}`, '--force-device-scale-factor=2', `--window-size=${w},${h}`, `--screenshot=${out}`, 'file:///' + html.replace(/\\/g, '/')], { encoding: 'utf8' });
  console.log(name, r.status === 0 ? `${w}x${h}` : r.stderr.slice(-300));
}
rmSync(tmp, { recursive: true, force: true });
