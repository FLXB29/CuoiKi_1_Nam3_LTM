// Chấm một chương trình theo bộ test: chạy từng test, so kết quả in ra với kết quả mong đợi.
const SUBMIT_BUDGET_MS = 30000; // tổng thời gian chạy tối đa cho một lần nộp bài

// Chuẩn hóa trước khi so sánh: bỏ \r, bỏ dấu cách cuối mỗi dòng, bỏ dòng trống cuối.
// Nhờ vậy in thừa một dấu xuống dòng ở cuối vẫn được tính là đúng.
function normalize(text) {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const trimmed = lines.map((line) => line.trimEnd());
  return trimmed.join('\n').trimEnd();
}

// Các trạng thái: AC = đúng, WA = sai kết quả, TLE = quá thời gian,
// RE = lỗi khi chạy, OLE = in ra quá nhiều, SKIP = bỏ qua vì hết tổng thời gian.
function statusOf(result, expected) {
  if (result.spawnError) return 'RE';
  if (result.timedOut) return 'TLE';
  if (result.truncated) return 'OLE';
  if (result.code !== 0) return 'RE';
  if (normalize(result.stdout) === normalize(expected)) return 'AC';
  return 'WA';
}

// program.run(stdin) chạy chương trình một lần. tests là mảng { ord, input, expected, sample }.
export async function gradeAll(program, tests) {
  const results = [];
  let passed = 0;
  let spent = 0;

  for (const test of tests) {
    if (spent >= SUBMIT_BUDGET_MS) {
      results.push({ ord: test.ord, sample: test.sample, status: 'SKIP', timeMs: 0 });
      continue;
    }

    const run = await program.run(test.input);
    spent = spent + run.timeMs;
    const status = statusOf(run, test.expected);
    if (status === 'AC') passed = passed + 1;

    const item = { ord: test.ord, sample: test.sample, status, timeMs: run.timeMs };
    if (test.sample) {
      // Test ví dụ: trả đầy đủ để ứng viên thấy mình sai ở đâu.
      item.input = test.input;
      item.expected = test.expected;
      item.actual = run.stdout.slice(0, 4000);
      item.stderr = run.stderr.slice(0, 4000);
    } else if (status === 'RE') {
      // Test ẩn: không lộ dữ liệu, chỉ cho xem thông báo lỗi khi chương trình bị lỗi.
      item.stderr = run.stderr.slice(0, 2000);
    }
    if (run.spawnError) {
      // Không khởi động được chương trình: các test sau cũng sẽ vậy, bỏ qua luôn cho khỏi chờ.
      item.stderr = run.spawnError;
      spent = SUBMIT_BUDGET_MS;
    }
    results.push(item);
  }

  return { passed, total: tests.length, results };
}
