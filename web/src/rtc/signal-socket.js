// Kết nối WebSocket tới Room service, tự nối lại khi rớt mạng.
// Phát các sự kiện:
//   'state'    (true/false)  đã vào phòng / mất kết nối
//   'message'  (object)      một tin nhắn từ máy chủ
//   'replaced'               tài khoản này vừa mở phòng ở tab khác
//   'denied'   (lý do)       máy chủ từ chối cho vào phòng
import { Emitter } from './emitter.js';

export class SignalSocket extends Emitter {
  constructor(roomCode, getToken) {
    super();
    this.roomCode = roomCode;
    this.getToken = getToken;
    this.ws = null;
    this.ready = false; // true sau khi máy chủ xác nhận đã vào phòng
    this.closedByUs = false;
    this.retryCount = 0;
    this.denyReason = '';
  }

  connect() {
    if (this.closedByUs) return;
    // Trang chạy HTTPS thì WebSocket phải dùng wss (có mã hóa), còn HTTP thì dùng ws.
    const scheme = location.protocol === 'https:' ? 'wss' : 'ws';
    const ws = new WebSocket(`${scheme}://${location.host}/ws`);
    this.ws = ws;

    ws.onopen = () => {
      this.retryCount = 0;
      // Tin đầu tiên luôn là tin xác thực: tôi là ai (token) và muốn vào phòng nào.
      ws.send(JSON.stringify({ type: 'auth', token: this.getToken(), room: this.roomCode }));
    };

    ws.onmessage = (event) => {
      let msg;
      try {
        msg = JSON.parse(event.data);
      } catch {
        return;
      }
      if (msg.type === 'joined') {
        this.ready = true;
        this.emit('state', true);
      }
      if (msg.type === 'error' && msg.fatal) this.denyReason = msg.message;
      this.emit('message', msg);
    };

    ws.onclose = (event) => {
      if (this.ws !== ws) return; // sự kiện của một kết nối cũ
      this.ready = false;
      this.emit('state', false);
      if (this.closedByUs) return;

      // Mã đóng do Room service đặt: 4001 = bị tab khác thay thế, 4003 = bị từ chối.
      if (event.code === 4001) return this.emit('replaced');
      if (event.code === 4003) return this.emit('denied', this.denyReason || 'Không vào được phòng');

      // Rớt mạng: thử nối lại sau 1 giây, 2 giây, 4 giây, rồi tối đa 8 giây mỗi lần.
      const delay = Math.min(1000 * Math.pow(2, this.retryCount), 8000);
      this.retryCount = this.retryCount + 1;
      setTimeout(() => this.connect(), delay);
    };
  }

  // Gửi một object lên máy chủ. Trả false nếu chưa kết nối.
  send(message) {
    if (!this.ready || this.ws.readyState !== WebSocket.OPEN) return false;
    this.ws.send(JSON.stringify(message));
    return true;
  }

  close() {
    this.closedByUs = true;
    if (this.ws) this.ws.close();
  }
}
