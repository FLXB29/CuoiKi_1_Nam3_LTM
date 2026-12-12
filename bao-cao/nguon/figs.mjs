// Vẽ các sơ đồ của báo cáo bằng SVG (kiểu UML trắng đen như draw.io) rồi chụp thành PNG bằng trình duyệt headless.
import { writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import os from 'node:os';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const BROWSER = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const INK = '#1f2733', GRAY = '#f2f2f2', NOTE = '#fff2cc', NOTE_LINE = '#d6b656', DIM = '#8a8f98';
const FONT = 'Helvetica, Arial, sans-serif';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// ---------- các hình cơ bản ----------
const FS = 1.15; // hệ số phóng chữ chung
function text(x, y, s, o = {}) {
  const lines = String(s).split('\n'); const size = (o.size || 15) * FS; const lh = o.lh || size * 1.3;
  const y0 = y - ((lines.length - 1) * lh) / 2;
  return `<text x="${x}" y="${y0}" font-size="${size}" fill="${o.fill || INK}" text-anchor="${o.anchor || 'middle'}" dominant-baseline="middle" font-weight="${o.bold ? 700 : 400}" font-style="${o.italic ? 'italic' : 'normal'}">` +
    lines.map((l, i) => `<tspan x="${x}" dy="${i ? lh : 0}">${esc(l)}</tspan>`).join('') + '</text>';
}
function rect(x, y, w, h, o = {}) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 0}" fill="${o.fill || '#fff'}" stroke="${o.stroke || INK}" stroke-width="${o.sw || 1.6}" ${o.dash ? `stroke-dasharray="${o.dash}"` : ''}/>`;
}
function box(x, y, w, h, lbl, o = {}) {
  return rect(x, y, w, h, o) + (lbl ? text(x + w / 2, y + h / 2, lbl, { size: o.size, bold: o.bold, fill: o.color, italic: o.italic }) : '');
}
function ellipse(cx, cy, rx, ry, lbl, o = {}) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${o.fill || '#fff'}" stroke="${INK}" stroke-width="${o.sw || 1.8}"/>` + text(cx, cy, lbl, { size: o.size || 15 });
}
// Người que (actor) với nhãn đậm phía dưới. (x, y) là tâm đầu.
function actor(x, y, lbl, o = {}) {
  const s = o.scale || 1;
  return `<g stroke="${INK}" stroke-width="${2 * s}" fill="none"><circle cx="${x}" cy="${y}" r="${12 * s}" fill="#fff"/>` +
    `<path d="M${x} ${y + 12 * s}V${y + 46 * s}M${x - 22 * s} ${y + 26 * s}H${x + 22 * s}M${x} ${y + 46 * s}L${x - 17 * s} ${y + 72 * s}M${x} ${y + 46 * s}L${x + 17 * s} ${y + 72 * s}"/></g>` +
    (lbl ? text(x, y + 72 * s + 14 + (String(lbl).split('\n').length - 1) * 9, lbl, { size: o.size || 15, bold: true }) : '');
}
const HEAD = { filled: 'url(#mf)', open: 'url(#mo)', hollow: 'url(#mh)', diamond: 'url(#md)', none: '' };
const TAIL = { filled: 'url(#mfs)', open: 'url(#mos)', hollow: 'url(#mhs)', diamond: 'url(#mds)', none: '' };
function line(x1, y1, x2, y2, o = {}) {
  const m = HEAD[o.head || 'none'], ms = TAIL[o.tail || 'none'];
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.color || INK}" stroke-width="${o.sw || 1.6}" ${o.dash ? `stroke-dasharray="${o.dash}"` : ''} ${m ? `marker-end="${m}"` : ''} ${ms ? `marker-start="${ms}"` : ''}/>`;
}
function poly(pts, o = {}) {
  const m = HEAD[o.head || 'none'], ms = TAIL[o.tail || 'none'];
  return `<polyline points="${pts.map((p) => p.join(',')).join(' ')}" fill="none" stroke="${o.color || INK}" stroke-width="${o.sw || 1.6}" ${o.dash ? `stroke-dasharray="${o.dash}"` : ''} ${m ? `marker-end="${m}"` : ''} ${ms ? `marker-start="${ms}"` : ''}/>`;
}
// Nhãn có nền trắng che đường kẻ.
function label(x, y, s, o = {}) {
  const n = String(s).split('\n'); const size = (o.size || 13) * FS;
  const w = Math.max(...n.map((l) => l.length)) * size * 0.54 + 10, h = n.length * size * 1.3 + 4;
  return `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" fill="#fff"/>` + text(x, y, s, { size, italic: o.italic, bold: o.bold, fill: o.fill });
}
// Mũi tên tiện dụng cho các hình kiến trúc: đầu tam giác đặc, tuỳ chọn hai đầu và nhãn.
function arrow(x1, y1, x2, y2, o = {}) {
  let s = line(x1, y1, x2, y2, { head: o.plain ? 'none' : 'filled', tail: o.both ? 'filled' : 'none', dash: o.dash ? '8 5' : '', sw: o.sw, color: o.color });
  if (o.label) s += label(o.lx ?? (x1 + x2) / 2, o.ly ?? (y1 + y2) / 2 - 12, o.label, { size: o.size || 13, italic: o.italic });
  return s;
}
const DEFS = `<defs>
<marker id="mf" viewBox="0 0 10 10" refX="9.5" refY="5" markerWidth="9" markerHeight="9" orient="auto"><path d="M0 0L10 5L0 10z" fill="${INK}"/></marker>
<marker id="mfs" viewBox="0 0 10 10" refX="0.5" refY="5" markerWidth="9" markerHeight="9" orient="auto"><path d="M10 0L0 5L10 10z" fill="${INK}"/></marker>
<marker id="mo" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="10" markerHeight="10" orient="auto"><path d="M1 1L9 5L1 9" fill="none" stroke="${INK}" stroke-width="1.4"/></marker>
<marker id="mos" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="10" markerHeight="10" orient="auto"><path d="M9 1L1 5L9 9" fill="none" stroke="${INK}" stroke-width="1.4"/></marker>
<marker id="mh" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="12" markerHeight="12" orient="auto"><path d="M1 1L11 6L1 11z" fill="#fff" stroke="${INK}" stroke-width="1.2"/></marker>
<marker id="mhs" viewBox="0 0 12 12" refX="1" refY="6" markerWidth="12" markerHeight="12" orient="auto"><path d="M11 1L1 6L11 11z" fill="#fff" stroke="${INK}" stroke-width="1.2"/></marker>
<marker id="md" viewBox="0 0 14 10" refX="13" refY="5" markerWidth="14" markerHeight="10" orient="auto"><path d="M1 5L7 1L13 5L7 9z" fill="${INK}"/></marker>
<marker id="mds" viewBox="0 0 14 10" refX="1" refY="5" markerWidth="14" markerHeight="10" orient="auto"><path d="M1 5L7 1L13 5L7 9z" fill="${INK}"/></marker>
</defs>`;
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="${FONT}">${DEFS}<rect width="${w}" height="${h}" fill="#fff"/>${body}</svg>`;
// Cắt một vùng của hình lớn thành hình riêng (viewBox).
const svgV = (vx, vy, w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vx} ${vy} ${w} ${h}" font-family="${FONT}">${DEFS}<rect x="${vx}" y="${vy}" width="${w}" height="${h}" fill="#fff"/>${body}</svg>`;

// Máy tính (dùng ở các hình kiến trúc).
function pc(x, y, lbl) {
  return rect(x - 34, y - 24, 68, 44, { fill: GRAY, rx: 4 }) + `<rect x="${x - 12}" y="${y + 20}" width="24" height="7" fill="${INK}"/><rect x="${x - 24}" y="${y + 27}" width="48" height="4" rx="2" fill="${INK}"/>` + text(x, y + 46 + (String(lbl).split('\n').length - 1) * 9, lbl, { size: 13.5 });
}

// ---------- ca sử dụng ----------
function dep(x1, y1, x2, y2, kind) {
  return line(x1, y1, x2, y2, { dash: '8 5', head: 'open' }) + label((x1 + x2) / 2, (y1 + y2) / 2 - 12, `<<${kind}>>`, { italic: true, size: 14 });
}
function edgePt(cx, cy, rx, ry, tx, ty) {
  const dx = tx - cx, dy = ty - cy; const k = 1 / Math.sqrt((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry));
  return [cx + dx * k, cy + dy * k];
}
function assoc(ax, ay, cx, cy, rx, ry) { const [x, y] = edgePt(cx, cy, rx, ry, ax, ay); return line(ax, ay, x, y); }

const F = {};

// ===== Biểu đồ ca sử dụng tổng quát =====
{
  const W = 1500, H = 1150; let b = '';
  b += rect(300, 30, 940, 1090) + `<path d="M300 30H820L800 70H300z" fill="${GRAY}" stroke="${INK}" stroke-width="1.6"/>` + text(550, 50, 'Hệ thống phỏng vấn lập trình trực tuyến CodeMeet', { bold: true, size: 17 });
  const RX = 150, RY = 42, RX2 = 160;
  const L = [[520, 135, 'Đăng ký / Đăng nhập\n(email, mật khẩu, JWT)'], [520, 300, 'Tạo buổi phỏng vấn\n& chọn đề bài'], [520, 465, 'Vào phòng & thiết lập\nkết nối ngang hàng'], [520, 630, 'Gọi video, âm thanh\n& chia sẻ màn hình'], [520, 795, 'Soạn code chung,\nđánh dấu & nhắn tin'], [520, 960, 'Chạy thử / Nộp bài\nchấm tự động'], [520, 1065, 'Kết thúc, đánh giá\n& xem lại buổi']];
  const R = [[1010, 110, 'Đăng nhập bằng Google\n(OpenID Connect)'], [1010, 235, 'Quản lý ngân hàng đề\n& bộ test'], [1010, 345, 'Sinh mã phòng 8 ký tự'], [1010, 445, 'Báo hiệu WebSocket\n(SDP, ICE candidate)'], [1010, 545, 'Chuyển tiếp qua TURN\nkhi không nối thẳng được'], [1010, 660, 'Xem thông số\nđường truyền P2P'], [1010, 770, 'Đồng bộ CRDT qua\nRTCDataChannel (UDP)'], [1010, 870, 'Gửi vòng qua WebSocket\nkhi kênh P2P chưa mở'], [1010, 975, 'Chấm theo bộ test\n(gồm test ẩn)'], [1010, 1065, 'Lưu code cuối\n& lịch sử nộp bài']];
  const D = [[0, 0, 'extend'], [1, 1, 'extend'], [1, 2, 'include'], [2, 3, 'include'], [2, 4, 'extend'], [3, 5, 'extend'], [4, 6, 'include'], [4, 7, 'extend'], [5, 8, 'include'], [6, 9, 'include']];
  for (const [li, ri, k] of D) {
    const [lx, ly] = L[li], [rx, ry] = R[ri];
    const p1 = edgePt(lx, ly, RX, RY, rx, ry), p2 = edgePt(rx, ry, RX2, RY, lx, ly);
    b += k === 'include' ? dep(p1[0], p1[1], p2[0], p2[1], k) : dep(p2[0], p2[1], p1[0], p1[1], k);
  }
  const PV = [130, 230], UV = [130, 900], GG = [1385, 300], ST = [1385, 620];
  b += actor(PV[0], PV[1] - 40, 'Người phỏng vấn\n(INTERVIEWER)') + actor(UV[0], UV[1] - 40, 'Ứng viên\n(CANDIDATE)') + actor(GG[0], GG[1] - 40, 'Google\nIdentity') + actor(ST[0], ST[1] - 40, 'Máy chủ\nSTUN / TURN');
  for (const i of [0, 1, 2, 3, 4, 5, 6]) b += assoc(PV[0] + 20, PV[1] + 6, L[i][0], L[i][1], RX, RY);
  for (const i of [2, 3, 4, 5, 6]) b += assoc(UV[0] + 20, UV[1] + 6, L[i][0], L[i][1], RX, RY);
  { const e = edgePt(L[0][0], L[0][1], RX, RY, 240, L[0][1] + 20); b += poly([[UV[0] + 20, UV[1] + 6], [240, UV[1] + 6], [240, L[0][1] + 20], e]); }
  b += assoc(PV[0] + 20, PV[1] + 6, R[1][0], R[1][1], RX2, RY);
  b += assoc(GG[0] - 20, GG[1] + 6, R[0][0], R[0][1], RX2, RY);
  b += assoc(ST[0] - 20, ST[1] + 6, R[3][0], R[3][1], RX2, RY) + assoc(ST[0] - 20, ST[1] + 6, R[4][0], R[4][1], RX2, RY);
  for (const [x, y, l] of L) b += ellipse(x, y, RX, RY, l);
  for (const [x, y, l] of R) b += ellipse(x, y, RX2, RY, l);
  F['f2-1'] = svg(W, H, b);
}

// ===== Các biểu đồ ca sử dụng con =====
function subUC(mainLabel, actorsLeft, rels, o = {}) {
  const n = rels.length; const H = Math.max(440, 130 + n * 105); const W = o.right ? 1460 : 1140;
  const cx = 500, cy = H / 2, RX = 170, RY = 48, RX2 = 180, RY2 = 44, rx = 980;
  let b = '';
  const ys = rels.map((_, i) => cy + (i - (n - 1) / 2) * 105);
  rels.forEach(([, kind, extra], i) => {
    const y = ys[i];
    const p1 = edgePt(cx, cy, RX, RY, rx, y), p2 = edgePt(rx, y, RX2, RY2, cx, cy);
    if (kind === 'include') b += dep(p1[0], p1[1], p2[0], p2[1], 'include');
    else if (kind === 'extend') b += dep(p2[0], p2[1], p1[0], p1[1], 'extend');
    if (extra === 'right' && o.right) b += assoc(W - 150 - 22, o.rightY ?? cy, rx, y, RX2, RY2);
  });
  actorsLeft.forEach(([lbl, ay]) => { const y = ay ?? cy; b += actor(130, y - 50, lbl) + assoc(152, y, cx, cy, RX, RY); });
  if (o.right) b += actor(W - 150, (o.rightY ?? cy) - 50, o.right);
  b += ellipse(cx, cy, RX, RY, mainLabel, { size: 16 });
  rels.forEach(([lbl], i) => { b += ellipse(rx, ys[i], RX2, RY2, lbl); });
  return svg(W, H, b);
}
F['f2-uc1'] = subUC('Đăng nhập &\nĐăng ký tài khoản', [['Người phỏng vấn /\nỨng viên']], [
  ['Chọn vai trò khi đăng ký\n(người phỏng vấn / ứng viên)', 'include'],
  ['Kiểm tra email, mật khẩu\n(bcrypt) & cấp JWT', 'include'],
  ['Đăng nhập bằng Google\n(OpenID Connect)', 'extend', 'right'],
  ['Khoá tạm 10 phút\nsau 8 lần sai', 'extend'],
], { right: 'Google\nIdentity', rightY: 250 });
F['f2-uc2'] = subUC('Tạo buổi phỏng vấn\n& quản lý đề bài', [['Người phỏng vấn']], [
  ['Đặt tên buổi, chọn đề bài\n& ngôn ngữ', 'include'],
  ['Sinh mã phòng 8 ký tự\n& đường liên kết', 'include'],
  ['Thêm / xoá đề bài\ncùng bộ test', 'extend'],
  ['Đổi đề bài trong phòng,\nxoá phòng', 'extend'],
]);
F['f2-uc3'] = subUC('Vào phòng & thiết lập\nkết nối ngang hàng', [['Ứng viên /\nNgười phỏng vấn']], [
  ['Xác thực kênh WebSocket\n(JWT + mã phòng)', 'include'],
  ['Lấy danh sách máy chủ\nSTUN / TURN', 'include', 'right'],
  ['Trao đổi SDP offer/answer\n& ICE candidate', 'include'],
  ['Chuyển tiếp qua TURN\nkhi không nối thẳng được', 'extend', 'right'],
], { right: 'Máy chủ\nSTUN / TURN', rightY: 320 });
F['f2-uc4'] = subUC('Gọi video, âm thanh\n& chia sẻ màn hình', [['Người phỏng vấn /\nỨng viên']], [
  ['Truyền SRTP trực tiếp\ntrên UDP (mã hoá DTLS)', 'include'],
  ['Bật / tắt micro, camera', 'extend'],
  ['Chia sẻ màn hình', 'extend'],
  ['Dò lại đường truyền\n(ICE restart) khi hỏng', 'extend'],
  ['Xem thông số đường truyền', 'extend'],
]);
F['f2-uc5'] = subUC('Soạn code chung,\nđánh dấu & nhắn tin', [['Người phỏng vấn /\nỨng viên']], [
  ['Đồng bộ tài liệu CRDT (Yjs)\nqua RTCDataChannel', 'include'],
  ['Hiển thị con trỏ & vùng chọn\ncủa người kia', 'include'],
  ['Đánh dấu đoạn code\nkèm câu hỏi', 'extend'],
  ['Nhắn tin trong phòng', 'extend'],
  ['Gửi vòng qua WebSocket\nkhi kênh P2P chưa mở', 'extend'],
]);
F['f2-uc6'] = subUC('Chạy thử / Nộp bài\nchấm tự động', [['Người phỏng vấn /\nỨng viên']], [
  ['Chạy thử với dữ liệu vào\ntự nhập', 'extend'],
  ['Lấy bộ test (kể cả test ẩn)\nbằng khoá nội bộ', 'include'],
  ['Biên dịch & chạy trong\ntiến trình có giới hạn', 'include'],
  ['Phát kết quả cho cả phòng\nqua WebSocket', 'include'],
]);
F['f2-uc7'] = subUC('Kết thúc, đánh giá\n& xem lại buổi', [['Người phỏng vấn', 150], ['Ứng viên', 330]], [
  ['Lưu code cuối cùng\n& đóng phòng', 'include'],
  ['Chấm điểm 1–5\n& ghi nhận xét', 'extend'],
  ['Xem lại code & lịch sử\nnộp bài', 'extend'],
]);

// ===== Biểu đồ lớp =====
function cls(x, y, w, name, attrs, ops, o = {}) {
  const hh = o.stereo ? 50 : 36; const ah = attrs.length ? attrs.length * 22 + 12 : 10; const oh = ops.length ? ops.length * 22 + 12 : 10;
  let s = rect(x, y, w, hh + ah + oh) + `<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="${GRAY}" stroke="${INK}" stroke-width="1.6"/>`;
  s += o.stereo ? text(x + w / 2, y + 16, `<<${o.stereo}>>`, { size: 13, italic: true }) + text(x + w / 2, y + 35, name, { bold: true, size: 15, italic: !!o.abstract }) : text(x + w / 2, y + hh / 2, name, { bold: true, size: 15 });
  s += `<line x1="${x}" y1="${y + hh + ah}" x2="${x + w}" y2="${y + hh + ah}" stroke="${INK}" stroke-width="1.6"/>`;
  attrs.forEach((a, i) => { s += text(x + 10, y + hh + 17 + i * 22, a, { anchor: 'start', size: 13.5 }); });
  ops.forEach((a, i) => { s += text(x + 10, y + hh + ah + 17 + i * 22, a, { anchor: 'start', size: 13.5 }); });
  return { svg: s, h: hh + ah + oh, x, y, w, b: y + hh + ah + oh, r: x + w, cx: x + w / 2 };
}
{
  const W = 1560, H = 1250; let b = '';
  b += rect(20, 20, 1000, 1210, { dash: '8 5', stroke: DIM }) + text(190, 40, 'Phía máy chủ – các đối tượng nghiệp vụ', { size: 14, italic: true, fill: '#555' });
  b += rect(1040, 20, 500, 1210, { dash: '8 5', stroke: DIM }) + text(1210, 40, 'Phía trình duyệt – các lớp kết nối', { size: 14, italic: true, fill: '#555' });
  const c = {};
  c.user = cls(360, 70, 320, 'NguoiDung', ['- id: int', '- email: String', '- hoTen: String', '- vaiTro: {interviewer, candidate}', '- matKhauHash: String', '- googleSub: String'], ['+ dangKy(): Token', '+ dangNhap(): Token', '+ dangNhapGoogle(idToken): Token'], { stereo: 'abstract', abstract: true });
  c.pv = cls(50, 420, 320, 'NguoiPhongVan', [], ['+ taoPhong(deBai, ngonNgu): PhongPhongVan', '+ themDeBai(deBai, boTest): void', '+ doiDeBai(phong, deBai): void', '+ ketThuc(phong, diem, nhanXet): void']);
  c.uv = cls(670, 420, 340, 'UngVien', [], ['+ vaoPhong(maPhong): PhongPhongVan', '+ nopBai(code, ngonNgu): LuotNop']);
  c.room = cls(360, 610, 320, 'PhongPhongVan', ['- id: int', '- code: String (8 ký tự)', '- tieuDe: String', '- ownerId, guestId: int', '- problemId: int', '- ngonNgu: String', '- trangThai: {open, ended}', '- docState: byte[] (bản chụp Yjs)', '- finalCode: String', '- rating: int;  feedback: String'], ['+ sinhMa(): String', '+ nhanUngVien(user): boolean', '+ chayThu(code, input): KetQua', '+ nopBai(code): LuotNop', '+ ketThuc(diem, nhanXet): void']);
  c.de = cls(50, 760, 270, 'DeBai', ['- id: int', '- tieuDe: String', '- doKho: {easy, medium, hard}', '- moTa: String', '- createdBy: int'], ['+ layBoTest(noiBo): List<TestCase>']);
  c.test = cls(50, 1030, 270, 'TestCase', ['- ord: int', '- input: String', '- expected: String', '- isSample: boolean'], []);
  c.nop = cls(750, 830, 260, 'LuotNop', ['- id: int', '- roomId: int', '- userId: int', '- ngonNgu: String', '- passed: int;  total: int', '- createdAt: Instant'], []);
  c.judge = cls(720, 1060, 260, 'MayCham', ['- hangDoi: {2 chạy, 20 chờ}', '- gioiHan: {5 s, 100 KB}'], ['+ bienDich(code): void', '+ chamToanBo(tests): KetQua']);
  c.em = cls(1140, 70, 300, 'Emitter', ['- handlers: Map<String, Function[]>'], ['+ on(event, fn): void', '+ emit(event, data): void']);
  c.link = cls(1090, 290, 400, 'RoomLink', ['- socket: SignalSocket', '- rtc: Peer', '- peer: {id, name, role}', '- iceServers: RTCIceServer[]'], ['+ connect(): void', '+ startPeer(initiator): void', '+ sendPeer(data): void', '+ sendWs(message): void', '+ transport(): "p2p" | "ws"']);
  c.sock = cls(1052, 650, 232, 'SignalSocket', ['- ws: WebSocket', '- roomCode: String', '- ready: boolean', '- retryCount: int'], ['+ connect(): void', '+ send(msg): void', '+ close(): void']);
  c.peer = cls(1298, 650, 232, 'Peer', ['- pc: RTCPeerConnection', '- channel: RTCDataChannel', '- initiator: boolean', '- audioLine, videoLine'], ['+ setupChannel(): void', '+ handleSignal(data): void', '+ setTracks(a, v): void', '+ send(bytes): void']);
  c.collab = cls(1090, 960, 400, 'TaiLieuChung (Collab)', ['- doc: Y.Doc', '- ytext: Y.Text  (nội dung code)', '- marks, chat: Y.Array', '- awareness: Awareness (con trỏ)'], ['+ handlePeerData(bytes): void', '+ syncNow(): void', '+ flushSnapshot(): void']);
  for (const k in c) b += c[k].svg;
  // kế thừa
  b += poly([[c.pv.cx, c.pv.y], [c.pv.cx, 390], [c.user.cx, 390], [c.user.cx, c.user.b]], { head: 'hollow' });
  b += poly([[c.uv.cx, c.uv.y], [c.uv.cx, 390], [c.user.cx, 390]]);
  b += poly([[c.link.cx, c.link.y], [c.link.cx, c.em.b]], { head: 'hollow' });
  b += poly([[c.sock.x + 30, c.sock.y], [c.sock.x + 30, 625], [1046, 625], [1046, c.em.y + c.em.h / 2], [c.em.x, c.em.y + c.em.h / 2]], { head: 'hollow' });
  b += poly([[c.peer.r - 30, c.peer.y], [c.peer.r - 30, 625], [1536, 625], [1536, c.em.y + c.em.h / 2], [c.em.r, c.em.y + c.em.h / 2]], { head: 'hollow' });
  // quan hệ nghiệp vụ
  b += poly([[c.pv.cx, c.pv.b], [c.pv.cx, 700], [c.room.x, 700]]) + label(c.pv.cx + 18, c.pv.b + 14, '1', { size: 13 }) + label(c.room.x - 18, 688, '0..*', { size: 13 }) + label(300, 716, '"tạo"', { size: 13 });
  b += poly([[c.uv.cx, c.uv.b], [c.uv.cx, 700], [c.room.r, 700]]) + label(c.uv.cx - 20, c.uv.b + 14, '0..1', { size: 13 }) + label(c.room.r + 20, 688, '0..*', { size: 13 }) + label(760, 716, '"tham gia"', { size: 13 });
  b += poly([[c.room.x, 740], [c.de.cx, 740], [c.de.cx, c.de.y]], { head: 'open' }) + label(c.room.x - 20, 726, '0..*', { size: 13 }) + label(c.de.cx + 26, 750, '0..1', { size: 13 }) + label(280, 756, '"dùng đề"', { size: 13 });
  b += poly([[c.de.cx, c.de.b], [c.de.cx, c.test.y]], { tail: 'diamond' }) + label(c.de.cx + 18, c.de.b + 14, '1', { size: 13 }) + label(c.de.cx + 22, c.test.y - 14, '1..*', { size: 13 }) + label(c.de.cx + 50, (c.de.b + c.test.y) / 2, '"gồm"', { size: 13 });
  b += poly([[c.room.r, 900], [c.nop.x, 900]], { tail: 'diamond' }) + label(c.room.r + 12, 884, '1', { size: 12 }) + label(c.nop.x - 16, 884, '0..*', { size: 12 }) + label((c.room.r + c.nop.x) / 2, 918, '"phát sinh"', { size: 12 });
  b += poly([[c.nop.cx, c.nop.b], [c.nop.cx, c.judge.y]], { dash: '8 5', head: 'open' }) + label(c.nop.cx + 60, (c.nop.b + c.judge.y) / 2, '"chấm bởi"', { size: 13 });
  b += poly([[c.de.r, 1120], [c.judge.x, 1120]], { dash: '8 5', tail: 'open' }) + label(520, 1106, '"lấy bộ test bằng khoá nội bộ"', { size: 13 });
  // thành phần phía trình duyệt
  b += poly([[c.sock.cx, c.link.b + 0], [c.sock.cx, c.sock.y]], { tail: 'diamond' });
  b += poly([[c.peer.cx, c.link.b + 0], [c.peer.cx, c.peer.y]], { tail: 'diamond' });
  b += label(c.sock.cx + 22, c.sock.y - 16, '1', { size: 13 }) + label(c.peer.cx + 26, c.peer.y - 16, '0..1', { size: 13 });
  b += poly([[c.collab.cx, c.collab.y], [c.collab.cx, 625]], { dash: '8 5', head: 'open' }) + label(c.collab.cx + 70, 940, '"gửi / nhận qua"', { size: 13 });
  F['f2-class-a'] = svgV(0, 0, 1036, H, b);
  F['f2-class-b'] = svgV(1030, 0, 520, H, b);
}

// ===== Biểu đồ hoạt động (swimlane) =====
function activity(lanes, H, body) {
  let b = ''; let x = 20;
  lanes.forEach(([name, w], i) => {
    b += text(x + w / 2, 48, name, { bold: true, size: 17 });
    if (i) b += line(x, 24, x, H - 20);
    x += w;
  });
  b += line(20, 76, x, 76);
  return svg(x + 20, H, b + body);
}
const act = (x, y, w, h, l) => box(x - w / 2, y - h / 2, w, h, l, { rx: 12, fill: GRAY, size: 14.5 });
const dec = (x, y, l, w = 200, h = 80) => `<path d="M${x} ${y - h / 2}L${x + w / 2} ${y}L${x} ${y + h / 2}L${x - w / 2} ${y}z" fill="${GRAY}" stroke="${INK}" stroke-width="1.6"/>` + (l ? text(x, y, l, { size: 13.5 }) : '');
const merge = (x, y) => `<path d="M${x} ${y - 20}L${x + 20} ${y}L${x} ${y + 20}L${x - 20} ${y}z" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`;
const start = (x, y) => `<circle cx="${x}" cy="${y}" r="13" fill="${INK}"/>`;
const stop = (x, y) => `<circle cx="${x}" cy="${y}" r="15" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="9" fill="${INK}"/>`;
const flow = (pts, l, lx, ly) => poly(pts, { head: 'filled' }) + (l ? label(lx, ly, l, { size: 13.5 }) : '');

// Hoạt động: đăng nhập
{
  let b = '';
  b += start(290, 110) + flow([[290, 123], [290, 152]]);
  b += act(290, 185, 280, 66, 'Mở trang đăng nhập');
  b += flow([[290, 218], [290, 255]]);
  b += dec(290, 300, 'Đăng nhập bằng\nGoogle hay mật khẩu?', 230, 90);
  b += flow([[175, 300], [160, 300], [160, 387]], 'Mật khẩu', 160, 350);
  b += act(160, 420, 230, 66, 'Nhập email, mật khẩu\nvà bấm Đăng nhập');
  b += flow([[405, 300], [430, 300], [430, 387]], 'Google', 430, 350);
  b += act(430, 420, 230, 66, 'Chọn tài khoản Google,\nnhận ID token');
  b += flow([[160, 453], [160, 520], [270, 520]]) + flow([[430, 453], [430, 520], [310, 520]]);
  b += merge(290, 520) + flow([[310, 520], [730, 520]]);
  b += act(900, 520, 340, 66, 'Dịch vụ Auth nhận yêu cầu\n(POST /login hoặc /google)');
  b += flow([[900, 553], [900, 600]]);
  b += dec(900, 640, 'Loại yêu cầu?', 220, 80);
  b += flow([[790, 640], [720, 640], [720, 727]], 'Mật khẩu', 720, 690);
  b += act(720, 760, 280, 66, 'Tìm tài khoản theo email,\nso sánh mật khẩu với bcrypt');
  b += flow([[1010, 640], [1080, 640], [1080, 727]], 'Token Google', 1080, 690);
  b += act(1080, 760, 300, 66, 'Nhờ Google kiểm tra token;\nso khớp aud, email đã xác minh');
  b += flow([[720, 793], [720, 845]]) + dec(720, 880, 'Hợp lệ?', 170, 70);
  b += flow([[635, 880], [425, 880]], 'Không', 560, 865);
  b += act(290, 880, 270, 60, 'Hiển thị lỗi,\nghi nhận lần nhập sai');
  b += flow([[290, 910], [290, 975]]) + stop(290, 990);
  b += flow([[720, 915], [720, 1060], [880, 1060]], 'Có', 745, 935);
  b += flow([[1080, 793], [1080, 842]]) + dec(1080, 880, 'Đã có\ntài khoản?', 180, 76);
  b += flow([[1080, 918], [1080, 960]], 'Chưa', 1110, 940);
  b += act(1080, 990, 240, 60, 'Hỏi vai trò, tạo\ntài khoản mới');
  b += flow([[1080, 1020], [1080, 1060], [920, 1060]]);
  b += flow([[990, 880], [900, 880], [900, 1040]], 'Có', 965, 865);
  b += merge(900, 1060) + flow([[900, 1080], [900, 1110]]);
  b += act(900, 1140, 300, 60, 'Cấp JWT của hệ thống\n(hạn 7 ngày)');
  b += flow([[750, 1140], [430, 1140]]);
  b += act(290, 1140, 280, 60, 'Lưu phiên làm việc,\nmở trang chính');
  b += flow([[290, 1170], [290, 1225]]) + stop(290, 1240);
  F['f2-act1'] = activity([['Người dùng', 540], ['Hệ thống (dịch vụ Auth, Google)', 680]], 1290, b);
}
// Hoạt động: vào phòng và thiết lập kết nối ngang hàng
{
  let b = ''; const A = 240, R = 680, B = 1120;
  b += start(B, 110) + flow([[B, 123], [B, 152]]);
  b += act(B, 185, 300, 66, 'Mở đường liên kết phòng\n(hoặc nhập mã phòng)');
  b += flow([[B, 218], [B, 262]]) + act(B, 295, 300, 66, 'Lấy danh sách STUN/TURN\n(GET /api/ice)');
  b += flow([[B, 328], [B, 372]]) + act(B, 405, 300, 66, 'Mở WebSocket /ws, gửi\n{type: auth, token, room}');
  b += flow([[970, 405], [810, 405]]) + act(R, 405, 260, 66, 'Kiểm tra JWT,\ntìm phòng theo mã');
  b += flow([[R, 438], [R, 487]]) + dec(R, 530, 'Phòng đang mở\nvà còn chỗ?', 210, 86);
  b += flow([[R, 573], [R, 617]], 'Không', 710, 595);
  b += act(R, 650, 280, 66, 'Gửi error kèm lý do,\nđóng kết nối (mã 4003)');
  b += flow([[820, 650], [970, 650]]) + act(B, 650, 300, 60, 'Hiển thị lý do bị từ chối');
  b += flow([[B, 680], [B, 725]]) + stop(B, 740);
  b += flow([[575, 530], [490, 530], [490, 770], [513, 770]], 'Có', 540, 515);
  b += act(R, 770, 334, 66, 'Giữ chỗ ứng viên\n(UPDATE … WHERE guest_id IS NULL)');
  b += flow([[R, 803], [R, 847]]) + act(R, 880, 280, 66, 'Gửi joined cho B,\npeer-joined cho A');
  b += flow([[540, 880], [400, 880]]) + act(A, 880, 320, 66, 'Tạo RTCPeerConnection, mở sẵn\nđường audio, video, DataChannel');
  b += flow([[820, 880], [970, 880]]) + act(B, 880, 300, 66, 'Nạp bản chụp tài liệu,\nhiện trang phòng');
  b += flow([[A, 913], [A, 957]]) + act(A, 990, 320, 66, 'Tạo offer (SDP), gửi\n{type: signal} lên máy chủ');
  b += flow([[400, 990], [540, 990]]) + act(R, 990, 280, 66, 'Chuyển tiếp nguyên vẹn\ncho người còn lại');
  b += flow([[820, 990], [970, 990]]) + flow([[B, 913], [B, 957]]) + act(B, 990, 300, 66, 'Nhận offer, tạo answer,\ngửi signal');
  b += flow([[B, 1023], [B, 1100], [820, 1100]]);
  b += act(R, 1100, 280, 66, 'Chuyển tiếp answer');
  b += flow([[540, 1100], [400, 1100]]) + act(A, 1100, 320, 66, 'Nhận answer, đặt\nremote description');
  b += flow([[A, 1133], [A, 1177]]) + act(A, 1210, 320, 66, 'Thu thập ICE candidate (STUN),\ngửi qua máy chủ');
  b += flow([[B, 1100], [B, 1177]]) + act(B, 1210, 300, 66, 'Thu thập ICE candidate (STUN),\ngửi qua máy chủ');
  b += act(R, 1210, 280, 66, 'Chuyển tiếp candidate\ntheo cả hai chiều');
  b += poly([[400, 1210], [540, 1210]], { head: 'filled', tail: 'filled' }) + poly([[820, 1210], [970, 1210]], { head: 'filled', tail: 'filled' });
  b += flow([[A, 1243], [A, 1287]]) + dec(A, 1330, 'ICE tìm được cặp\nnối thẳng?', 230, 86);
  b += flow([[125, 1330], [130, 1330], [130, 1415]], 'Có', 150, 1370);
  b += act(130, 1450, 200, 70, 'Nối thẳng: dữ liệu đi\ngiữa hai máy trên UDP');
  b += flow([[355, 1330], [350, 1330], [350, 1415]], 'Không', 330, 1370);
  b += act(350, 1450, 200, 70, 'Đi qua máy chủ TURN\n(ứng viên relay)');
  b += flow([[130, 1485], [130, 1550], [220, 1550]]) + flow([[350, 1485], [350, 1550], [260, 1550]]) + merge(A, 1550);
  b += flow([[A, 1570], [A, 1607]]) + act(A, 1640, 320, 66, 'Bắt tay DTLS; mở SRTP (video,\nâm thanh) và DataChannel (code)');
  b += flow([[A, 1673], [A, 1715]]) + stop(A, 1730);
  F['f2-act2'] = activity([['Trình duyệt A (vào trước)', 440], ['Dịch vụ Room (báo hiệu)', 440], ['Trình duyệt B (vào sau)', 440]], 1780, b);
}
// Hoạt động: nộp bài và chấm tự động
{
  let b = ''; const U = 200, R = 560, J = 920, P = 1250;
  b += start(U, 110) + flow([[U, 123], [U, 152]]) + act(U, 185, 240, 66, 'Bấm Nộp bài\n(code, ngôn ngữ)');
  b += flow([[320, 185], [410, 185]]) + act(R, 185, 300, 66, 'Kiểm tra JWT, thành viên\nphòng, phòng đang mở');
  b += flow([[R, 218], [R, 257]]) + dec(R, 300, 'Phòng đang có\nlượt chạy khác?', 220, 86);
  b += flow([[450, 300], [310, 300]], 'Có', 400, 285) + act(U, 300, 220, 60, 'Nhận mã 409,\nbáo thử lại sau');
  b += flow([[U, 330], [U, 375]]) + stop(U, 390);
  b += flow([[R, 343], [R, 387]], 'Không', 590, 365) + act(R, 420, 300, 66, 'Phát exec-start cho cả phòng\nqua WebSocket');
  b += flow([[R, 453], [R, 497]]) + act(R, 530, 300, 66, 'Gọi Judge POST /submit\n(JWT, problemId, code)');
  b += flow([[710, 530], [760, 530]]) + act(J, 530, 320, 66, 'Gọi Problem lấy bộ test\nbằng khoá nội bộ');
  b += flow([[1080, 530], [1104, 530]]) + act(P, 530, 292, 66, 'Kiểm tra X-Internal-Key,\ntrả toàn bộ test (kể cả ẩn)');
  b += flow([[P, 563], [P, 650], [1080, 650]]) + act(J, 650, 320, 66, 'Xếp vào hàng đợi\n(tối đa 2 chạy, 20 chờ)');
  b += flow([[J, 683], [J, 727]]) + dec(J, 765, 'Hàng đợi đầy?', 200, 76);
  b += flow([[820, 765], [770, 765], [770, 1440], [900, 1440]], 'Có (503)', 790, 745);
  b += flow([[J, 803], [J, 957]], 'Không', 945, 830) + act(J, 990, 320, 66, 'Ghi tệp nguồn vào thư mục tạm,\nbiên dịch (C++, Java)');
  b += flow([[J, 1023], [J, 1070]]) + dec(J, 1110, 'Biên dịch\nthành công?', 200, 80);
  b += flow([[1020, 1110], [1075, 1110], [1075, 1440], [940, 1440]], 'Không', 1050, 1095);
  b += flow([[J, 1150], [J, 1197]], 'Có', 945, 1170) + act(J, 1230, 346, 66, 'Chạy từng test trong tiến trình con\ncó giới hạn 5 s / 100 KB');
  b += flow([[J, 1263], [J, 1307]]) + act(J, 1340, 320, 66, 'Chuẩn hoá & so sánh kết quả,\ntính passed / total');
  b += flow([[J, 1373], [J, 1420]]) + merge(J, 1440);
  b += flow([[J, 1460], [J, 1487]]) + act(J, 1520, 300, 66, 'Trả kết quả {passed, total,\nresults[]} hoặc thông báo lỗi');
  b += flow([[770, 1520], [710, 1520]]) + act(R, 1520, 300, 66, 'Lưu room.submissions\n(nếu chấm được)');
  b += flow([[R, 1553], [R, 1597]]) + act(R, 1630, 300, 66, 'Phát exec-result cho cả phòng\nqua WebSocket');
  b += flow([[410, 1630], [320, 1630]]) + act(U, 1630, 240, 66, 'Hiển thị kết quả\ntừng test');
  b += flow([[U, 1663], [U, 1705]]) + stop(U, 1720);
  F['f2-act3'] = activity([['Trình duyệt', 360], ['Dịch vụ Room', 360], ['Dịch vụ Judge', 360], ['Dịch vụ Problem', 300]], 1770, b);
}

// ===== Biểu đồ tuần tự =====
// parts: [{name, actor?}] ; steps: {f,t,l,ret?} | {self,l} | {note,over:[a,b]} ; acts: [[part, stepFrom, stepTo]] ; frames: [{label, from, to, seps:[{at,label}]}]
function seq(parts, steps, o = {}) {
  const cw = o.cw || 230, mx = 30, top = 30, bh = 56; const X = (i) => mx + cw * i + cw / 2; const W = mx * 2 + cw * parts.length;
  const ys = []; let y = top + bh + 50; let n = 0; let body = ''; let notes = '';
  const msgs = [];
  for (const s of steps) {
    if (s.note) { const x1 = X(s.over[0]) - 100, x2 = X(s.over[1]) + 100; const k = s.note.split('\n').length; const h = 16 + k * 19; notes += box(x1, y - 6, x2 - x1, h, s.note, { fill: NOTE, stroke: NOTE_LINE, size: 13, rx: 3, sw: 1.2 }); ys.push(y); y += h + 26; continue; }
    if (s.frame) { ys.push(y); y += 50; continue; }
    if (s.sep) { ys.push(y); y += 52; continue; }
    n += 1; const lines = s.l.split('\n').length; y += (lines - 1) * 16;
    ys.push(y); msgs.push({ ...s, n, y }); y += 56;
  }
  const H = y + bh + 40;
  // lifelines + hộp đầu/cuối
  parts.forEach((p, i) => {
    const x = X(i);
    body = `<line x1="${x}" y1="${top + bh + 12}" x2="${x}" y2="${H - bh - 40}" stroke="${INK}" stroke-width="1.4" stroke-dasharray="7 6"/>` + body;
    if (p.actor) body += actor(x, top - 2, p.name, { scale: 0.8, size: 14 }) + actor(x, H - bh - 36, p.name, { scale: 0.8, size: 14 });
    else body += box(x - 100, top, 200, bh, p.name, { fill: GRAY, bold: true, size: 14.5 }) + box(x - 100, H - bh - 30, 200, bh, p.name, { fill: GRAY, bold: true, size: 14.5 });
  });
  // thanh kích hoạt
  for (const [pi, a, bIdx] of o.acts || []) { const x = X(pi); body += rect(x - 7, ys[a] - 12, 14, ys[bIdx] - ys[a] + 24, { fill: '#fff' }); }
  // khung alt
  for (const fr of o.frames || []) {
    const y1 = ys[fr.from] - 4, y2 = ys[fr.to] + 22; const x1 = 50, x2 = W - 50;
    body += rect(x1, y1, x2 - x1, y2 - y1) + `<path d="M${x1} ${y1}H${x1 + 52}V${y1 + 20}L${x1 + 44} ${y1 + 28}H${x1}z" fill="${GRAY}" stroke="${INK}" stroke-width="1.4"/>` + text(x1 + 24, y1 + 14, 'alt', { bold: true, size: 13 }) + text(x1 + 70, y1 + 16, fr.label, { anchor: 'start', bold: true, size: 13.5 });
    for (const sp of fr.seps || []) { body += line(x1, ys[sp.at], x2, ys[sp.at], { dash: '7 5' }) + text(x1 + 16, ys[sp.at] + 18, sp.label, { anchor: 'start', bold: true, size: 13.5 }); }
  }
  body += notes;
  // thông điệp
  for (const m of msgs) {
    const yy = m.y;
    if (m.self !== undefined) {
      const x = X(m.self) + 7;
      const ls = m.l.split('\n');
      body += `<path d="M${x} ${yy - 10}h44v26h-40" fill="none" stroke="${INK}" stroke-width="1.6" marker-end="url(#mf)"/>` +
        `<text x="${x + 54}" y="${yy + 3 - (ls.length - 1) * 8}" font-size="13.5" dominant-baseline="middle" text-anchor="start">` + ls.map((l, i) => `<tspan x="${x + 54}" dy="${i ? 16 : 0}">${i === 0 ? `<tspan font-weight="700">${m.n}: </tspan>` : ''}${esc(l)}</tspan>`).join('') + '</text>';
      continue;
    }
    const x1 = X(m.f) + (m.t > m.f ? 7 : -7), x2 = X(m.t) + (m.t > m.f ? -7 : 7);
    body += line(x1, yy, x2, yy, { head: m.ret ? 'open' : 'filled', dash: m.ret ? '7 5' : '' });
    const lines = m.l.split('\n'); const lx = (x1 + x2) / 2; const ly = yy - 10 - (lines.length - 1) * 16;
    body += `<text x="${lx}" y="${ly}" font-size="13.5" dominant-baseline="middle" text-anchor="middle">` + lines.map((l, i) => `<tspan x="${lx}" dy="${i ? 16 : 0}">${i === 0 ? `<tspan font-weight="700">${m.n}: </tspan>` : ''}${esc(l)}</tspan>`).join('') + '</text>';
  }
  return svg(W, H, body);
}
F['f2-seq1'] = seq([{ name: 'Ứng viên', actor: true }, { name: 'Trình duyệt B\n(vào sau)' }, { name: 'Dịch vụ Room\n(WebSocket /ws)' }, { name: 'Trình duyệt A\n(vào trước)' }, { name: 'Máy chủ\nSTUN / TURN' }], [
  { f: 0, t: 1, l: 'Mở đường liên kết phòng' },
  { f: 1, t: 2, l: '{type: "auth", token, room}' },
  { self: 2, l: 'Kiểm tra JWT, phòng đang mở, giữ chỗ ứng viên' },
  { f: 2, t: 1, l: '{type: "joined", peers: [A], snapshot}', ret: true },
  { f: 2, t: 3, l: '{type: "peer-joined", peer: B}', ret: true },
  { self: 3, l: 'Tạo RTCPeerConnection; mở sẵn\naudio, video, DataChannel "collab"' },
  { f: 3, t: 2, l: 'signal {description: offer (SDP)}' },
  { f: 2, t: 1, l: 'signal {offer}  (chuyển tiếp nguyên vẹn)' },
  { f: 1, t: 2, l: 'signal {description: answer (SDP)}' },
  { f: 2, t: 3, l: 'signal {answer}' },
  { f: 3, t: 4, l: 'STUN Binding Request' },
  { f: 4, t: 3, l: 'Binding Response (địa chỉ công khai srflx)', ret: true },
  { f: 1, t: 4, l: 'STUN Binding Request' },
  { f: 4, t: 1, l: 'Binding Response', ret: true },
  { f: 3, t: 2, l: 'signal {candidate}  (nhiều lần)' }, { f: 2, t: 1, l: 'signal {candidate}' },
  { f: 1, t: 2, l: 'signal {candidate}  (nhiều lần)' }, { f: 2, t: 3, l: 'signal {candidate}' },
  { note: 'ICE kiểm tra từng cặp địa chỉ bằng gói STUN trên UDP, chọn cặp thông được; sau đó bắt tay DTLS', over: [1, 3] },
  { frame: true },
  { f: 3, t: 1, l: 'SRTP (video, âm thanh) + SCTP/DTLS (DataChannel) – trực tiếp trên UDP' },
  { f: 1, t: 3, l: 'SRTP + DataChannel' },
  { sep: true },
  { f: 3, t: 4, l: 'TURN Allocate / Send (ứng viên relay)' },
  { f: 4, t: 1, l: 'Chuyển tiếp dữ liệu (relay)', ret: true },
  { f: 1, t: 0, l: 'Hiển thị video và code của người kia', ret: true },
], { cw: 250, acts: [[1, 1, 25], [2, 1, 4], [3, 4, 9], [2, 6, 9], [4, 10, 11], [4, 12, 13], [2, 14, 17], [3, 14, 17], [3, 20, 23], [4, 23, 24]], frames: [{ label: '[ICE chọn được đường nối thẳng (host / srflx)]', from: 19, to: 24, seps: [{ at: 22, label: '[Không nối thẳng được: đi qua TURN]' }] }] });

F['f2-seq2'] = seq([{ name: 'Người dùng', actor: true }, { name: 'Trình duyệt' }, { name: 'Gateway' }, { name: 'Dịch vụ Room' }, { name: 'Dịch vụ Judge' }, { name: 'Dịch vụ Problem' }], [
  { f: 0, t: 1, l: 'Bấm Nộp bài' },
  { f: 1, t: 2, l: 'POST /api/rooms/:code/submit\n(JWT, language, code)' },
  { f: 2, t: 3, l: 'POST /rooms/:code/submit' },
  { self: 3, l: 'Kiểm tra JWT, thành viên phòng, phòng đang mở' },
  { frame: true },
  { f: 3, t: 1, l: 'WebSocket: exec-start (gửi cả phòng)', ret: true },
  { f: 3, t: 4, l: 'POST /submit (JWT, problemId, code)' },
  { f: 4, t: 5, l: 'GET /internal/problems/:id/tests\n(header X-Internal-Key)' },
  { f: 5, t: 4, l: 'Toàn bộ test, kể cả test ẩn', ret: true },
  { self: 4, l: 'Xếp hàng → biên dịch → chạy từng test\ntrong tiến trình con có giới hạn' },
  { f: 4, t: 3, l: '{passed, total, results[]}', ret: true },
  { self: 3, l: 'INSERT room.submissions' },
  { f: 3, t: 1, l: 'WebSocket: exec-result (gửi cả phòng)', ret: true },
  { f: 3, t: 2, l: '200 {exec-result}', ret: true },
  { f: 2, t: 1, l: '200 {exec-result}', ret: true },
  { f: 1, t: 0, l: 'Hiển thị kết quả từng test', ret: true },
  { sep: true },
  { f: 3, t: 2, l: '409 Phòng đang có lượt chạy khác', ret: true },
  { f: 2, t: 1, l: '409', ret: true },
  { f: 1, t: 0, l: 'Báo thử lại sau', ret: true },
], { cw: 222, acts: [[1, 1, 19], [2, 2, 14], [3, 3, 13], [4, 6, 10], [5, 7, 8], [2, 17, 18], [3, 17, 17]], frames: [{ label: '[Hợp lệ và phòng không có lượt chạy khác]', from: 4, to: 19, seps: [{ at: 16, label: '[Phòng đang có một lượt chạy]' }] }] });

F['f2-seq3'] = seq([{ name: 'Người dùng', actor: true }, { name: 'Trình duyệt' }, { name: 'Google Identity\nServices' }, { name: 'Gateway' }, { name: 'Dịch vụ Auth' }, { name: 'PostgreSQL\n(schema auth)' }], [
  { f: 0, t: 1, l: 'Bấm "Đăng nhập bằng Google"' },
  { f: 1, t: 3, l: 'GET /api/auth/config' },
  { f: 3, t: 1, l: '{googleClientId}', ret: true },
  { f: 1, t: 2, l: 'Mở hộp chọn tài khoản Google' },
  { f: 2, t: 1, l: 'ID token (JWT do Google ký)', ret: true },
  { f: 1, t: 3, l: 'POST /api/auth/google {credential}' },
  { f: 3, t: 4, l: 'POST /google' },
  { f: 4, t: 2, l: 'Kiểm tra token (tokeninfo)' },
  { f: 2, t: 4, l: '{aud, sub, email, email_verified}', ret: true },
  { self: 4, l: 'So aud với Client ID;\nyêu cầu email đã xác minh' },
  { f: 4, t: 5, l: 'Tìm theo google_sub, rồi theo email' },
  { f: 5, t: 4, l: 'Tài khoản (hoặc không có)', ret: true },
  { frame: true },
  { f: 4, t: 5, l: 'Gắn google_sub vào tài khoản (nếu chưa có)' },
  { sep: true },
  { f: 4, t: 1, l: '{needRole: true}', ret: true },
  { f: 1, t: 0, l: 'Hỏi vai trò (người phỏng vấn / ứng viên)', ret: true },
  { f: 0, t: 1, l: 'Chọn vai trò' },
  { f: 1, t: 4, l: 'POST /api/auth/google {credential, role}' },
  { f: 4, t: 5, l: 'INSERT auth.users' },
  { f: 4, t: 1, l: '{token: JWT của hệ thống, user}', ret: true },
  { f: 1, t: 0, l: 'Mở trang chính theo vai trò', ret: true },
], { cw: 222, acts: [[1, 1, 21], [3, 1, 2], [2, 3, 4], [3, 5, 6], [4, 6, 20], [2, 7, 8], [5, 10, 11], [5, 13, 13], [5, 19, 19]], frames: [{ label: '[Đã có tài khoản với email này]', from: 12, to: 21, seps: [{ at: 14, label: '[Chưa có tài khoản]' }] }] });

// ===== Lược đồ cơ sở dữ liệu (ERD) =====
function table(x, y, name, rows, w = 330) {
  const rh = 30, hh = 40; const H = hh + rows.length * rh;
  let s = rect(x, y, w, H) + `<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="${GRAY}" stroke="${INK}" stroke-width="1.6"/>` + text(x + w / 2, y + hh / 2, name, { bold: true, size: 15.5 });
  rows.forEach(([type, col, key], i) => {
    const yy = y + hh + i * rh; if (i) s += `<line x1="${x}" y1="${yy}" x2="${x + w}" y2="${yy}" stroke="#c9ccd1" stroke-width="1"/>`;
    s += text(x + 12, yy + rh / 2, type, { anchor: 'start', size: 13, fill: '#555' }) + text(x + 118, yy + rh / 2, col, { anchor: 'start', size: 13.5, bold: !!key }) + (key ? text(x + w - 12, yy + rh / 2, key, { anchor: 'end', size: 12.5, bold: true }) : '');
  });
  s += `<line x1="${x + 108}" y1="${y + hh}" x2="${x + 108}" y2="${y + H}" stroke="#c9ccd1" stroke-width="1"/><line x1="${x + w - 52}" y1="${y + hh}" x2="${x + w - 52}" y2="${y + H}" stroke="#c9ccd1" stroke-width="1"/>`;
  return { svg: s, x, y, w, h: H, b: y + H, r: x + w, cx: x + w / 2, cy: y + H / 2 };
}
// Ký hiệu chân quạ tại điểm (x, y); dir là hướng đi ra khỏi bảng dọc theo đường nối: 'd' xuống, 'u' lên, 'l' trái, 'r' phải.
function foot(x, y, dir, kind) {
  const v = { d: [0, 1], u: [0, -1], l: [-1, 0], r: [1, 0] }[dir]; const n = [v[1], v[0]];
  const P = (t, k) => [x + v[0] * t + n[0] * k, y + v[1] * t + n[1] * k];
  const L = (a, bb) => `<line x1="${a[0]}" y1="${a[1]}" x2="${bb[0]}" y2="${bb[1]}" stroke="${INK}" stroke-width="1.6"/>`;
  if (kind === 'one') return L(P(8, -9), P(8, 9)) + L(P(15, -9), P(15, 9));
  if (kind === 'many') return L(P(18, 0), P(0, -9)) + L(P(18, 0), P(0, 9)) + L(P(18, 0), P(0, 0)) + `<circle cx="${P(26, 0)[0]}" cy="${P(26, 0)[1]}" r="6" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`;
  return '';
}
{
  const W = 1480, H = 1130; let b = '';
  const t = {};
  t.users = table(70, 120, 'auth.users', [['serial', 'id', 'PK'], ['text', 'email', 'UK'], ['text', 'name'], ['text', 'role'], ['text', 'password_hash'], ['text', 'google_sub', 'UK'], ['timestamptz', 'created_at']]);
  t.rooms = table(560, 120, 'room.rooms', [['serial', 'id', 'PK'], ['text', 'code', 'UK'], ['text', 'title'], ['int', 'owner_id'], ['text', 'owner_name'], ['int', 'guest_id'], ['text', 'guest_name'], ['int', 'problem_id'], ['text', 'language'], ['text', 'status'], ['bytea', 'doc_state'], ['text', 'final_code'], ['int', 'rating'], ['text', 'feedback'], ['timestamptz', 'created_at'], ['timestamptz', 'ended_at']]);
  t.subs = table(560, 760, 'room.submissions', [['serial', 'id', 'PK'], ['int', 'room_id', 'FK'], ['int', 'user_id'], ['text', 'user_name'], ['text', 'language'], ['int', 'passed'], ['int', 'total'], ['timestamptz', 'created_at']]);
  t.probs = table(1070, 120, 'problem.problems', [['serial', 'id', 'PK'], ['text', 'title'], ['text', 'difficulty'], ['text', 'description'], ['int', 'created_by'], ['text', 'author_name'], ['timestamptz', 'created_at']]);
  t.tests = table(1070, 560, 'problem.tests', [['serial', 'id', 'PK'], ['int', 'problem_id', 'FK'], ['int', 'ord'], ['text', 'input'], ['text', 'expected'], ['boolean', 'is_sample']]);
  // khung schema
  b += rect(40, 70, 390, 320, { dash: '8 5', stroke: DIM, rx: 6 }) + text(120, 90, 'schema auth', { size: 14, italic: true, fill: '#555' });
  b += rect(530, 70, 390, 1000, { dash: '8 5', stroke: DIM, rx: 6 }) + text(612, 90, 'schema room', { size: 14, italic: true, fill: '#555' });
  b += rect(1040, 70, 390, 710, { dash: '8 5', stroke: DIM, rx: 6 }) + text(1135, 90, 'schema problem', { size: 14, italic: true, fill: '#555' });
  for (const k in t) b += t[k].svg;
  // khoá ngoại trong cùng schema
  b += line(t.rooms.cx, t.rooms.b, t.subs.cx, t.subs.y) + foot(t.rooms.cx, t.rooms.b, 'd', 'one') + foot(t.subs.cx, t.subs.y, 'u', 'many') + label(t.rooms.cx + 90, (t.rooms.b + t.subs.y) / 2, 'lưu lịch sử nộp bài\n(ON DELETE CASCADE)', { size: 13 });
  b += line(t.probs.cx, t.probs.b, t.tests.cx, t.tests.y) + foot(t.probs.cx, t.probs.b, 'd', 'one') + foot(t.tests.cx, t.tests.y, 'u', 'many') + label(t.probs.cx + 80, (t.probs.b + t.tests.y) / 2, 'gồm bộ test\n(ON DELETE CASCADE)', { size: 13 });
  // tham chiếu lô-gic giữa các schema (chỉ lưu mã định danh)
  b += line(t.users.r, 250, t.rooms.x, 250, { dash: '7 5' }) + foot(t.users.r, 250, 'r', 'one') + foot(t.rooms.x, 250, 'l', 'many') + label((t.users.r + t.rooms.x) / 2, 232, 'owner_id, guest_id', { size: 13, italic: true });
  b += poly([[t.users.cx, t.users.b], [t.users.cx, 860], [t.subs.x, 860]], { dash: '7 5' }) + foot(t.users.cx, t.users.b, 'd', 'one') + foot(t.subs.x, 860, 'l', 'many') + label(t.users.cx, 620, 'user_id', { size: 13, italic: true });
  b += line(t.rooms.r, 360, t.probs.x, 360, { dash: '7 5' }) + foot(t.rooms.r, 360, 'r', 'many') + foot(t.probs.x, 360, 'l', 'one') + label((t.rooms.r + t.probs.x) / 2, 342, 'problem_id', { size: 13, italic: true });
  b += text(740, H + 2, 'Nét liền: khoá ngoại trong cùng schema.   Nét đứt: tham chiếu lô-gic giữa hai dịch vụ (chỉ lưu mã định danh, không có khoá ngoại).', { size: 13, italic: true, fill: '#555' });
  F['f2-erd'] = svg(W, H + 24, b);
}

// ===== Các hình kiến trúc, chương 1 và chương 3 (vẽ lại theo cùng phong cách) =====
{
  let b = text(270, 30, 'Mô hình khách – chủ (client–server)', { bold: true, size: 16 }) + text(810, 30, 'Mô hình ngang hàng (P2P)', { bold: true, size: 16 });
  b += box(210, 62, 120, 54, 'Máy chủ', { fill: GRAY, bold: true });
  [[80, 240], [205, 270], [335, 270], [460, 240]].forEach(([x, y], i) => { b += arrow(x, y - 28, 240 + i * 20, 120, { both: true }) + pc(x, y, 'Máy khách ' + (i + 1)); });
  const P = [[700, 110], [920, 110], [700, 262], [920, 262]];
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { const [x1, y1] = P[i], [x2, y2] = P[j]; const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy); b += arrow(x1 + (dx / d) * 50, y1 + (dy / d) * 42, x2 - (dx / d) * 50, y2 - (dy / d) * 42, { both: true }); }
  P.forEach(([x, y], i) => { b += pc(x, y - 10, 'Nút ' + (i + 1)); });
  b += `<line x1="540" y1="20" x2="540" y2="350" stroke="#dfe3ea"/>` + text(270, 345, 'Mọi dữ liệu đều đi qua máy chủ trung tâm', { size: 13.5, fill: '#555', italic: true }) + text(810, 345, 'Mỗi nút vừa là máy khách vừa là máy chủ, trao đổi trực tiếp', { size: 13.5, fill: '#555', italic: true });
  F['f1-1'] = svg(1080, 370, b);
}
{
  let b = box(430, 20, 220, 56, 'Máy chủ STUN\n(cho biết địa chỉ công khai)', { fill: GRAY, bold: true, size: 13.5 });
  b += box(430, 340, 220, 56, 'Máy chủ TURN\n(chuyển tiếp dữ liệu)', { fill: GRAY, bold: true, size: 13.5 });
  b += rect(30, 120, 300, 170, { dash: '8 5', stroke: DIM }) + text(180, 138, 'Mạng riêng A (192.168.1.0/24)', { size: 13, fill: '#555' });
  b += rect(750, 120, 300, 170, { dash: '8 5', stroke: DIM }) + text(900, 138, 'Mạng riêng B (10.0.0.0/24)', { size: 13, fill: '#555' });
  b += pc(110, 200, 'Trình duyệt A') + pc(970, 200, 'Trình duyệt B');
  b += box(230, 172, 84, 60, 'NAT A', { fill: GRAY, bold: true }) + box(766, 172, 84, 60, 'NAT B', { fill: GRAY, bold: true });
  b += arrow(146, 200, 228, 200, { both: true }) + arrow(852, 200, 934, 200, { both: true });
  b += arrow(290, 170, 440, 78, { label: '① Hỏi địa chỉ công khai', lx: 300, ly: 100 }) + arrow(790, 170, 640, 78, { label: '① Hỏi địa chỉ công khai', lx: 790, ly: 100 });
  b += arrow(316, 202, 764, 202, { both: true, sw: 2.6, label: '② Đường trực tiếp trên UDP (ứng viên host / srflx)', ly: 184, size: 13.5 });
  b += arrow(290, 234, 440, 346, { both: true, dash: true }) + arrow(790, 234, 640, 346, { both: true, dash: true });
  b += text(540, 286, '③ Đường dự phòng qua TURN (ứng viên relay)\nkhi NAT không cho nối thẳng', { size: 13.5 });
  F['f1-2'] = svg(1080, 416, b);
}
{
  let b = text(380, 26, 'Mặt phẳng dữ liệu (ngang hàng, giữa hai trình duyệt)', { bold: true, size: 15 }) + text(900, 26, 'Mặt phẳng báo hiệu (qua máy chủ)', { bold: true, size: 15 });
  b += box(60, 50, 310, 56, 'Âm thanh, hình ảnh\n(MediaStreamTrack)', { size: 14 }) + box(390, 50, 310, 56, 'RTCDataChannel\n(code, con trỏ, chat)', { size: 14 });
  b += box(60, 116, 310, 50, 'SRTP / SRTCP', { size: 15, bold: true }) + box(390, 116, 310, 50, 'SCTP', { size: 15, bold: true });
  b += box(60, 176, 640, 50, 'DTLS  (trao đổi khoá cho SRTP, mã hoá SCTP)', { size: 15, bold: true });
  b += box(60, 236, 640, 50, 'ICE  ·  STUN  ·  TURN  (tìm đường đi qua NAT)', { size: 15, bold: true });
  b += box(60, 296, 640, 54, 'UDP', { fill: INK, color: '#fff', bold: true, size: 17 });
  b += box(60, 360, 640, 46, 'IP', { fill: GRAY, bold: true, size: 15 });
  b += box(780, 50, 240, 56, 'SDP offer / answer,\nICE candidate (JSON)', { size: 14 });
  b += box(780, 116, 240, 50, 'WebSocket', { size: 15, bold: true }) + box(780, 176, 240, 50, 'HTTP (Upgrade)', { size: 15, bold: true }) + box(780, 236, 240, 50, 'TLS', { size: 15, bold: true });
  b += box(780, 296, 240, 54, 'TCP', { bold: true, size: 17, fill: GRAY }) + box(780, 360, 240, 46, 'IP', { fill: GRAY, bold: true, size: 15 });
  b += `<line x1="740" y1="16" x2="740" y2="410" stroke="#dfe3ea"/>`;
  F['f1-3'] = svg(1080, 426, b);
}
{
  let b = pc(110, 70, 'Trình duyệt A\n(người phỏng vấn)') + pc(970, 70, 'Trình duyệt B\n(ứng viên)');
  b += arrow(150, 62, 930, 62, { both: true, sw: 2.8, label: 'WebRTC nối thẳng (P2P) trên UDP: SRTP (video, âm thanh) + DataChannel (code, con trỏ, chat)', ly: 40, size: 13.5 });
  b += rect(60, 200, 960, 400, { dash: '8 5', stroke: DIM, rx: 6 }) + text(120, 218, 'Máy chủ', { bold: true, size: 14, fill: '#555' });
  b += box(400, 232, 280, 60, 'API Gateway  :8080\nđịnh tuyến HTTP, chuyển tiếp WebSocket', { fill: GRAY, size: 13.5, bold: true });
  const sv = [[90, 'Auth  :4001', 'tài khoản, JWT,\nGoogle'], [320, 'Problem  :4003', 'ngân hàng đề,\ntest case'], [550, 'Room  :4002', 'phòng, báo hiệu\nWebRTC'], [780, 'Judge  :4004', 'biên dịch,\nchạy code']];
  for (const [x, t, d] of sv) { b += arrow(540, 293, x + 100, 356); b += box(x, 358, 200, 84, '') + text(x + 100, 380, t, { bold: true, size: 14.5 }) + text(x + 100, 416, d, { size: 13, fill: '#555' }); }
  b += label(540, 330, 'HTTP/JSON', { size: 12.5 });
  b += arrow(752, 392, 778, 392, { dash: true }) + arrow(880, 444, 880, 464, { plain: true, dash: true }) + arrow(880, 464, 420, 464, { plain: true, dash: true }) + arrow(420, 464, 420, 446, { dash: true }) + label(650, 478, 'lấy test ẩn (khoá nội bộ)', { size: 12.5, italic: true });
  b += box(90, 510, 660, 66, '', { fill: GRAY }) + text(180, 543, 'PostgreSQL', { bold: true, size: 15 });
  [['auth', 290], ['problem', 440], ['room', 590]].forEach(([n, x]) => { b += box(x, 524, 130, 38, 'schema ' + n, { size: 13, rx: 4 }); });
  b += arrow(190, 444, 340, 522) + arrow(400, 444, 490, 522) + arrow(650, 444, 655, 522);
  b += box(800, 510, 190, 66, 'coturn\nSTUN / TURN :3478', { size: 13.5, bold: true });
  b += arrow(130, 152, 410, 236, { both: true, label: 'HTTPS (REST)\nWebSocket (báo hiệu)', lx: 300, ly: 172 }) + arrow(950, 152, 670, 236, { both: true, label: 'HTTPS (REST)\nWebSocket (báo hiệu)', lx: 780, ly: 172 });
  b += arrow(1045, 110, 975, 508, { dash: true, both: true }) + label(1046, 330, 'STUN /\nTURN', { size: 12.5 });
  F['f2-2'] = svg(1080, 620, b);
}
{
  let b = pc(120, 150, 'Trình duyệt A') + pc(960, 150, 'Trình duyệt B');
  b += box(60, 40, 120, 50, 'Y.Doc\n(CRDT)', { fill: GRAY, size: 13.5 }) + box(900, 40, 120, 50, 'Y.Doc\n(CRDT)', { fill: GRAY, size: 13.5 });
  b += arrow(120, 92, 120, 122, { both: true }) + arrow(960, 92, 960, 122, { both: true });
  b += arrow(160, 144, 920, 144, { both: true, sw: 2.8, label: 'Đường chính: RTCDataChannel "collab" (SCTP/DTLS trên UDP)\ngói nhị phân = 1 byte loại + bản cập nhật Yjs', ly: 112, size: 13.5 });
  b += box(440, 260, 200, 60, 'Dịch vụ Room\n(WebSocket)', { fill: GRAY, bold: true, size: 14 });
  b += arrow(150, 222, 438, 290, { both: true, dash: true }) + arrow(930, 222, 642, 290, { both: true, dash: true });
  b += label(540, 216, 'Đường dự phòng: {type: "relay", data: {b: base64}}\ndùng khi DataChannel chưa mở hoặc UDP bị chặn', { size: 13.5, italic: true });
  b += box(440, 360, 200, 50, 'PostgreSQL\nrooms.doc_state', { size: 13.5 }) + arrow(540, 322, 540, 358) + text(556, 340, '{type: "snapshot"} sau 1,5 giây ngừng gõ', { size: 13, fill: '#555', anchor: 'start' });
  F['f2-7'] = svg(1080, 430, b);
}
{
  let b = text(120, 40, 'Internet', { bold: true, size: 16 }) + pc(120, 110, 'Người dùng');
  b += rect(250, 20, 800, 440, { dash: '8 5', stroke: DIM, rx: 6 }) + text(390, 40, 'Máy chủ Linux (Docker Compose)', { bold: true, size: 14, fill: '#555' });
  b += rect(280, 62, 420, 100, { dash: '4 4', stroke: DIM, rx: 6 }) + text(650, 74, 'mạng edge', { size: 12.5, fill: '#555' });
  b += box(290, 84, 170, 64, 'Caddy\n:80, :443 (HTTPS)', { fill: GRAY, size: 13.5, bold: true });
  b += arrow(158, 108, 288, 112, { both: true, label: 'HTTPS, WSS', ly: 92 });
  b += box(510, 84, 170, 64, 'gateway :8080', { bold: true, size: 14 }) + arrow(462, 116, 508, 116);
  b += rect(490, 180, 540, 262, { dash: '4 4', stroke: DIM, rx: 6 }) + text(930, 410, 'mạng internal\n(không ra Internet)', { size: 12.5, fill: '#555' });
  [['auth', 510, 220], ['room', 690, 220], ['problem', 870, 220]].forEach(([n, x, y]) => { b += box(x, y, 140, 50, n, { bold: true, size: 14 }); });
  b += box(690, 300, 320, 60, 'judge  (read-only, không quyền root,\n1 GB RAM, 1,5 CPU, 256 tiến trình)', { size: 13 });
  b += box(510, 380, 320, 46, 'postgres:17  (volume pgdata)', { fill: GRAY, bold: true, size: 13.5 });
  b += arrow(580, 150, 580, 218) + arrow(610, 150, 740, 218) + arrow(650, 150, 920, 218);
  b += box(290, 300, 170, 80, 'coturn\n3478/udp, tcp\n49160–49200/udp', { size: 13 }) + text(375, 396, '(mạng host)', { size: 12.5, fill: '#555' });
  b += arrow(140, 170, 296, 298, { both: true, dash: true, label: 'STUN / TURN', lx: 180, ly: 250 });
  F['f3-1'] = svg(1080, 480, b);
}

// ---------- chụp PNG ----------
const only = process.argv.slice(2);
const tmp = path.join(HERE, 'fig', '_tmp'); mkdirSync(tmp, { recursive: true });
const profile = path.join(os.tmpdir(), 'codemeet-fig-profile');
for (const [name, s] of Object.entries(F)) {
  if (only.length && !only.includes(name)) continue;
  const [, w, h] = s.match(/width="(\d+)" height="(\d+)"/).map(Number);
  const html = path.join(tmp, name + '.html');
  writeFileSync(html, `<!doctype html><html><body style="margin:0;background:#fff">${s}</body></html>`);
  const out = path.join(HERE, 'fig', name + '.png');
  const r = spawnSync(BROWSER, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', `--user-data-dir=${profile}`, '--force-device-scale-factor=2', `--window-size=${w},${h}`, `--screenshot=${out}`, 'file:///' + html.replace(/\\/g, '/')], { encoding: 'utf8' });
  if (r.status !== 0) console.error(name, r.stderr.slice(-300));
  else console.log(name, w + 'x' + h);
}
rmSync(tmp, { recursive: true, force: true });
