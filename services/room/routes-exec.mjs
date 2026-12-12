// Chạy thử và nộp bài. Đây là chỗ thấy rõ các service phối hợp với nhau:
//   trình duyệt -> Room (kiểm tra quyền) -> Judge (chạy code) -> Problem (cấp test ẩn)
// Kết quả được phát cho cả hai người trong phòng qua WebSocket.
import crypto from 'node:crypto';
import { config } from '../common/config.mjs';
import { HttpError } from '../common/http.mjs';
import { requireAuth } from '../common/auth.mjs';
import { callService } from '../common/call.mjs';
import { db, getRoom, isMember } from './db.mjs';
import { broadcast } from './live.mjs';

// Các phòng đang có một lượt chạy. Mỗi phòng chỉ chạy một lượt tại một thời điểm.
const busy = new Set();

// Gọi Judge service. kind là 'run' (chạy thử) hoặc 'submit' (nộp bài chấm theo test).
function callJudge(kind, req, row) {
  const body = { language: req.body.language, code: req.body.code };
  if (kind === 'run') {
    body.stdin = req.body.stdin;
    return callService(config.urls.judge, '/run', { method: 'POST', token: req.token, timeoutMs: 45000, body });
  }
  body.problemId = row.problem_id;
  return callService(config.urls.judge, '/submit', { method: 'POST', token: req.token, timeoutMs: 90000, body });
}

async function execute(req, res, kind) {
  const row = await getRoom(req.params.code);
  if (!isMember(row, req.user.id)) throw new HttpError(403, 'Bạn không ở trong phòng này');
  if (row.status !== 'open') throw new HttpError(409, 'Buổi phỏng vấn đã kết thúc');
  if (kind === 'submit' && !row.problem_id) {
    throw new HttpError(400, 'Phòng này chưa chọn đề bài nên chưa nộp được');
  }
  if (busy.has(row.code)) throw new HttpError(409, 'Đang có một lượt chạy khác, hãy đợi xong');
  if (!req.body) throw new HttpError(400, 'Thiếu dữ liệu');

  const by = { id: req.user.id, name: req.user.name };
  const language = req.body.language;
  // Mã định danh của lượt chạy. Người bấm nhận kết quả qua cả HTTP lẫn WebSocket,
  // trình duyệt dựa vào mã này để không hiển thị hai lần.
  const id = crypto.randomUUID();

  busy.add(row.code);
  broadcast(row.code, { type: 'exec-start', kind, by });
  try {
    const result = await callJudge(kind, req, row);
    if (kind === 'submit') {
      await db.query(
        `INSERT INTO room.submissions (room_id, user_id, user_name, language, passed, total)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [row.id, by.id, by.name, language, result.passed, result.total],
      );
    }
    const message = { type: 'exec-result', id, kind, by, language, result };
    broadcast(row.code, message);
    res.json(message);
  } catch (err) {
    // Báo lỗi cho người còn lại. Người bấm nhận lỗi qua phản hồi HTTP.
    broadcast(row.code, { type: 'exec-result', id, kind, by, language, error: err.message }, by.id);
    throw err;
  } finally {
    busy.delete(row.code);
  }
}

export function registerExecRoutes(app) {
  app.post('/rooms/:code/run', requireAuth, (req, res) => execute(req, res, 'run'));
  app.post('/rooms/:code/submit', requireAuth, (req, res) => execute(req, res, 'submit'));
}
