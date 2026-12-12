// Gọi API qua gateway và giữ phiên đăng nhập (JWT) trong localStorage.
const TOKEN_KEY = 'codemeet.token';
const USER_KEY = 'codemeet.user';

function read(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export const auth = {
  token: read(TOKEN_KEY),
  user: (() => {
    try {
      return JSON.parse(read(USER_KEY) || 'null');
    } catch {
      return null;
    }
  })(),
};

export function setSession(token, user) {
  auth.token = token;
  auth.user = user;
  try {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {}
}

export function clearSession() {
  auth.token = null;
  auth.user = null;
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  } catch {}
}

export async function api(path, { method = 'GET', body } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth.token) headers.Authorization = `Bearer ${auth.token}`;

  let res;
  try {
    res = await fetch('/api' + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch {
    throw new Error('Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.');
  }
  let data = null;
  try {
    data = await res.json();
  } catch {}

  // Token hết hạn hoặc sai: xóa phiên và quay về trang đăng nhập.
  if (res.status === 401 && auth.token && !path.startsWith('/auth/')) {
    clearSession();
    location.href = '/login?next=' + encodeURIComponent(location.pathname);
  }
  if (!res.ok) throw new Error(data?.error || `Lỗi ${res.status}`);
  return data;
}
