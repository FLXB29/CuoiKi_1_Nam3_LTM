// Hiển thị mô tả đề bài với định dạng tối giản:
//   `mã`  -> chữ kiểu code        **chữ** -> in đậm
//   dòng bắt đầu bằng "- " -> gạch đầu dòng        dòng trống -> ngắt đoạn
import { h } from './dom.js';

// Thêm một dòng vào phần tử parent, đổi `mã` và **đậm** thành thẻ tương ứng.
function appendInline(parent, line) {
  // Biểu thức tìm một đoạn `...` hoặc một đoạn **...**
  const pattern = /(`[^`\n]+`|\*\*[^*\n]+\*\*)/g;
  let last = 0;
  for (const match of line.matchAll(pattern)) {
    const token = match[0];
    if (match.index > last) parent.append(line.slice(last, match.index)); // chữ thường nằm trước
    if (token.startsWith('`')) parent.append(h('code', null, token.slice(1, -1)));
    else parent.append(h('strong', null, token.slice(2, -2)));
    last = match.index + token.length;
  }
  if (last < line.length) parent.append(line.slice(last));
}

function isBullet(line) {
  return /^\s*[-*]\s+/.test(line);
}

// Một đoạn văn: nếu mọi dòng đều là gạch đầu dòng thì thành danh sách, không thì thành thẻ <p>.
function renderParagraph(lines) {
  if (lines.every(isBullet)) {
    const list = h('ul');
    for (const line of lines) {
      const item = h('li');
      appendInline(item, line.replace(/^\s*[-*]\s+/, ''));
      list.append(item);
    }
    return list;
  }
  const paragraph = h('p');
  for (let i = 0; i < lines.length; i++) {
    if (i > 0) paragraph.append(h('br'));
    appendInline(paragraph, lines[i]);
  }
  return paragraph;
}

// Trả về một DocumentFragment: "hộp tạm" chứa nhiều phần tử, thêm vào trang bằng một lần append.
export function renderRich(text) {
  const fragment = document.createDocumentFragment();
  const clean = String(text || '').replace(/\r\n/g, '\n');

  // Các đoạn cách nhau bởi một hoặc nhiều dòng trống.
  for (const block of clean.split(/\n{2,}/)) {
    const lines = block.split('\n').filter((line) => line.trim() !== '');
    if (lines.length > 0) fragment.append(renderParagraph(lines));
  }
  return fragment;
}
