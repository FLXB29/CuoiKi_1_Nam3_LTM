// Chấm bài bằng MÁY CHẤM CON viết bằng Java, gọi qua RMI đi trong đường hầm HTTPS.
// File này chỉ là cầu nối: nó khởi động chương trình Java GradeClient, chương trình đó mới là bên gọi hàm từ xa.
//
//   Judge (Node) ──khởi động──▶ GradeClient (Java) ──grader.grade(job), đóng gói trong HTTPS──▶ Gateway :8443
//                                                                         Gateway ──HTTP nội bộ──▶ máy chấm con (Java)
//
// Bật chế độ này bằng dòng RMI_URL=https://localhost:8443/api/rmi trong file .env. Mã Java nằm ở thư mục rmi/.
import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { config, ROOT } from '../common/config.mjs';
import { HttpError } from '../common/http.mjs';

const CLASSES = path.join(ROOT, 'rmi', 'out'); // nơi chứa các file .class đã biên dịch
const TIMEOUT_MS = 100000;

// Chạy chương trình Java và trả về những gì nó in ra. Bọc execFile (kiểu callback) thành Promise để dùng với await.
function runJava(args) {
  return new Promise((resolve, reject) => {
    const options = {
      cwd: ROOT, // GradeClient đọc .env và certs/ca.crt theo thư mục gốc dự án
      timeout: TIMEOUT_MS,
      maxBuffer: 8 * 1024 * 1024,
      windowsHide: true,
      env: { ...process.env, RMI_URL: config.rmiUrl, INTERNAL_KEY: config.internalKey },
    };
    execFile('java', ['-Dfile.encoding=UTF-8', '-cp', CLASSES, ...args], options, (err, stdout, stderr) => {
      if (err) reject(new Error((stderr || err.message).trim().split('\n')[0]));
      else resolve(stdout);
    });
  });
}

// tests: mảng { ord, input, expected, sample } lấy từ Problem service.
// Trả về kết quả cùng dạng với gradeAll() trong grade.mjs: { passed, total, results, compileError?, worker }.
export async function gradeRemote(language, code, tests) {
  if (!existsSync(path.join(CLASSES, 'codemeet', 'rmi', 'GradeClient.class'))) {
    throw new HttpError(503, 'Chưa biên dịch phần RMI. Hãy chạy "npm run rmi" trước.');
  }

  // Ghi bài ra một thư mục tạm để chương trình Java đọc. Xong việc thì xóa.
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'rmi-job-'));
  try {
    await fs.writeFile(path.join(dir, 'code'), code);
    const samples = [];
    for (const test of tests) {
      await fs.writeFile(path.join(dir, `${test.ord}.in`), test.input);
      await fs.writeFile(path.join(dir, `${test.ord}.out`), test.expected);
      if (test.sample) samples.push(test.ord);
    }
    await fs.writeFile(path.join(dir, 'samples'), samples.join(' '));

    let output;
    try {
      output = await runJava(['codemeet.rmi.GradeClient', dir, language]);
    } catch (err) {
      console.error('[judge] gọi máy chấm con qua RMI thất bại:', err.message);
      throw new HttpError(503, 'Máy chấm con (RMI) không phản hồi. Kiểm tra đã chạy "npm run rmi" chưa.');
    }

    const result = JSON.parse(output);
    // Cắt bớt phần chữ quá dài trước khi gửi về trình duyệt.
    for (const item of result.results) {
      if (item.actual) item.actual = item.actual.slice(0, 4000);
      if (item.stderr) item.stderr = item.stderr.slice(0, 4000);
    }
    result.via = 'rmi-https'; // để giao diện ghi rõ bài này được chấm qua đường nào
    return result;
  } finally {
    await fs.rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}
