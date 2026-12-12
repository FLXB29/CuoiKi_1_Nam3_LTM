// PROBLEM SERVICE: ngân hàng đề bài và test case.
// Trình duyệt chỉ xem được test ví dụ. Test ẩn chỉ trả cho Judge service qua đường dẫn nội bộ.
import { config, requireSecrets } from '../common/config.mjs';
import { createApp, listen, HttpError } from '../common/http.mjs';
import { requireAuth, requireRole, requireInternal } from '../common/auth.mjs';
import { db, inTransaction, insertProblem, seedIfEmpty } from './db.mjs';
import { readProblemInput } from './validate.mjs';

requireSecrets('jwtSecret', 'internalKey');
await seedIfEmpty();

const app = createApp('problem');

// Lấy id đề từ đường dẫn (/problems/7 -> 7). Không phải số nguyên dương thì coi như không tìm thấy.
function problemId(req) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(404, 'Không tìm thấy đề bài');
  return id;
}

// Danh sách đề: đề mẫu của hệ thống (created_by rỗng) và đề do chính người dùng tạo.
app.get('/problems', requireAuth, async (req, res) => {
  const result = await db.query(
    `SELECT p.id, p.title, p.difficulty, p.created_by,
            (SELECT count(*)::int FROM problem.tests t WHERE t.problem_id = p.id) AS test_count
       FROM problem.problems p
      WHERE p.created_by IS NULL OR p.created_by = $1
      ORDER BY p.created_by NULLS FIRST, p.id`,
    [req.user.id],
  );
  const list = [];
  for (const row of result.rows) {
    list.push({
      id: row.id,
      title: row.title,
      difficulty: row.difficulty,
      testCount: row.test_count,
      mine: row.created_by === req.user.id,
    });
  }
  res.json(list);
});

// Chi tiết một đề, chỉ kèm các test ví dụ.
app.get('/problems/:id', requireAuth, async (req, res) => {
  const id = problemId(req);
  const found = await db.query('SELECT * FROM problem.problems WHERE id = $1', [id]);
  if (found.rowCount === 0) throw new HttpError(404, 'Không tìm thấy đề bài');
  const row = found.rows[0];

  const samples = await db.query(
    'SELECT ord, input, expected FROM problem.tests WHERE problem_id = $1 AND is_sample ORDER BY ord',
    [id],
  );
  const total = await db.query('SELECT count(*)::int AS n FROM problem.tests WHERE problem_id = $1', [id]);

  res.json({
    id: row.id,
    title: row.title,
    difficulty: row.difficulty,
    description: row.description,
    samples: samples.rows,
    testCount: total.rows[0].n,
    mine: row.created_by === req.user.id,
  });
});

app.post('/problems', requireAuth, requireRole('interviewer'), async (req, res) => {
  const problem = readProblemInput(req.body);
  problem.createdBy = req.user.id;
  problem.authorName = req.user.name;
  const id = await inTransaction((client) => insertProblem(client, problem));
  res.status(201).json({ id });
});

// Chỉ xóa được đề của chính mình. Các test bị xóa theo nhờ ON DELETE CASCADE.
app.delete('/problems/:id', requireAuth, async (req, res) => {
  const result = await db.query('DELETE FROM problem.problems WHERE id = $1 AND created_by = $2', [
    problemId(req),
    req.user.id,
  ]);
  if (result.rowCount === 0) throw new HttpError(404, 'Không tìm thấy đề bài, hoặc đề này không phải của bạn');
  res.json({ ok: true });
});

// Nội bộ: Judge service lấy toàn bộ test (kể cả test ẩn) để chấm.
app.get('/internal/problems/:id/tests', requireInternal, async (req, res) => {
  const result = await db.query(
    'SELECT ord, input, expected, is_sample AS sample FROM problem.tests WHERE problem_id = $1 ORDER BY ord',
    [problemId(req)],
  );
  if (result.rowCount === 0) throw new HttpError(404, 'Đề bài không tồn tại hoặc chưa có test');
  res.json(result.rows);
});

listen(app, 'problem', config.ports.problem);
