// Phần database của Problem service: tạo bảng, thêm đề, nạp đề mẫu.
import { openDb } from '../common/db.mjs';
import { SEED } from './seed.mjs';

export const db = await openDb('problem', `
  CREATE TABLE IF NOT EXISTS problem.problems (
    id          SERIAL PRIMARY KEY,
    title       TEXT NOT NULL,
    difficulty  TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
    description TEXT NOT NULL,
    created_by  INT,
    author_name TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
  );
  CREATE TABLE IF NOT EXISTS problem.tests (
    id         SERIAL PRIMARY KEY,
    problem_id INT NOT NULL REFERENCES problem.problems(id) ON DELETE CASCADE,
    ord        INT NOT NULL,
    input      TEXT NOT NULL,
    expected   TEXT NOT NULL,
    is_sample  BOOLEAN NOT NULL DEFAULT false
  );
`);

// Chạy một nhóm câu lệnh trong "giao dịch": hoặc tất cả cùng thành công, hoặc không câu nào được ghi.
// Nhờ vậy không bao giờ có đề bài được lưu mà thiếu test.
export async function inTransaction(work) {
  const client = await db.connect(); // mượn riêng một kết nối cho giao dịch này
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release(); // trả kết nối lại cho hệ thống
  }
}

// Thêm một đề cùng các test của nó. problem.tests là mảng { input, expected, sample }.
export async function insertProblem(client, problem) {
  const inserted = await client.query(
    `INSERT INTO problem.problems (title, difficulty, description, created_by, author_name)
     VALUES ($1, $2, $3, $4, $5) RETURNING id`,
    [problem.title, problem.difficulty, problem.description, problem.createdBy || null, problem.authorName || null],
  );
  const id = inserted.rows[0].id;

  for (let i = 0; i < problem.tests.length; i++) {
    const test = problem.tests[i];
    await client.query(
      'INSERT INTO problem.tests (problem_id, ord, input, expected, is_sample) VALUES ($1, $2, $3, $4, $5)',
      [id, i + 1, test.input, test.expected, test.sample],
    );
  }
  return id;
}

// Lần chạy đầu tiên (chưa có đề hệ thống nào) thì nạp bộ đề mẫu.
export async function seedIfEmpty() {
  const count = await db.query('SELECT count(*)::int AS n FROM problem.problems WHERE created_by IS NULL');
  if (count.rows[0].n > 0) return;

  await inTransaction(async (client) => {
    for (const item of SEED) {
      const tests = [];
      for (let i = 0; i < item.tests.length; i++) {
        // Mỗi test trong seed là cặp [dữ liệu vào, kết quả]. Hai test đầu là ví dụ cho ứng viên xem.
        tests.push({ input: item.tests[i][0], expected: item.tests[i][1], sample: i < 2 });
      }
      await insertProblem(client, { title: item.title, difficulty: item.difficulty, description: item.description, tests });
    }
  });
  console.log(`[problem] đã nạp ${SEED.length} đề mẫu`);
}
