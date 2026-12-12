// Mối nối của một người với phòng: ghép kết nối WebSocket (tới máy chủ) với kết nối P2P (tới người kia).
// Các phần khác của trang chỉ làm việc với lớp này.
//
// Sự kiện phát ra:
//   'ws-state' (bool)     'joined' (msg)        'peer-joined' (peer)   'peer-left'
//   'channel-open'        'transport'           'pc-state' (chuỗi)     'peer-data' (dữ liệu)
//   'remote-stream' (stream hoặc null)          'replaced'             'denied' (lý do)
//   và mọi tin khác của máy chủ theo đúng tên: 'exec-start', 'exec-result', 'room-updated', 'room-ended'.
import { Emitter } from './emitter.js';
import { SignalSocket } from './signal-socket.js';
import { Peer } from './peer.js';
import { toBase64, fromBase64 } from './base64.js';

export class RoomLink extends Emitter {
  constructor(roomCode, getToken, iceServers) {
    super();
    this.iceServers = iceServers;
    this.peer = null; // thông tin người còn lại: { id, name, role }
    this.rtc = null; // kết nối P2P tới người đó (lớp Peer)
    this.audioTrack = null;
    this.videoTrack = null;

    this.socket = new SignalSocket(roomCode, getToken);
    this.socket.on('state', (up) => this.emit('ws-state', up));
    this.socket.on('replaced', () => this.emit('replaced'));
    this.socket.on('denied', (reason) => this.emit('denied', reason));
    this.socket.on('message', (msg) => this.onServerMessage(msg));
  }

  connect() {
    this.socket.connect();
  }

  onServerMessage(msg) {
    if (msg.type === 'joined') {
      // Mình vừa vào phòng. Nếu đã có người thì họ là bên khởi tạo, mình chờ lời mời.
      this.peer = msg.peers[0] || null;
      this.emit('joined', msg);
      if (this.peer) this.startPeer(false);
      else this.stopPeer();
    } else if (msg.type === 'peer-joined') {
      // Có người vào sau mình: mình là bên khởi tạo.
      this.peer = msg.peer;
      this.emit('peer-joined', msg.peer);
      this.startPeer(true);
    } else if (msg.type === 'peer-left') {
      this.peer = null;
      this.stopPeer();
      this.emit('peer-left');
    } else if (msg.type === 'signal') {
      if (this.rtc) this.rtc.handleSignal(msg.data).catch((err) => console.warn('Lỗi báo hiệu', err));
    } else if (msg.type === 'relay') {
      // Dữ liệu người kia gửi vòng qua máy chủ: b = nhị phân (base64), t = chuỗi.
      if (msg.data && msg.data.b) this.emit('peer-data', fromBase64(msg.data.b));
      else if (msg.data && typeof msg.data.t === 'string') this.emit('peer-data', msg.data.t);
    } else if (msg.type !== 'error') {
      this.emit(msg.type, msg);
    }
    this.emit('transport');
  }

  startPeer(initiator) {
    this.stopPeer();
    const rtc = new Peer(this.iceServers, initiator, (data) => this.socket.send({ type: 'signal', data }));
    this.rtc = rtc;
    rtc.on('channel-open', () => {
      this.emit('transport');
      this.emit('channel-open');
    });
    rtc.on('channel-close', () => this.emit('transport'));
    rtc.on('data', (data) => this.emit('peer-data', data));
    rtc.on('stream', (stream) => this.emit('remote-stream', stream));
    rtc.on('state', (state) => this.emit('pc-state', state));
    rtc.setTracks(this.audioTrack, this.videoTrack);
  }

  stopPeer() {
    if (!this.rtc) return;
    this.rtc.close();
    this.rtc = null;
    this.emit('remote-stream', null);
    this.emit('pc-state', 'closed');
  }

  // Đổi track đang gửi đi, ví dụ khi có camera hoặc khi chia sẻ màn hình.
  setTracks(audioTrack, videoTrack) {
    this.audioTrack = audioTrack;
    this.videoTrack = videoTrack;
    if (this.rtc) return this.rtc.setTracks(audioTrack, videoTrack);
    return Promise.resolve();
  }

  // Đường đang dùng để gửi dữ liệu code: 'p2p' (trực tiếp), 'relay' (vòng qua máy chủ) hoặc 'none'.
  transport() {
    if (this.rtc && this.rtc.isChannelOpen()) return 'p2p';
    if (this.socket.ready && this.peer) return 'relay';
    return 'none';
  }

  // Gửi dữ liệu (chuỗi hoặc Uint8Array) cho người kia.
  // Ưu tiên kênh P2P. Kênh chưa mở (đang kết nối, hoặc mạng chặn UDP) thì gửi vòng qua máy chủ.
  sendPeer(data) {
    if (this.rtc && this.rtc.send(data)) return true;
    if (!this.peer) return false;
    const packed = typeof data === 'string' ? { t: data } : { b: toBase64(data) };
    return this.socket.send({ type: 'relay', data: packed });
  }

  // Gửi một tin cho máy chủ (ví dụ bản chụp tài liệu).
  sendWs(message) {
    return this.socket.send(message);
  }

  // Trả về RTCPeerConnection đang dùng (để đọc thông số đường truyền), hoặc null.
  getPeerConnection() {
    return this.rtc ? this.rtc.pc : null;
  }

  close() {
    this.stopPeer();
    this.socket.close();
  }
}
