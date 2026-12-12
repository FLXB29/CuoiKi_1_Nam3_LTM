// Bộ biểu tượng nét mảnh, vẽ bằng SVG. Dùng:  icon('trash')  ->  phần tử <svg> để đặt vào nút.
// Mỗi biểu tượng là một hoặc vài đường vẽ trong khung 24x24. Màu lấy theo màu chữ của nút chứa nó.
const SVG_NS = 'http://www.w3.org/2000/svg'; // SVG phải tạo bằng createElementNS với "không gian tên" này

const SLASH = 'M4 4l16 16'; // nét gạch chéo cho trạng thái "đang tắt"
const MIC = ['M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z', 'M5 11a7 7 0 0 0 14 0', 'M12 18v3'];
const CAMERA = ['M3 7h12v10H3z', 'M15 10l6-3v10l-6-3'];

const PATHS = {
  code: ['M9 8l-4 4 4 4', 'M15 8l4 4-4 4'],
  play: ['M7 5l12 7-12 7z'],
  check: ['M5 12l5 5L20 7'],
  x: ['M6 6l12 12', 'M18 6L6 18'],
  trash: ['M4 7h16', 'M9 7V4h6v3', 'M6 7l1 13h10l1-13', 'M10 11v6', 'M14 11v6'],
  copy: ['M9 9h11v11H9z', 'M5 15H4V4h11v1'],
  marker: ['M4 20h4L19 9l-4-4L4 16z', 'M13 7l4 4'],
  mic: MIC,
  'mic-off': MIC.concat([SLASH]),
  camera: CAMERA,
  'camera-off': CAMERA.concat([SLASH]),
  screen: ['M3 5h18v11H3z', 'M8 20h8', 'M12 16v4'],
  stop: ['M7 7h10v10H7z'],
};

export function icon(name) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', 'icon');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor'); // currentColor: dùng màu chữ hiện tại
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true'); // trình đọc màn hình bỏ qua hình trang trí

  for (const d of PATHS[name] || []) {
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', d);
    svg.append(path);
  }
  return svg;
}
