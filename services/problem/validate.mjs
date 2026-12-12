// Kiểm tra dữ liệu khi người phỏng vấn tạo đề mới. Sai chỗ nào thì ném lỗi 400 kèm lý do.
import { HttpError } from '../common/http.mjs';

const DIFFICULTIES = ['easy', 'medium', 'hard'];

// Đổi xuống dòng kiểu Windows (\r\n) về kiểu chuẩn (\n) để so sánh kết quả không bị lệch.
function cleanText(value) {
  if (value === undefined || value === null) return '';
  return String(value).replace(/\r\n/g, '\n');
}

function readTests(rawTests) {
  if (!Array.isArray(rawTests) || rawTests.length < 1 || rawTests.length > 20) {
    throw new HttpError(400, 'Cần từ 1 đến 20 test');
  }
  const tests = [];
  let hasSample = false;
  for (let i = 0; i < rawTests.length; i++) {
    const raw = rawTests[i] || {};
    const input = cleanText(raw.input);
    const expected = cleanText(raw.expected);
    if (!expected.trim()) throw new HttpError(400, `Test ${i + 1} chưa có kết quả mong đợi`);
    if (input.length > 10000 || expected.length > 10000) {
      throw new HttpError(400, `Test ${i + 1} quá dài (tối đa 10.000 ký tự)`);
    }
    const sample = Boolean(raw.sample);
    if (sample) hasSample = true;
    tests.push({ input, expected, sample });
  }
  // Luôn có ít nhất một test ví dụ để ứng viên hiểu định dạng vào/ra.
  if (!hasSample) tests[0].sample = true;
  return tests;
}

// Trả về { title, difficulty, description, tests } đã được làm sạch.
export function readProblemInput(body) {
  const data = body || {};
  const title = String(data.title || '').trim();
  const description = String(data.description || '').trim();
  const difficulty = data.difficulty;

  if (title.length < 3 || title.length > 120) throw new HttpError(400, 'Tên đề phải từ 3 đến 120 ký tự');
  if (description.length < 10 || description.length > 10000) {
    throw new HttpError(400, 'Mô tả đề phải từ 10 đến 10.000 ký tự');
  }
  if (!DIFFICULTIES.includes(difficulty)) throw new HttpError(400, 'Độ khó không hợp lệ');

  return { title, difficulty, description, tests: readTests(data.tests) };
}
