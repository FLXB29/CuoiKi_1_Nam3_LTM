// Định tuyến phía trình duyệt: đổi trang mà không tải lại.
import { auth } from './api.js';

const routes = [];
let cleanup = null;
let root = null;

export function addRoute(pattern, page, { guest = false } = {}) {
  routes.push({ pattern, page, guest });
}

export function navigate(path, { replace = false } = {}) {
  history[replace ? 'replaceState' : 'pushState'](null, '', path);
  render();
}

export function render() {
  const path = location.pathname.replace(/\/+$/, '') || '/';
  if (typeof cleanup === 'function') {
    try {
      cleanup();
    } catch (err) {
      console.error(err);
    }
  }
  cleanup = null;

  for (const r of routes) {
    const m = path.match(r.pattern);
    if (!m) continue;
    if (!r.guest && !auth.token) {
      return navigate('/login' + (path !== '/' ? `?next=${encodeURIComponent(path)}` : ''), { replace: true });
    }
    if (r.guest && auth.token) return navigate('/', { replace: true });
    root.replaceChildren();
    window.scrollTo(0, 0);
    cleanup = r.page(root, m.slice(1));
    return;
  }
  navigate('/', { replace: true });
}

export function startRouter(el) {
  root = el;
  window.addEventListener('popstate', render);
  // Các liên kết nội bộ có thuộc tính data-link được xử lý tại chỗ.
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[data-link]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    navigate(a.getAttribute('href'));
  });
  render();
}
