// Đăng nhập bằng Google.
// Luồng: trình duyệt hiện nút Google -> người dùng chọn tài khoản -> Google trả về một "ID token"
// (chuỗi có chữ ký của Google, chứa email và tên) -> trình duyệt gửi token đó lên đây
// -> service này nhờ Google kiểm tra token -> tìm hoặc tạo tài khoản -> cấp JWT của hệ thống như đăng nhập thường.
import { config } from '../common/config.mjs';
import { HttpError } from '../common/http.mjs';
import { signToken } from '../common/auth.mjs';

const ROLES = ['interviewer', 'candidate'];

// Gửi token cho Google kiểm tra. Trả về { sub, email, name } nếu token thật và dành cho đúng ứng dụng này.
async function verifyGoogleToken(credential) {
  let response;
  try {
    const url = 'https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(credential);
    response = await fetch(url, { signal: AbortSignal.timeout(8000) });
  } catch {
    throw new HttpError(503, 'Không liên lạc được với Google, hãy thử lại');
  }
  if (!response.ok) throw new HttpError(401, 'Phiên đăng nhập Google không hợp lệ hoặc đã hết hạn');

  const info = await response.json();
  // "aud" là mã ứng dụng mà token được cấp cho. Phải đúng mã của mình,
  // nếu không thì token lấy từ một trang web khác cũng đăng nhập được vào đây.
  if (info.aud !== config.googleClientId) throw new HttpError(401, 'Token Google không dành cho ứng dụng này');
  if (String(info.email_verified) !== 'true') throw new HttpError(401, 'Email Google này chưa được xác minh');

  const email = String(info.email).toLowerCase();
  const name = String(info.name || email.split('@')[0]).slice(0, 50);
  return { sub: info.sub, email, name }; // sub: mã định danh cố định của tài khoản Google
}

// Tìm tài khoản ứng với người dùng Google này. Trả null nếu chưa có.
async function findUser(db, google) {
  const bySub = await db.query('SELECT * FROM auth.users WHERE google_sub = $1', [google.sub]);
  if (bySub.rowCount > 0) return bySub.rows[0];

  // Email này đã đăng ký bằng mật khẩu từ trước: gắn thêm Google vào chính tài khoản đó.
  // An toàn vì Google đã xác minh người này sở hữu email.
  const linked = await db.query('UPDATE auth.users SET google_sub = $1 WHERE email = $2 RETURNING *', [
    google.sub,
    google.email,
  ]);
  return linked.rowCount > 0 ? linked.rows[0] : null;
}

// publicUser: hàm của index.mjs, lọc bỏ thông tin nhạy cảm trước khi trả về trình duyệt.
export function registerGoogleRoutes(app, db, publicUser) {
  // Trình duyệt hỏi mã ứng dụng Google để vẽ nút. Mã này công khai, không phải bí mật.
  app.get('/config', (req, res) => {
    res.json({ googleClientId: config.googleClientId });
  });

  // body: { credential, role }. role chỉ cần khi tạo tài khoản lần đầu.
  app.post('/google', async (req, res) => {
    if (!config.googleClientId) throw new HttpError(404, 'Hệ thống chưa bật đăng nhập Google');
    const body = req.body || {};
    if (typeof body.credential !== 'string' || !body.credential) throw new HttpError(400, 'Thiếu token Google');

    const google = await verifyGoogleToken(body.credential);
    let user = await findUser(db, google);

    if (!user) {
      // Lần đầu đăng nhập: Google không cho biết người này là người phỏng vấn hay ứng viên,
      // nên trả về needRole để trình duyệt hỏi, rồi gửi lại kèm role.
      if (!ROLES.includes(body.role)) {
        res.json({ needRole: true, name: google.name, email: google.email });
        return;
      }
      const created = await db.query(
        'INSERT INTO auth.users (email, name, role, google_sub) VALUES ($1, $2, $3, $4) RETURNING *',
        [google.email, google.name, body.role, google.sub],
      );
      user = created.rows[0];
    }
    res.json({ token: signToken(user), user: publicUser(user) });
  });
}
