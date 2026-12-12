// Phần database của Room service: bảng phòng, bảng lịch sử nộp bài và các hàm đọc phòng.
import { openDb } from '../common/db.mjs';
import { HttpError } from '../common/http.mjs';

export const db = await openDb('room', `
  CREATE TABLE IF NOT EXISTS room.rooms (
    id         SERIAL PRIMARY KEY,
    code       TEXT NOT NULL UNIQUE,
    title      TEXT NOT NULL,
    owner_id   INT NOT NULL,
    owner_name TEXT NOT NULL,
    guest_id   INT,
    guest_name TEXT,
    problem_id INT,
    language   TEXT NOT NULL DEFAULT 'javascript',
    status     TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'ended')),
    doc_state  BYTEA,
    final_code TEXT,
    rating     INT,
    feedback   TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    ended_at   TIMESTAMPTZ
  );
  CREATE TABLE IF NOT EXISTS room.submissions (
    id         SERIAL PRIMARY KEY,
    room_id    INT NOT NULL REFERENCES room.rooms(id) ON DELETE CASCADE,
    user_id    INT NOT NULL,
    user_name  TEXT NOT NULL,
    language   TEXT NOT NULL,
    passed     INT NOT NULL,
    total      INT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );
`);

// Các cột thường dùng. Không lấy doc_state (bản chụp tài liệu, khá nặng) trừ khi thật sự cần.
export const COLS =
  'id, code, title, owner_id, owner_name, guest_id, guest_name, problem_id, language, status, ' +
  'final_code, rating, feedback, created_at, ended_at';

// Người dùng có thuộc phòng không: là chủ phòng (owner) hoặc ứng viên (guest).
export function isMember(row, userId) {
  return row.owner_id === userId || row.guest_id === userId;
}

// Đổi một dòng trong database thành object gửi cho trình duyệt.
// Mỗi người nhận một bản khác nhau theo quyền: chỉ chủ phòng thấy điểm đánh giá và nhận xét.
export function view(row, userId) {
  const isOwner = row.owner_id === userId;
  const member = isMember(row, userId);
  const out = {
    code: row.code,
    title: row.title,
    ownerId: row.owner_id,
    ownerName: row.owner_name,
    guestId: row.guest_id,
    guestName: row.guest_name,
    problemId: row.problem_id,
    language: row.language,
    status: row.status,
    createdAt: row.created_at,
    endedAt: row.ended_at,
    isOwner,
    isMember: member,
  };
  if (row.status === 'ended' && member) out.finalCode = row.final_code || '';
  if (isOwner) {
    out.rating = row.rating;
    out.feedback = row.feedback;
  }
  return out;
}

// Tìm phòng theo mã. Không có thì ném lỗi 404.
export async function getRoom(code) {
  const upper = String(code || '').toUpperCase();
  const result = await db.query(`SELECT ${COLS} FROM room.rooms WHERE code = $1`, [upper]);
  if (result.rowCount === 0) throw new HttpError(404, 'Phòng không tồn tại');
  return result.rows[0];
}
