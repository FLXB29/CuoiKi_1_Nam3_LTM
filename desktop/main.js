// ĐIỂM KHỞI ĐỘNG CỦA ỨNG DỤNG DESKTOP CODEMEET.
// Electron = nhân trình duyệt Chromium + Node.js đóng thành một chương trình có cửa sổ riêng.
// Ứng dụng này mở một cửa sổ và hiển thị giao diện CodeMeet do máy chủ phục vụ.
// Vì bên trong là Chromium nên WebRTC (kết nối P2P trên UDP) chạy y như trên trình duyệt.
//   config.js        đọc địa chỉ máy chủ
//   permissions.js   cho phép camera, micro
//   screen-share.js  hộp thoại chọn màn hình để chia sẻ
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { app, BrowserWindow, shell } from 'electron';
import { loadConfig, isPlainHttpOnNetwork } from './config.js';
import { setupPermissions } from './permissions.js';
import { setupScreenShare } from './screen-share.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const config = loadConfig();

// Mỗi hồ sơ lưu phiên đăng nhập ở một thư mục riêng.
// Nhờ vậy mở hai cửa sổ ứng dụng trên cùng một máy vẫn đăng nhập được hai tài khoản khác nhau:
//   npm start            (hồ sơ mặc định)
//   npm run second       (hồ sơ thứ hai, tương đương tham số --profile=2)
if (config.profile) {
  app.setPath('userData', path.join(app.getPath('appData'), 'CodeMeet-' + config.profile));
}

// Chromium chỉ cho mở camera và micro trên trang HTTPS hoặc localhost.
// Khi demo trong mạng nội bộ, máy chủ có địa chỉ kiểu http://192.168.1.10:8080 nên bị chặn.
// Công tắc dưới đây bảo Chromium coi RIÊNG địa chỉ máy chủ đã cấu hình là an toàn.
if (isPlainHttpOnNetwork(config.serverUrl)) {
  app.commandLine.appendSwitch('unsafely-treat-insecure-origin-as-secure', config.serverUrl);
}

// Địa chỉ có thuộc máy chủ CodeMeet không (so phần giao thức + tên máy + cổng).
function isOurServer(address) {
  try {
    return new URL(address).origin === config.serverUrl;
  } catch {
    return false;
  }
}

function showOfflinePage(win) {
  // query: thêm ?url=... vào đường dẫn để trang offline.html biết địa chỉ nào đang lỗi.
  win.loadFile(path.join(HERE, 'offline.html'), { query: { url: config.serverUrl } });
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 860,
    minWidth: 1000,
    minHeight: 640,
    title: 'CodeMeet',
    backgroundColor: '#ffffff',
    autoHideMenuBar: true, // ẩn thanh menu File / Edit / View (bấm Alt để hiện lại)
    webPreferences: {
      // Ba dòng này cách ly trang web với Node.js: trang không đọc ghi được file trên máy.
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
  });

  setupPermissions(win.webContents.session, config.serverUrl);
  setupScreenShare(win.webContents.session);

  // Link mở tab mới (target="_blank"): mở bằng trình duyệt mặc định của máy, không mở thêm cửa sổ.
  win.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url);
    return { action: 'deny' };
  });

  // Trang định chuyển sang một địa chỉ ngoài máy chủ CodeMeet: chặn lại và mở bằng trình duyệt.
  win.webContents.on('will-navigate', (event, address) => {
    if (isOurServer(address) || address.startsWith('file:')) return;
    event.preventDefault();
    shell.openExternal(address);
  });

  // Không tải được trang chính (máy chủ chưa chạy, sai địa chỉ...): hiện trang hướng dẫn.
  // Mã lỗi -3 nghĩa là việc tải bị hủy giữa chừng (do chuyển trang), không phải lỗi thật.
  win.webContents.on('did-fail-load', (event, errorCode, description, address, isMainFrame) => {
    if (isMainFrame && errorCode !== -3 && isOurServer(address)) showOfflinePage(win);
  });

  win.loadURL(config.serverUrl);
}

// whenReady: Electron đã khởi động xong, lúc này mới được tạo cửa sổ.
app.whenReady().then(() => {
  createWindow();
  console.log('[desktop] máy chủ: ' + config.serverUrl + (config.profile ? ', hồ sơ: ' + config.profile : ''));
});

// Đóng hết cửa sổ thì thoát ứng dụng.
app.on('window-all-closed', () => {
  app.quit();
});
