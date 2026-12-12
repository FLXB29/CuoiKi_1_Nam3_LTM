// Nút "Đăng nhập bằng Google", dùng thư viện Google Identity Services do Google cung cấp.
import { api } from './api.js';

let scriptPromise = null; // để chỉ tải thư viện của Google một lần

// Tải file JavaScript của Google bằng cách thêm thẻ <script> vào trang.
function loadGoogleScript() {
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.onload = resolve;
      script.onerror = () => reject(new Error('Không tải được thư viện đăng nhập của Google'));
      document.head.append(script);
    });
  }
  return scriptPromise;
}

// Vẽ nút Google vào container. onCredential(token) được gọi khi người dùng chọn xong tài khoản.
// Trả về true nếu vẽ được nút, false nếu hệ thống chưa cấu hình Google (khi đó không hiện gì).
export async function renderGoogleButton(container, onCredential) {
  let clientId = '';
  try {
    const settings = await api('/auth/config');
    clientId = settings.googleClientId;
  } catch {
    return false;
  }
  if (!clientId) return false;

  try {
    await loadGoogleScript();
  } catch {
    return false; // mạng chặn Google: vẫn đăng nhập được bằng email và mật khẩu
  }

  // window.google do thư viện vừa tải tạo ra.
  window.google.accounts.id.initialize({
    client_id: clientId,
    // Google gọi hàm này sau khi người dùng đăng nhập. response.credential là ID token.
    callback: (response) => onCredential(response.credential),
  });
  window.google.accounts.id.renderButton(container, {
    theme: 'outline',
    size: 'large',
    width: 352,
    text: 'continue_with', // chữ trên nút: "Tiếp tục với Google"
    locale: 'vi',
  });
  return true;
}
