// Hàng đợi chấm bài: chỉ cho một số lượt chấm chạy cùng lúc, các lượt khác xếp hàng chờ.
// Nhờ vậy nhiều người bấm "Chạy" cùng lúc cũng không làm quá tải máy chủ.
import { HttpError } from '../common/http.mjs';

const MAX_RUNNING = Number(process.env.JUDGE_CONCURRENCY || 2);
const MAX_WAITING = 20;

let running = 0;
const waiting = []; // mỗi phần tử là một hàm "đánh thức" lượt đang chờ

// Chạy hàm job khi tới lượt. Trả về kết quả của job.
export async function withSlot(job) {
  if (running >= MAX_RUNNING) {
    if (waiting.length >= MAX_WAITING) {
      throw new HttpError(503, 'Máy chấm đang quá tải, hãy thử lại sau ít giây');
    }
    // Tạo một Promise và cất hàm resolve của nó vào hàng đợi.
    // Lượt này sẽ dừng ở "await" cho tới khi một lượt khác xong và gọi hàm đó.
    await new Promise((wakeUp) => waiting.push(wakeUp));
  } else {
    running = running + 1;
  }

  try {
    return await job();
  } finally {
    const next = waiting.shift(); // lấy lượt chờ lâu nhất
    if (next) {
      next(); // nhường luôn chỗ cho lượt đó, số lượt đang chạy không đổi
    } else {
      running = running - 1;
    }
  }
}
