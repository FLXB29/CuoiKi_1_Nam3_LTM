// Đọc thông số đường truyền từ trình duyệt.
// pc.getStats() trả về một bản báo cáo gồm nhiều mục, mỗi mục có "type" cho biết nó nói về cái gì:
//   transport       : đường truyền đang dùng, trỏ tới cặp địa chỉ đã được chọn
//   candidate-pair  : một cặp địa chỉ (của mình và của bên kia) kèm độ trễ, số byte đã gửi/nhận
//   local-candidate / remote-candidate : chi tiết từng địa chỉ (loại, giao thức)
//   inbound-rtp     : luồng hình hoặc tiếng đang nhận (số gói mất, độ phân giải...)

// Trả về null nếu chưa có số liệu, hoặc một object các thông số đã rút gọn.
export async function readStats(pc) {
  let report;
  try {
    report = await pc.getStats();
  } catch {
    return null;
  }

  let pair = null;
  let video = null;
  let audio = null;
  report.forEach((entry) => {
    if (entry.type === 'transport' && entry.selectedCandidatePairId) {
      pair = report.get(entry.selectedCandidatePairId);
    } else if (entry.type === 'inbound-rtp' && entry.kind === 'video') {
      video = entry;
    } else if (entry.type === 'inbound-rtp' && entry.kind === 'audio') {
      audio = entry;
    }
  });
  if (!pair) return null;

  const local = report.get(pair.localCandidateId) || {};
  const remote = report.get(pair.remoteCandidateId) || {};

  // Tỉ lệ mất gói = số gói mất / (số gói mất + số gói nhận được), tính chung cho hình và tiếng.
  let lost = 0;
  let received = 0;
  for (const stream of [video, audio]) {
    if (!stream) continue;
    lost = lost + Math.max(0, stream.packetsLost || 0);
    received = received + (stream.packetsReceived || 0);
  }

  const stats = {
    // Loại địa chỉ: host = trong mạng nội bộ, srflx = địa chỉ công khai tìm bằng STUN, relay = qua máy chủ TURN.
    localType: local.candidateType || '?',
    remoteType: remote.candidateType || '?',
    relayed: local.candidateType === 'relay' || remote.candidateType === 'relay',
    protocol: String(local.relayProtocol || local.protocol || '?').toUpperCase(),
    rttMs: null, // độ trễ khứ hồi: thời gian một gói đi tới bên kia và quay về
    lossPercent: null,
    videoSize: null,
    timestamp: pair.timestamp,
    bytesSent: pair.bytesSent || 0,
    bytesReceived: pair.bytesReceived || 0,
  };
  if (pair.currentRoundTripTime !== undefined) stats.rttMs = Math.round(pair.currentRoundTripTime * 1000);
  if (lost + received > 0) stats.lossPercent = (lost / (lost + received)) * 100;
  if (video && video.frameWidth) {
    const fps = Math.round(video.framesPerSecond || 0);
    stats.videoSize = `${video.frameWidth}×${video.frameHeight} · ${fps} hình/giây`;
  }
  return stats;
}

// Tốc độ (kbps) giữa hai lần đo = số byte chênh lệch * 8 bit / số giây / 1000.
export function speedKbps(bytesNow, bytesBefore, timeNowMs, timeBeforeMs) {
  const seconds = (timeNowMs - timeBeforeMs) / 1000;
  if (seconds <= 0) return 0;
  return Math.max(0, Math.round(((bytesNow - bytesBefore) * 8) / seconds / 1000));
}
