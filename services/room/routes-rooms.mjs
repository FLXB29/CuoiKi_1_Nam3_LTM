// Các route tạo phòng và xem phòng.
import crypto from 'node:crypto';
import { config } from '../common/config.mjs';
import { HttpError } from '../common/http.mjs';
import { requireAuth, requireRole } from '../common/auth.mjs';
import { callService } from '../common/call.mjs';
import { db, COLS, view, getRoom } from './db.mjs';
import { onlineCount } from './live.mjs';

// Bảng ký tự cho mã phòng, đã bỏ các ký tự dễ nhìn nhầm: I, O, 0, 1.
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function newCode() {
  let code = '';
  for (let i = 0; i < 8; i++) {
    // crypto.randomInt cho số ngẫu nhiên an toàn, người ngoài không đoán được mã phòng.
    code = code + ALPHABET[crypto.randomInt(ALPHABET.length)];
  }
  return code;
}

// Đọc problemId từ body. Rỗng nghĩa là phòng tự do (trả null).
// Có đề thì hỏi Problem service xem đề có tồn tại không (lỗi 404 của service kia được chuyển tiếp).
export async function readProblemId(req) {
  const raw = req.body ? req.body.problemId : null;
  if (raw === null || raw === undefined || raw === '') return null;
  const id = Number(raw);
  if (!Number.isInteger(id)) throw new HttpError(400, 'Đề bài không hợp lệ');
  await callService(config.urls.problem, `/problems/${id}`, { token: req.token });
  return id;
}

export function registerRoomRoutes(app) {
  // Tạo phòng: chỉ người phỏng vấn.
  app.post('/rooms', requireAuth, requireRole('interviewer'), async (req, res) => {
    const title = String((req.body && req.body.title) || '').trim();
    if (title.length < 3 || title.length > 100) {
      throw new HttpError(400, 'Tên buổi phỏng vấn phải từ 3 đến 100 ký tự');
    }
    const problemId = await readProblemId(req);

    // Mã phòng sinh ngẫu nhiên nên có thể (rất hiếm) trùng. Trùng thì sinh mã khác, thử tối đa 5 lần.
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        const result = await db.query(
          `INSERT INTO room.rooms (code, title, owner_id, owner_name, problem_id)
           VALUES ($1, $2, $3, $4, $5) RETURNING ${COLS}`,
          [newCode(), title, req.user.id, req.user.name, problemId],
        );
        res.status(201).json(view(result.rows[0], req.user.id));
        return;
      } catch (err) {
        if (err.code !== '23505') throw err; // 23505: trùng giá trị UNIQUE
      }
    }
    throw new HttpError(500, 'Không tạo được mã phòng, hãy thử lại');
  });

  // Danh sách phòng tôi đã tạo hoặc đã tham gia, kèm kết quả lần nộp bài gần nhất.
  app.get('/rooms', requireAuth, async (req, res) => {
    const result = await db.query(
      `SELECT ${COLS},
              (SELECT s.passed || '/' || s.total FROM room.submissions s
                WHERE s.room_id = rooms.id ORDER BY s.id DESC LIMIT 1) AS last_result
         FROM room.rooms
        WHERE owner_id = $1 OR guest_id = $1
        ORDER BY created_at DESC
        LIMIT 100`,
      [req.user.id],
    );
    const list = [];
    for (const row of result.rows) {
      const item = view(row, req.user.id);
      item.lastResult = row.last_result;
      item.online = onlineCount(row.code);
      list.push(item);
    }
    res.json(list);
  });

  // Chi tiết một phòng. Phòng đã kết thúc thì kèm lịch sử nộp bài (chỉ cho thành viên).
  app.get('/rooms/:code', requireAuth, async (req, res) => {
    const row = await getRoom(req.params.code);
    const out = view(row, req.user.id);
    if (out.isMember && row.status === 'ended') {
      const subs = await db.query(
        `SELECT user_name AS "userName", language, passed, total, created_at AS "createdAt"
           FROM room.submissions WHERE room_id = $1 ORDER BY id`,
        [row.id],
      );
      out.submissions = subs.rows;
    }
    res.json(out);
  });
}
