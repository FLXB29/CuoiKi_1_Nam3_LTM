// Camera, micro và màn hình của mình: xin quyền, giữ các "track" và gửi chúng cho người kia.
// Track là một nguồn hình hoặc tiếng đang chạy (ví dụ luồng hình từ camera).
import { h } from '../../dom.js';
import { createMediaControls } from './media-controls.js';

export function createMedia(ctx) {
  const media = {
    micTrack: null,
    camTrack: null,
    screenTrack: null,
    micOn: false,
    camOn: false,
    pending: true, // true khi còn đang chờ người dùng trả lời hộp xin quyền
    note: h('p', { class: 'media-note', hidden: true }),
  };

  function showNote(text) {
    media.note.textContent = text;
    media.note.hidden = false;
  }

  // Đưa track cho kết nối P2P. Đang chia sẻ màn hình thì gửi màn hình thay cho camera.
  media.pushTracks = function () {
    return ctx.link.setTracks(media.micTrack, media.screenTrack || media.camTrack);
  };

  // Báo cho người kia biết mình đang bật/tắt gì, để bên đó hiện đúng (ảnh đại diện, biểu tượng tắt micro...).
  media.sendState = function () {
    const state = {
      k: 'media',
      mic: Boolean(media.micTrack && media.micOn),
      cam: Boolean(media.camTrack && media.camOn),
      screen: Boolean(media.screenTrack),
    };
    ctx.link.sendPeer(JSON.stringify(state));
  };

  // Xin camera + micro. Không được camera thì thử chỉ micro. Không được gì vẫn vào phòng bình thường.
  async function askDevices() {
    try {
      return await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true }, // khử tiếng vọng và tiếng ồn
        video: { width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 24 } },
      });
    } catch {
      // không có camera hoặc bị từ chối: thử tiếp bên dưới
    }
    try {
      const audioOnly = await navigator.mediaDevices.getUserMedia({ audio: true });
      showNote('Không mở được camera, chỉ dùng micro.');
      return audioOnly;
    } catch {
      showNote('Không truy cập được camera và micro. Hãy cấp quyền cho trang rồi tải lại. Bạn vẫn xem được người kia và soạn code bình thường.');
      return null;
    }
  }

  media.init = async function () {
    // Trình duyệt chỉ cung cấp mediaDevices trên trang HTTPS hoặc localhost.
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showNote('Trình duyệt chỉ cho dùng camera và micro trên HTTPS hoặc localhost.');
    } else {
      const stream = await askDevices();
      if (ctx.page.disposed) {
        // Người dùng đã rời trang trong lúc chờ: tắt thiết bị ngay.
        if (stream) stream.getTracks().forEach((track) => track.stop());
        return;
      }
      if (stream) {
        media.micTrack = stream.getAudioTracks()[0] || null;
        media.camTrack = stream.getVideoTracks()[0] || null;
      }
    }
    media.micOn = Boolean(media.micTrack);
    media.camOn = Boolean(media.camTrack);
    media.pending = false;
    await media.pushTracks();
    media.render();
    media.sendState();
  };

  const controls = createMediaControls(ctx, media);
  media.controls = controls.el;
  media.render = function () {
    controls.render();
    ctx.video.renderLocal(media);
  };

  // Rời phòng: tắt camera, micro, chia sẻ màn hình (đèn camera sẽ tắt).
  ctx.page.cleanups.push(() => {
    for (const track of [media.micTrack, media.camTrack, media.screenTrack]) {
      if (track) track.stop();
    }
  });
  return media;
}
