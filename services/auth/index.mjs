// AUTH SERVICE: đăng ký, đăng nhập, cấp JWT.
import bcrypt from 'bcryptjs';
import { config, requireSecrets } from '../common/config.mjs';
import { openDb } from '../common/db.mjs';
import { createApp, listen, HttpError } from '../common/http.mjs';
import { signToken, requireAuth } from '../common/auth.mjs';
import { isLocked, noteFailure, clearFailures } from './limiter.mjs';
import { registerGoogleRoutes } from './google.mjs';

requireSecrets('jwtSecret');

const db = await openDb('auth', `
  CREATE TABLE IF NOT EXISTS auth.users (
    id            SERIAL PRIMARY KEY,
    email         TEXT NOT NULL UNIQUE,
    name          TEXT NOT NULL,
    role          TEXT NOT NULL CHECK (role IN ('interviewer', 'candidate')),
    password_hash TEXT NOT NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
  );
  -- Thêm cho đăng nhập Google: tài khoản tạo qua Google không có mật khẩu (password_hash rỗng).
  ALTER TABLE auth.users ADD COLUMN IF NOT EXISTS google_sub TEXT UNIQUE;
  ALTER TABLE auth.users ALTER COLUMN password_hash DROP NOT NULL;
`);

const app = createApp('auth');
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Một hash giả, dùng khi email không tồn tại (xem route /login).
const DUMMY_HASH = bcrypt.hashSync('khong-co-tai-khoan-nay', 10);

// Chỉ trả những thông tin an toàn, không bao giờ trả password_hash.
function publicUser(row) {
  return { id: row.id, email: row.email, name: row.name, role: row.role };
}

app.post('/register', async (req, res) => {
  const body = req.body || {};
  const email = String(body.email || '').trim().toLowerCase();
  const name = String(body.name || '').trim();
  const password = String(body.password || '');
  const role = body.role;

  if (!EMAIL_RE.test(email) || email.length > 200) throw new HttpError(400, 'Email không hợp lệ');
  if (name.length < 2 || name.length > 50) throw new HttpError(400, 'Họ tên phải từ 2 đến 50 ký tự');
  if (password.length < 8 || password.length > 72) throw new HttpError(400, 'Mật khẩu phải từ 8 đến 72 ký tự');
  if (role !== 'interviewer' && role !== 'candidate') throw new HttpError(400, 'Hãy chọn vai trò');

  // bcrypt băm mật khẩu một chiều: database chỉ lưu hash, không ai đọc lại được mật khẩu gốc.
  const hash = await bcrypt.hash(password, 10);
  let row;
  try {
    const result = await db.query(
      'INSERT INTO auth.users (email, name, role, password_hash) VALUES ($1, $2, $3, $4) RETURNING *',
      [email, name, role, hash],
    );
    row = result.rows[0];
  } catch (err) {
    // 23505 là mã lỗi của PostgreSQL khi vi phạm ràng buộc UNIQUE (ở đây là trùng email).
    if (err.code === '23505') throw new HttpError(409, 'Email này đã được đăng ký');
    throw err;
  }
  res.status(201).json({ token: signToken(row), user: publicUser(row) });
});

app.post('/login', async (req, res) => {
  const body = req.body || {};
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  if (!email || !password) throw new HttpError(400, 'Hãy nhập email và mật khẩu');
  if (isLocked(email)) throw new HttpError(429, 'Bạn đã nhập sai quá nhiều lần, hãy thử lại sau 10 phút');

  const result = await db.query('SELECT * FROM auth.users WHERE email = $1', [email]);
  const user = result.rows[0];
  // Email không tồn tại vẫn so sánh với hash giả, để thời gian phản hồi giống nhau
  // và người ngoài không dò được email nào đã đăng ký.
  // Tài khoản tạo qua Google không có mật khẩu: cũng so với hash giả, tức là luôn sai.
  const hashToCheck = user && user.password_hash ? user.password_hash : DUMMY_HASH;
  const passwordOk = await bcrypt.compare(password, hashToCheck);

  if (!user || !user.password_hash || !passwordOk) {
    noteFailure(email);
    throw new HttpError(401, 'Email hoặc mật khẩu không đúng');
  }
  clearFailures(email);
  res.json({ token: signToken(user), user: publicUser(user) });
});

app.get('/me', requireAuth, async (req, res) => {
  const result = await db.query('SELECT * FROM auth.users WHERE id = $1', [req.user.id]);
  if (result.rowCount === 0) throw new HttpError(401, 'Tài khoản không còn tồn tại');
  res.json({ user: publicUser(result.rows[0]) });
});

registerGoogleRoutes(app, db, publicUser); // các route đăng nhập Google nằm ở google.mjs

listen(app, 'auth', config.ports.auth);
