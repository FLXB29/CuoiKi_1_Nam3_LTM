// Xác thực dùng chung: tạo và kiểm tra JWT, các "middleware" chặn yêu cầu chưa đủ quyền.
// Middleware là hàm chạy trước route. Nó gọi next() để cho đi tiếp, hoặc ném lỗi để chặn lại.
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { config } from './config.mjs';
import { HttpError } from './http.mjs';

// JWT là một chuỗi chứa thông tin người dùng kèm chữ ký.
// Chỉ ai có JWT_SECRET mới ký được, nên service nào cũng tự kiểm tra được mà không cần hỏi Auth.
export function signToken(user) {
  const payload = { name: user.name, role: user.role, email: user.email };
  return jwt.sign(payload, config.jwtSecret, {
    subject: String(user.id),
    expiresIn: '7d',
    algorithm: 'HS256',
  });
}

// Trả về { id, name, role, email }, hoặc null nếu token sai hay hết hạn.
export function verifyToken(token) {
  try {
    const payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
    return { id: Number(payload.sub), name: payload.name, role: payload.role, email: payload.email };
  } catch {
    return null;
  }
}

// Bắt buộc đăng nhập. Token nằm trong header: "Authorization: Bearer <token>".
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  let token = '';
  if (header.startsWith('Bearer ')) token = header.slice(7);

  const user = verifyToken(token);
  if (!user) throw new HttpError(401, 'Bạn cần đăng nhập');

  req.user = user;
  req.token = token;
  next();
}

// Bắt buộc đúng vai trò. Dùng sau requireAuth, ví dụ: requireRole('interviewer').
export function requireRole(role) {
  return function (req, res, next) {
    if (req.user.role !== role) {
      throw new HttpError(403, 'Tài khoản của bạn không có quyền làm việc này');
    }
    next();
  };
}

// Chỉ cho các service gọi nhau (có khóa nội bộ trong header), trình duyệt không gọi được.
export function requireInternal(req, res, next) {
  const given = Buffer.from(String(req.headers['x-internal-key'] || ''));
  const expected = Buffer.from(config.internalKey);
  // timingSafeEqual so sánh hai chuỗi byte với thời gian không đổi,
  // để kẻ tấn công không đoán dần được khóa bằng cách đo thời gian phản hồi.
  const same = given.length === expected.length && crypto.timingSafeEqual(given, expected);
  if (!same) throw new HttpError(403, 'Chỉ dành cho lời gọi nội bộ');
  next();
}
