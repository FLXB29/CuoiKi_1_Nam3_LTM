// Hàm h() tạo phần tử HTML bằng JavaScript, dùng ở mọi trang.
//   h('button', { class: 'btn', onClick: luu }, 'Lưu')
// tương đương với:  <button class="btn">Lưu</button>  kèm sự kiện click gọi hàm luu.
//
// Nội dung luôn được chèn dưới dạng văn bản thuần (không qua innerHTML),
// nên chữ do người dùng nhập không bao giờ chạy được như mã HTML hay JavaScript.

function setAttribute(el, name, value) {
  if (value === null || value === undefined || value === false) return; // bỏ qua thuộc tính rỗng

  if (name === 'class') {
    el.className = value;
  } else if (name === 'value') {
    el.value = value;
  } else if (name === 'style') {
    // style là object, ví dụ { '--c': '#fff' }. Tên bắt đầu bằng "--" là biến CSS.
    for (const prop of Object.keys(value)) {
      if (prop.startsWith('--')) el.style.setProperty(prop, value[prop]);
      else el.style[prop] = value[prop];
    }
  } else if (name.startsWith('on') && typeof value === 'function') {
    // onClick -> sự kiện 'click', onSubmit -> 'submit', ...
    el.addEventListener(name.slice(2).toLowerCase(), value);
  } else if (value === true) {
    el.setAttribute(name, ''); // thuộc tính dạng bật/tắt như disabled, hidden
  } else {
    el.setAttribute(name, value);
  }
}

// Thêm các phần tử con. Chấp nhận chuỗi, số, phần tử HTML, hoặc mảng lồng nhau của chúng.
// Giá trị null / undefined / false bị bỏ qua, nhờ đó viết được:  dieuKien && h('p', null, '...')
function appendChildren(el, children) {
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    if (Array.isArray(child)) appendChildren(el, child);
    else if (child instanceof Node) el.append(child);
    else el.append(document.createTextNode(String(child)));
  }
}

// "...children" gom mọi tham số từ thứ ba trở đi thành một mảng.
export function h(tag, attrs, ...children) {
  const el = document.createElement(tag);
  if (attrs) {
    for (const name of Object.keys(attrs)) setAttribute(el, name, attrs[name]);
  }
  appendChildren(el, children);
  return el;
}
