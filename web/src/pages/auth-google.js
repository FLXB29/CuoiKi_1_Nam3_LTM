// Phần "hoặc tiếp tục với Google" trên trang đăng nhập và đăng ký.
import { api, setSession } from '../api.js';
import { navigate } from '../router.js';
import { h } from '../dom.js';
import { toast, modal } from '../ui.js';
import { renderGoogleButton } from '../google.js';

// Lần đầu đăng nhập bằng Google: hỏi người dùng là ứng viên hay người phỏng vấn.
// Dùng với await: trả về 'candidate', 'interviewer', hoặc null nếu người dùng đóng hộp thoại.
function askRole(name) {
  return new Promise((resolve) => {
    let chosen = null;
    function choose(role, close) {
      chosen = role;
      close();
    }
    modal({
      title: `Chào ${name}`,
      body: h('p', null, 'Đây là lần đầu bạn đăng nhập. Bạn dùng CodeMeet với vai trò nào?'),
      onClose: () => resolve(chosen),
      actions: [
        { label: 'Ứng viên', onClick: (close) => choose('candidate', close) },
        { label: 'Người phỏng vấn', kind: 'btn-primary', onClick: (close) => choose('interviewer', close) },
      ],
    });
  });
}

// next: trang sẽ chuyển tới sau khi đăng nhập xong. Trả về phần tử để đặt vào trang.
export function googleSection(next) {
  const box = h('div', { class: 'google-box' });
  const section = h('div', { class: 'form-grid', hidden: true }, h('div', { class: 'divider' }, 'hoặc'), box);

  // credential: ID token mà Google vừa cấp cho người dùng.
  async function onCredential(credential) {
    try {
      let data = await api('/auth/google', { method: 'POST', body: { credential } });
      if (data.needRole) {
        const role = await askRole(data.name);
        if (!role) return;
        data = await api('/auth/google', { method: 'POST', body: { credential, role } });
      }
      setSession(data.token, data.user);
      navigate(next, { replace: true });
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  // Chỉ hiện phần này khi hệ thống đã cấu hình Google và vẽ được nút.
  renderGoogleButton(box, onCredential).then((shown) => {
    section.hidden = !shown;
  });
  return section;
}
