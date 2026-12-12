// Gọi sang một service khác qua HTTP. Đây là cách duy nhất các service trao đổi với nhau.
import { config } from './config.mjs';
import { HttpError } from './http.mjs';

// base: địa chỉ service (ví dụ config.urls.judge), path: đường dẫn (ví dụ '/run').
// options: { method, body, token, internal, timeoutMs }
//   token    : chuyển tiếp JWT của người dùng để service kia biết ai đang yêu cầu
//   internal : gửi kèm khóa nội bộ, dùng cho các đường dẫn /internal/...
export async function callService(base, path, options = {}) {
  const headers = {};
  if (options.body !== undefined) headers['content-type'] = 'application/json';
  if (options.token) headers.authorization = `Bearer ${options.token}`;
  if (options.internal) headers['x-internal-key'] = config.internalKey;

  let response;
  try {
    response = await fetch(base + path, {
      method: options.method || 'GET',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      // AbortSignal.timeout tự hủy yêu cầu nếu quá thời gian, tránh treo mãi khi service kia chết.
      signal: AbortSignal.timeout(options.timeoutMs || 10000),
    });
  } catch {
    throw new HttpError(503, 'Một dịch vụ phía sau không phản hồi, vui lòng thử lại');
  }

  let data = {};
  try {
    data = await response.json();
  } catch {
    // service kia không trả JSON: coi như không có dữ liệu
  }

  // Service kia báo lỗi thì chuyển nguyên mã lỗi và câu báo lỗi về cho người gọi.
  if (!response.ok) throw new HttpError(response.status, data.error || 'Lỗi dịch vụ');
  return data;
}
