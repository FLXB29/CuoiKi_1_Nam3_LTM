// Xử lý các gói báo hiệu WebRTC mà người kia gửi tới (đi qua WebSocket của máy chủ).
// Có ba loại gói:
//   description : bản mô tả phiên (SDP). Loại "offer" là lời mời, loại "answer" là câu trả lời.
//   candidate   : một địa chỉ mà bên kia có thể được liên lạc (ICE candidate).
//   restart     : bên trả lời nhờ bên khởi tạo dò lại đường truyền.

// Thêm một địa chỉ của bên kia vào danh sách thử kết nối.
async function addCandidate(peer, candidate) {
  try {
    await peer.pc.addIceCandidate(candidate);
  } catch {
    // một địa chỉ không dùng được thì bỏ qua, còn các địa chỉ khác
  }
}

// Bên trả lời: dùng lại đúng các đường (âm thanh, video) mà bên mời đã mở,
// gắn track của mình vào, rồi gửi câu trả lời.
async function answer(peer) {
  for (const line of peer.pc.getTransceivers()) {
    const kind = line.receiver.track ? line.receiver.track.kind : '';
    if (kind === 'audio') peer.audioLine = line;
    else if (kind === 'video') peer.videoLine = line;
    else continue;
    line.direction = 'sendrecv'; // vừa gửi vừa nhận
  }
  await peer.applyTracks();
  await peer.pc.setLocalDescription(); // không truyền tham số: trình duyệt tự tạo answer
  peer.sendSignal({ description: peer.pc.localDescription });
}

// peer: đối tượng lớp Peer (xem peer.js). data: nội dung gói báo hiệu.
export async function handleSignal(peer, data) {
  if (peer.closed || !data) return;
  const pc = peer.pc;

  if (data.restart) {
    if (peer.initiator) pc.restartIce();
    return;
  }

  if (data.description) {
    await pc.setRemoteDescription(data.description);
    if (data.description.type === 'offer') await answer(peer);

    // Các địa chỉ đến sớm hơn bản mô tả phải chờ tới lúc này mới thêm được.
    for (const candidate of peer.waitingCandidates) await addCandidate(peer, candidate);
    peer.waitingCandidates = [];
    return;
  }

  if (data.candidate) {
    if (pc.remoteDescription) await addCandidate(peer, data.candidate);
    else peer.waitingCandidates.push(data.candidate);
  }
}
