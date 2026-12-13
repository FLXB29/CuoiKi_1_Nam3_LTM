// JUDGE SERVICE: biên dịch và chạy code của người dùng.
//   exec.mjs       chạy một lệnh có giới hạn thời gian và đầu ra
//   languages.mjs  lệnh biên dịch / lệnh chạy của từng ngôn ngữ
//   program.mjs    ghi file nguồn, biên dịch
//   grade.mjs      chấm theo bộ test
//   queue.mjs      giới hạn số lượt chấm cùng lúc
import { config, requireSecrets } from '../common/config.mjs';
import { createApp, listen, HttpError } from '../common/http.mjs';
import { requireAuth } from '../common/auth.mjs';
import { callService } from '../common/call.mjs';
import { LANGS, found, detectLanguages } from './languages.mjs';
import { makeWorkDir, removeWorkDir, prepare } from './program.mjs';
import { gradeAll } from './grade.mjs';
import { withSlot } from './queue.mjs';
import { gradeRemote } from './remote.mjs';

requireSecrets('jwtSecret', 'internalKey');

const MAX_CODE = 64 * 1024;
const MAX_STDIN = 64 * 1024;
const app = createApp('judge');

// Kiểm tra ngôn ngữ và code gửi lên. Trả về { language, code }.
function readCode(body) {
  const data = body || {};
  // Object.keys(LANGS).includes: chỉ nhận đúng các tên ngôn ngữ đã khai báo.
  if (!Object.keys(LANGS).includes(data.language)) throw new HttpError(400, 'Ngôn ngữ không được hỗ trợ');
  if (!found[data.language]) throw new HttpError(400, `Máy chấm chưa cài ${LANGS[data.language].name}`);
  if (typeof data.code !== 'string' || !data.code.trim()) throw new HttpError(400, 'Chưa có code để chạy');
  if (data.code.length > MAX_CODE) throw new HttpError(413, 'Code quá dài (tối đa 64 KB)');
  return { language: data.language, code: data.code };
}

// Tạo thư mục tạm, chuẩn bị chương trình, gọi hàm work(program), rồi luôn dọn thư mục.
async function withProgram(language, code, work) {
  const dir = await makeWorkDir();
  try {
    const program = await prepare(language, code, dir);
    return await work(program);
  } finally {
    await removeWorkDir(dir);
  }
}

app.get('/languages', (req, res) => {
  const list = [];
  for (const id of Object.keys(LANGS)) {
    list.push({ id, name: LANGS[id].name, available: Boolean(found[id]) });
  }
  res.json(list);
});

// Chạy thử với dữ liệu vào do người dùng nhập.
app.post('/run', requireAuth, async (req, res) => {
  const { language, code } = readCode(req.body);
  const stdin = typeof req.body.stdin === 'string' ? req.body.stdin : '';
  if (stdin.length > MAX_STDIN) throw new HttpError(413, 'Dữ liệu vào quá dài (tối đa 64 KB)');

  const result = await withSlot(() =>
    withProgram(language, code, async (program) => {
      if (program.compileError) {
        return { phase: 'compile', ok: false, stdout: '', stderr: program.compileError };
      }
      const run = await program.run(stdin);
      const ok = !run.spawnError && !run.timedOut && !run.truncated && run.code === 0;
      return {
        phase: 'run',
        ok,
        stdout: run.stdout,
        stderr: run.spawnError ? `Không chạy được chương trình: ${run.spawnError}` : run.stderr,
        exitCode: run.code,
        timedOut: run.timedOut,
        truncated: run.truncated,
        timeMs: run.timeMs,
      };
    }),
  );
  res.json(result);
});

// Nộp bài: lấy bộ test từ Problem service (lời gọi nội bộ) rồi chấm.
app.post('/submit', requireAuth, async (req, res) => {
  const { language, code } = readCode(req.body);
  const problemId = Number(req.body.problemId);
  if (!Number.isInteger(problemId) || problemId <= 0) throw new HttpError(400, 'Phòng này chưa chọn đề bài');

  const tests = await callService(config.urls.problem, `/internal/problems/${problemId}/tests`, { internal: true });

  // Có cấu hình RMI_URL: giao bài cho máy chấm con (Java) qua RMI trong đường hầm HTTPS.
  if (config.rmiUrl) {
    res.json(await withSlot(() => gradeRemote(language, code, tests)));
    return;
  }
  const result = await withSlot(() =>
    withProgram(language, code, async (program) => {
      if (program.compileError) {
        return { compileError: program.compileError, passed: 0, total: tests.length, results: [] };
      }
      return gradeAll(program, tests);
    }),
  );
  res.json(result);
});

await detectLanguages();
listen(app, 'judge', config.ports.judge);
