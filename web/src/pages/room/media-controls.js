// Ba nút điều khiển: bật/tắt micro, bật/tắt camera, chia sẻ màn hình.
import { h } from '../../dom.js';
import { icon } from '../../icons.js';

// media: đối tượng tạo trong media.js. Trả về { el, render }.
export function createMediaControls(ctx, media) {
  const micBtn = h('button', { class: 'ctl' });
  const camBtn = h('button', { class: 'ctl' });
  const shareBtn = h('button', { class: 'ctl' });

  // Đặt hình, màu và chú thích cho một nút tròn. Chú thích hiện khi rê chuột và được trình đọc màn hình đọc.
  function paint(button, className, iconName, label) {
    button.className = className;
    button.title = label;
    button.setAttribute('aria-label', label);
    button.replaceChildren(icon(iconName));
  }

  function render() {
    if (media.micOn) paint(micBtn, 'ctl', 'mic', 'Tắt micro');
    else paint(micBtn, 'ctl off', 'mic-off', media.micTrack ? 'Bật micro' : 'Không có micro');
    micBtn.disabled = !media.micTrack;

    if (media.camOn) paint(camBtn, 'ctl', 'camera', 'Tắt camera');
    else paint(camBtn, 'ctl off', 'camera-off', media.camTrack ? 'Bật camera' : 'Không có camera');
    camBtn.disabled = !media.camTrack;

    if (media.screenTrack) paint(shareBtn, 'ctl sharing', 'stop', 'Dừng chia sẻ màn hình');
    else paint(shareBtn, 'ctl', 'screen', 'Chia sẻ màn hình');
    shareBtn.disabled = !navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia;
  }

  // Vẽ lại nút, khung video của mình, và báo trạng thái mới cho người kia.
  function changed() {
    media.render();
    media.sendState();
  }

  // Tắt micro/camera bằng track.enabled = false: thiết bị vẫn mở nhưng chỉ gửi im lặng / hình đen.
  // Nhờ vậy bật lại là có ngay, không phải xin quyền lần nữa.
  micBtn.addEventListener('click', () => {
    if (!media.micTrack) return;
    media.micOn = !media.micOn;
    media.micTrack.enabled = media.micOn;
    changed();
  });

  camBtn.addEventListener('click', () => {
    if (!media.camTrack) return;
    media.camOn = !media.camOn;
    media.camTrack.enabled = media.camOn;
    changed();
  });

  function stopShare() {
    if (!media.screenTrack) return;
    media.screenTrack.stop();
    media.screenTrack = null;
    media.pushTracks(); // quay lại gửi hình camera
    changed();
  }

  async function startShare() {
    let stream;
    try {
      // getDisplayMedia mở hộp chọn màn hình / cửa sổ / tab của trình duyệt.
      stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
    } catch {
      return; // người dùng bấm hủy
    }
    if (ctx.page.disposed) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }
    media.screenTrack = stream.getVideoTracks()[0];
    // Sự kiện 'ended': người dùng bấm nút "Dừng chia sẻ" của chính trình duyệt.
    media.screenTrack.addEventListener('ended', stopShare);
    await media.pushTracks(); // gửi hình màn hình thay cho camera
    changed();
  }

  shareBtn.addEventListener('click', () => {
    if (media.screenTrack) stopShare();
    else startShare();
  });

  const el = h('div', { class: 'controls' }, micBtn, camBtn, shareBtn);
  return { el, render };
}
