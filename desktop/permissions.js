// Quyền truy cập thiết bị của cửa sổ ứng dụng.
// Trong trình duyệt, người dùng phải bấm "Cho phép" khi trang xin camera và micro.
// Ứng dụng desktop chỉ mở đúng một trang là CodeMeet nên tự cho phép, nhưng CHỈ với địa chỉ máy chủ đã cấu hình.

// Các quyền CodeMeet cần:
//   media                     camera và micro
//   display-capture           chia sẻ màn hình
//   clipboard-read / -write   nút "Sao chép link"
//   fullscreen                phóng to video
const ALLOWED = ['media', 'display-capture', 'clipboard-read', 'clipboard-sanitized-write', 'fullscreen'];

// Lấy phần "giao thức + tên máy + cổng" của một địa chỉ. Địa chỉ hỏng thì trả về chuỗi rỗng.
function originOf(address) {
  try {
    return new URL(address).origin;
  } catch {
    return '';
  }
}

// session: phiên làm việc của cửa sổ (nơi giữ cookie, quyền, bộ nhớ đệm).
// serverUrl: địa chỉ máy chủ CodeMeet, ví dụ "http://localhost:8080".
export function setupPermissions(session, serverUrl) {
  const trusted = originOf(serverUrl);

  function isAllowed(permission, address) {
    return ALLOWED.includes(permission) && originOf(address) === trusted;
  }

  // Trang xin một quyền (ví dụ gọi getUserMedia): trả lời bằng callback(true) hoặc callback(false).
  session.setPermissionRequestHandler((webContents, permission, callback, details) => {
    callback(isAllowed(permission, details.requestingUrl || webContents.getURL()));
  });

  // Trang hỏi "tôi có quyền này chưa?" mà không xin: trả lời true hoặc false.
  session.setPermissionCheckHandler((webContents, permission, requestingOrigin) => {
    return isAllowed(permission, requestingOrigin);
  });
}
