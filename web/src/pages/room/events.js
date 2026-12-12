// Nối các sự kiện của kết nối (RoomLink) với giao diện: ai vào, ai rời, dữ liệu đến, kết quả chạy code...
import { navigate } from '../../router.js';
import { toast } from '../../ui.js';
import { noMedia } from './constants.js';
import { showRoomError, showReplaced } from './screens.js';
import { scheduleStarterCode } from './doc-watch.js';

// Vẽ lại những phần phụ thuộc vào việc ai đang có mặt.
function refreshPresence(ctx) {
  ctx.topbar.render();
  ctx.video.renderRemote();
}

// Dữ liệu từ người kia: chuỗi là tin điều khiển (trạng thái micro/camera), nhị phân là cập nhật tài liệu.
function onPeerData(ctx, data) {
  if (typeof data !== 'string') {
    ctx.collab.handlePeerData(data);
    return;
  }
  let msg;
  try {
    msg = JSON.parse(data);
  } catch {
    return;
  }
  if (msg.k === 'media') {
    ctx.peerMedia = { mic: Boolean(msg.mic), cam: Boolean(msg.cam), screen: Boolean(msg.screen) };
    ctx.video.renderRemote();
  }
}

// Máy chủ xác nhận mình đã vào phòng (cũng xảy ra lại sau mỗi lần rớt mạng rồi nối lại).
function onJoined(ctx, msg) {
  const problemChanged = msg.room.problemId !== ctx.room.problemId;
  ctx.room = msg.room;
  ctx.peer = msg.peers[0] || null;

  ctx.collab.applyServerState(msg.docState); // nạp code máy chủ đang giữ
  ctx.chatPanel.markAllSeen();
  ctx.codeArea.applyLanguage();

  if (ctx.peer) {
    ctx.collab.syncNow(); // gửi cho người kia những gì mình có
    ctx.media.sendState();
  } else {
    ctx.peerMedia = noMedia();
    ctx.collab.peerGone();
  }
  scheduleStarterCode(ctx);
  if (problemChanged) ctx.problemPanel.load();
  refreshPresence(ctx);
}

export function wireEvents(ctx) {
  const link = ctx.link;

  link.on('ws-state', (up) => {
    ctx.wsUp = up;
    ctx.topbar.render();
  });
  link.on('joined', (msg) => onJoined(ctx, msg));

  link.on('peer-joined', (peer) => {
    ctx.peer = peer;
    toast(`${peer.name} đã vào phòng`, 'success');
    ctx.collab.syncNow();
    ctx.media.sendState();
    refreshPresence(ctx);
  });

  link.on('peer-left', () => {
    if (ctx.peer) toast(`${ctx.peer.name} đã rời phòng`, 'info');
    ctx.peer = null;
    ctx.peerMedia = noMedia();
    ctx.collab.peerGone();
    refreshPresence(ctx);
  });

  // Kênh P2P vừa mở: đồng bộ lại một lượt qua kênh mới.
  link.on('channel-open', () => {
    ctx.collab.syncNow();
    ctx.media.sendState();
  });
  link.on('transport', () => ctx.topbar.render());
  link.on('pc-state', (state) => {
    ctx.pcState = state;
    ctx.topbar.render();
  });
  link.on('peer-data', (data) => onPeerData(ctx, data));
  link.on('remote-stream', (stream) => ctx.video.setRemoteStream(stream));

  link.on('exec-start', (msg) => ctx.exec.onStart(msg));
  link.on('exec-result', (msg) => ctx.exec.onResult(msg));

  // Thông tin phòng đổi: có ứng viên vào lần đầu, hoặc người phỏng vấn đổi đề.
  link.on('room-updated', (msg) => {
    const problemChanged = msg.room.problemId !== ctx.room.problemId;
    ctx.room = msg.room;
    ctx.topbar.render();
    if (problemChanged) {
      ctx.problemPanel.load();
      ctx.tabs.show('problem');
      if (!ctx.room.isOwner) toast('Người phỏng vấn vừa đổi đề bài', 'info');
    }
  });

  link.on('room-ended', () => {
    toast('Buổi phỏng vấn đã kết thúc', 'info');
    navigate(`/room/${ctx.code}`, { replace: true }); // nạp lại trang, lần này ở chế độ xem lại
  });
  link.on('replaced', () => showReplaced(ctx.root));
  link.on('denied', (reason) => showRoomError(ctx.root, reason));
}
