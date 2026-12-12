// Khung HTTP dùng chung cho mọi service: tạo app Express, xử lý lỗi, mở cổng.
import express from 'express';

// Lỗi có kèm mã HTTP (400, 403, 404...). Ném ra ở bất kỳ đâu trong một route,
// hàm xử lý lỗi trong listen() sẽ bắt được và trả về cho trình duyệt dạng { error: "..." }.
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function createApp(name) {
  const app = express();
  app.disable('x-powered-by'); // không để lộ tên framework trong header
  app.use(express.json({ limit: '2mb' })); // tự đọc body JSON vào req.body

  // Đường dẫn để gateway hỏi "service này còn sống không".
  app.get('/health', (req, res) => {
    res.json({ service: name, status: 'ok' });
  });
  return app;
}

// Chọn câu báo lỗi gửi về trình duyệt. Lỗi 500 không rõ nguồn gốc thì không lộ chi tiết.
function errorMessage(err, status) {
  if (err.type === 'entity.too.large') return 'Dữ liệu gửi lên quá lớn';
  if (err.type === 'entity.parse.failed') return 'JSON không hợp lệ';
  if (status >= 500 && !(err instanceof HttpError)) return 'Lỗi máy chủ';
  return err.message;
}

// Gọi sau khi đã khai báo hết route: gắn xử lý 404, xử lý lỗi, rồi mở cổng.
// Trả về máy chủ HTTP (Room service cần nó để gắn WebSocket).
export function listen(app, name, port) {
  app.use((req, res) => {
    res.status(404).json({ error: 'Không tìm thấy' });
  });

  // Express nhận ra đây là hàm xử lý lỗi nhờ có đủ 4 tham số.
  // Với Express 5, lỗi ném ra trong route async cũng tự chạy vào đây.
  app.use((err, req, res, next) => {
    const status = err.status || err.statusCode || 500;
    if (status >= 500) console.error(`[${name}]`, err);
    res.status(status).json({ error: errorMessage(err, status) });
  });

  return app.listen(port, () => {
    console.log(`[${name}] đang chạy ở cổng ${port}`);
  });
}
