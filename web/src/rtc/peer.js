// Một kết nối WebRTC nối thẳng tới người còn lại trong phòng (P2P). Gồm:
//   - đường âm thanh và đường video (giao thức SRTP, chạy trên UDP)
//   - một kênh dữ liệu "DataChannel" để gửi code, con trỏ, chat (SCTP trên DTLS, chạy trên UDP)
//
// Quy ước: người có mặt trong phòng trước là bên "khởi tạo" (initiator) và luôn là bên gửi lời mời (offer).
// Người vào sau chỉ trả lời (answer). Chỉ một bên mời nên không bao giờ có hai lời mời đụng nhau.
// Phần nhận và xử lý gói báo hiệu nằm ở peer-signal.js.
//
// Phát các sự kiện: 'channel-open', 'channel-close', 'data', 'stream', 'state'.
import { Emitter } from './emitter.js';
import { handleSignal } from './peer-signal.js';

export class Peer extends Emitter {
  // sendSignal(data): hàm gửi một gói báo hiệu cho người kia (đi qua WebSocket của máy chủ).
  constructor(iceServers, initiator, sendSignal) {
    super();
    this.initiator = initiator;
    this.sendSignal = sendSignal;
    this.closed = false;
    this.audioTrack = null;
    this.videoTrack = null;
    this.audioLine = null; // "transceiver": một đường gửi + nhận cho âm thanh
    this.videoLine = null; // tương tự cho video
    this.waitingCandidates = [];
    this.remoteStream = new MediaStream();

    // iceServers: danh sách máy chủ STUN/TURN, trình duyệt dùng chúng để tìm đường nối tới máy kia.
    this.pc = new RTCPeerConnection({ iceServers });
    this.setupChannel();
    this.setupEvents();

    if (initiator) {
      // Mở sẵn một đường âm thanh và một đường video hai chiều, kể cả khi chưa có camera.
      // Sau này bật/tắt camera hay chia sẻ màn hình chỉ là thay track, không phải thương lượng lại.
      this.audioLine = this.pc.addTransceiver('audio', { direction: 'sendrecv' });
      this.videoLine = this.pc.addTransceiver('video', { direction: 'sendrecv' });
    }
  }

  setupChannel() {
    // negotiated + id cố định: hai bên cùng tự tạo kênh với cùng số hiệu, không cần ai mở trước.
    this.channel = this.pc.createDataChannel('collab', { negotiated: true, id: 0 });
    this.channel.binaryType = 'arraybuffer';
    this.channel.onopen = () => {
      if (!this.closed) this.emit('channel-open');
    };
    this.channel.onclose = () => {
      if (!this.closed) this.emit('channel-close');
    };
    this.channel.onmessage = (event) => {
      if (this.closed) return;
      // Dữ liệu là chuỗi (tin điều khiển) hoặc nhị phân (cập nhật tài liệu).
      const data = typeof event.data === 'string' ? event.data : new Uint8Array(event.data);
      this.emit('data', data);
    };
  }

  setupEvents() {
    const pc = this.pc;

    // Trình duyệt tìm ra một địa chỉ mà máy kia có thể thử nối tới (ICE candidate): gửi cho bên kia.
    pc.onicecandidate = (event) => {
      if (!this.closed && event.candidate) this.sendSignal({ candidate: event.candidate });
    };

    // Nhận được một đường âm thanh hoặc hình ảnh từ bên kia.
    pc.ontrack = (event) => {
      if (this.closed) return;
      this.remoteStream.addTrack(event.track);
      this.emit('stream', this.remoteStream);
    };

    pc.onconnectionstatechange = () => {
      if (this.closed) return;
      this.emit('state', pc.connectionState);
      if (pc.connectionState === 'failed') {
        // Đường truyền hỏng (đổi mạng, NAT hết hạn): dò lại đường đi mà không dựng lại cuộc gọi.
        if (this.initiator) pc.restartIce();
        else this.sendSignal({ restart: true });
      }
    };

    // Trình duyệt báo "cần thương lượng": bên khởi tạo soạn lời mời và gửi đi.
    pc.onnegotiationneeded = async () => {
      if (this.closed || !this.initiator) return;
      try {
        await pc.setLocalDescription(); // không truyền tham số: trình duyệt tự tạo offer
        this.sendSignal({ description: pc.localDescription });
      } catch (err) {
        console.warn('Không tạo được lời mời WebRTC', err);
      }
    };
  }

  // Xử lý một gói báo hiệu do bên kia gửi tới.
  handleSignal(data) {
    return handleSignal(this, data);
  }

  // Đặt track âm thanh / hình ảnh sẽ gửi đi (null = không gửi).
  setTracks(audioTrack, videoTrack) {
    this.audioTrack = audioTrack;
    this.videoTrack = videoTrack;
    return this.applyTracks();
  }

  // replaceTrack đổi nguồn phát trên đường có sẵn (ví dụ từ camera sang màn hình) mà không ngắt cuộc gọi.
  async applyTracks() {
    try {
      if (this.audioLine) await this.audioLine.sender.replaceTrack(this.audioTrack);
      if (this.videoLine) await this.videoLine.sender.replaceTrack(this.videoTrack);
    } catch {
      // kết nối vừa đóng
    }
  }

  isChannelOpen() {
    return this.channel.readyState === 'open';
  }

  // Gửi dữ liệu qua kênh P2P. Trả false nếu kênh chưa mở.
  send(data) {
    if (!this.isChannelOpen()) return false;
    try {
      this.channel.send(data);
      return true;
    } catch {
      return false;
    }
  }

  close() {
    this.closed = true;
    this.channel.close();
    this.pc.close();
  }
}
