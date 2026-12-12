// Các route chỉ chủ phòng dùng được: đổi đề, kết thúc buổi phỏng vấn, xóa phòng.
import { HttpError } from '../common/http.mjs';
import { requireAuth } from '../common/auth.mjs';
import { db, COLS, view, getRoom } from './db.mjs';
import { live, send, broadcastRoom } from './live.mjs';
import { readProblemId } from './routes-rooms.mjs';

// Lấy phòng và kiểm tra người gọi là chủ phòng.
async function getOwnRoom(req, deniedMessage) {
  const row = await getRoom(req.params.code);
  if (row.owner_id !== req.user.id) throw new HttpError(403, deniedMessage);
  return row;
}

function requireOpen(row) {
  if (row.status !== 'open') throw new HttpError(409, 'Buổi phỏng vấn đã kết thúc');
}

export function registerManageRoutes(app) {
  // Đổi đề bài giữa buổi. Cả phòng nhận được thông báo 'room-updated' qua WebSocket.
  app.patch('/rooms/:code', requireAuth, async (req, res) => {
    const row = await getOwnRoom(req, 'Chỉ người phỏng vấn mới đổi được đề');
    requireOpen(row);
    const problemId = await readProblemId(req);
    const result = await db.query(`UPDATE room.rooms SET problem_id = $1 WHERE id = $2 RETURNING ${COLS}`, [
      problemId,
      row.id,
    ]);
    broadcastRoom('room-updated', result.rows[0]);
    res.json(view(result.rows[0], req.user.id));
  });

  // Kết thúc buổi phỏng vấn, lưu điểm đánh giá, nhận xét và code cuối cùng.
  app.post('/rooms/:code/end', requireAuth, async (req, res) => {
    const row = await getOwnRoom(req, 'Chỉ người phỏng vấn mới kết thúc được buổi phỏng vấn');
    requireOpen(row);
    const body = req.body || {};

    let rating = null;
    if (body.rating !== null && body.rating !== undefined && body.rating !== '') {
      rating = Number(body.rating);
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        throw new HttpError(400, 'Điểm đánh giá phải từ 1 đến 5');
      }
    }
    const feedback = String(body.feedback || '').slice(0, 5000);
    // Không gửi finalCode thì giữ bản đã lưu gần nhất.
    let finalCode = row.final_code;
    if (typeof body.finalCode === 'string') finalCode = body.finalCode.slice(0, 200000);

    const result = await db.query(
      `UPDATE room.rooms
          SET status = 'ended', ended_at = now(), rating = $1, feedback = $2, final_code = $3
        WHERE id = $4 RETURNING ${COLS}`,
      [rating, feedback, finalCode, row.id],
    );
    broadcastRoom('room-ended', result.rows[0]);
    res.json(view(result.rows[0], req.user.id));
  });

  // Xóa phòng. Ai đang ở trong phòng sẽ bị ngắt kết nối.
  app.delete('/rooms/:code', requireAuth, async (req, res) => {
    const row = await getOwnRoom(req, 'Chỉ người tạo phòng mới xóa được phòng');
    await db.query('DELETE FROM room.rooms WHERE id = $1', [row.id]);

    const peers = live.get(row.code);
    if (peers) {
      for (const ws of peers.values()) {
        send(ws, { type: 'error', fatal: true, message: 'Phòng đã bị xóa' });
        ws.close(4003); // 4003: mã đóng tự đặt, nghĩa là "bị từ chối, đừng nối lại"
      }
    }
    res.json({ ok: true });
  });
}
