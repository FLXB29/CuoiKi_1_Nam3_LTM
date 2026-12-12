// Trang đăng nhập và trang đăng ký (dùng chung một hàm, khác nhau ở tham số mode).
import { api, setSession } from '../api.js';
import { navigate } from '../router.js';
import { h } from '../dom.js';
import { icon } from '../icons.js';
import { googleSection } from './auth-google.js';

// Sau khi đăng nhập thì quay lại trang người dùng định vào (tham số ?next=...).
// Chỉ nhận đường dẫn nội bộ bắt đầu bằng một dấu "/", để không bị dẫn sang trang web lạ.
function nextPath() {
  const next = new URLSearchParams(location.search).get('next');
  if (next && next.startsWith('/') && !next.startsWith('//')) return next;
  return '/';
}

// Phần giới thiệu bên trái.
function hero() {
  return h(
    'section',
    { class: 'auth-hero' },
    h('div', { class: 'brand brand-lg' }, h('span', { class: 'brand-mark' }, icon('code')), 'CodeMeet'),
    h('h1', null, 'Phỏng vấn lập trình trực tuyến, như đang ngồi cạnh nhau.'),
    h(
      'ul',
      { class: 'hero-points' },
      h('li', null, h('strong', null, 'Gọi video trực tiếp'), ' giữa hai máy qua WebRTC, không đi vòng qua máy chủ'),
      h('li', null, h('strong', null, 'Cùng soạn code'), ', thấy con trỏ và vùng bôi đen của nhau theo thời gian thực'),
      h('li', null, h('strong', null, 'Chạy và chấm bài'), ' ngay trong phòng với bộ test có sẵn'),
    ),
  );
}

// Hai ô chọn vai trò khi đăng ký.
function roleCard(value, title, description, checked) {
  return h(
    'label',
    { class: 'role-card' },
    h('input', { type: 'radio', name: 'role', value, checked }),
    h('div', null, h('strong', null, title), h('span', null, description)),
  );
}

export function authPage(root, mode) {
  const isLogin = mode === 'login';
  const next = nextPath();
  const keepNext = next !== '/' ? `?next=${encodeURIComponent(next)}` : '';

  const error = h('div', { class: 'form-error', role: 'alert', hidden: true });
  const name = h('input', { type: 'text', id: 'name', maxlength: 50, placeholder: 'Nguyễn Văn A' });
  const email = h('input', { type: 'email', id: 'email', autocomplete: 'email', placeholder: 'ban@example.com' });
  const password = h('input', { type: 'password', id: 'password', placeholder: isLogin ? 'Mật khẩu' : 'Ít nhất 8 ký tự' });
  const submit = h('button', { class: 'btn btn-primary btn-block', type: 'submit' }, isLogin ? 'Đăng nhập' : 'Tạo tài khoản');

  async function onSubmit(event) {
    event.preventDefault(); // không để trình duyệt tự gửi form và tải lại trang
    error.hidden = true;
    submit.disabled = true;
    try {
      const body = { email: email.value, password: password.value };
      if (!isLogin) {
        body.name = name.value;
        body.role = form.querySelector('input[name=role]:checked').value;
      }
      const data = await api(isLogin ? '/auth/login' : '/auth/register', { method: 'POST', body });
      setSession(data.token, data.user);
      navigate(next, { replace: true });
    } catch (err) {
      error.textContent = err.message;
      error.hidden = false;
      submit.disabled = false;
    }
  }

  const form = h(
    'form',
    { class: 'auth-form', novalidate: true, onSubmit },
    error,
    !isLogin && h('div', { class: 'field' }, h('label', { for: 'name' }, 'Họ và tên'), name),
    h('div', { class: 'field' }, h('label', { for: 'email' }, 'Email'), email),
    h('div', { class: 'field' }, h('label', { for: 'password' }, 'Mật khẩu'), password),
    !isLogin &&
      h(
        'div',
        { class: 'field' },
        h('label', null, 'Bạn là'),
        h(
          'div',
          { class: 'role-grid' },
          roleCard('candidate', 'Ứng viên', 'Vào phòng bằng mã và làm bài', true),
          roleCard('interviewer', 'Người phỏng vấn', 'Tạo phòng, ra đề, đánh giá', false),
        ),
      ),
    submit,
  );

  const switchLink = h(
    'p',
    { class: 'auth-switch' },
    isLogin ? 'Chưa có tài khoản? ' : 'Đã có tài khoản? ',
    h('a', { href: (isLogin ? '/register' : '/login') + keepNext, 'data-link': true }, isLogin ? 'Đăng ký' : 'Đăng nhập'),
  );

  const card = h('section', { class: 'auth-card' }, h('h2', null, isLogin ? 'Đăng nhập' : 'Tạo tài khoản'), form, googleSection(next), switchLink);
  root.append(h('div', { class: 'auth-wrap' }, hero(), card));
  if (isLogin) email.focus();
  else name.focus();
}
