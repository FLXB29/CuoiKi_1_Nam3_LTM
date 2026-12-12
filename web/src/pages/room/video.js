// Hai khung video ở cột phải: khung lớn là người kia, khung nhỏ là mình.
import { h } from '../../dom.js';

// Trả về { remoteBox, localBox, renderRemote, renderLocal, setRemoteStream }.
export function createVideo(ctx) {
  // autoplay: tự phát khi có hình. playsinline: phát ngay trong trang (cần cho điện thoại).
  const remoteVideo = h('video', { autoplay: true, playsinline: true });
  const localVideo = h('video', { autoplay: true, playsinline: true });
  localVideo.muted = true; // không phát lại tiếng của chính mình

  const remotePlaceholder = h('div', { class: 'video-placeholder' });
  const localPlaceholder = h('div', { class: 'video-placeholder' });
  const remoteName = h('span', { class: 'video-name' });
  const unmuteBtn = h('button', { class: 'btn btn-primary unmute', hidden: true }, 'Bấm để bật tiếng');
  let autoplayBlocked = false;

  // Thử phát video của người kia. Trình duyệt chặn tự phát tiếng nếu người dùng chưa bấm gì vào trang;
  // khi đó hiện nút "Bấm để bật tiếng".
  function tryPlay() {
    remoteVideo
      .play()
      .then(() => {
        autoplayBlocked = false;
      })
      .catch(() => {
        autoplayBlocked = true;
      })
      .finally(renderRemote);
  }
  unmuteBtn.addEventListener('click', tryPlay);

  function setRemoteStream(stream) {
    remoteVideo.srcObject = stream; // srcObject: gắn một luồng hình/tiếng trực tiếp vào thẻ video
    if (stream) tryPlay();
  }

  // Vẽ lại khung của người kia theo trạng thái thiết bị họ báo sang (ctx.peerMedia).
  function renderRemote() {
    const peer = ctx.peer;
    const media = ctx.peerMedia;
    const showing = Boolean(peer && (media.cam || media.screen));

    remoteVideo.classList.toggle('dim', !showing);
    remotePlaceholder.hidden = showing;
    remoteBox.classList.toggle('screen', Boolean(peer && media.screen)); // màn hình thì hiện trọn, không cắt

    if (!peer) {
      const waiting = ctx.room.isOwner ? 'Đang chờ ứng viên vào phòng…' : 'Đang chờ người phỏng vấn…';
      remotePlaceholder.replaceChildren(h('div', { class: 'spinner small' }), h('span', null, waiting));
      remoteName.hidden = true;
    } else {
      const initial = (peer.name[0] || '?').toUpperCase();
      remotePlaceholder.replaceChildren(h('span', { class: 'avatar big' }, initial), h('span', null, 'Camera đang tắt'));
      let label = peer.name;
      if (!media.mic) label = label + ' · tắt micro';
      if (media.screen) label = label + ' · đang chia sẻ màn hình';
      remoteName.textContent = label;
      remoteName.hidden = false;
    }
    unmuteBtn.hidden = !(autoplayBlocked && peer && media.mic);
  }

  // Vẽ lại khung của mình. media: đối tượng trong media.js (các track và trạng thái bật/tắt).
  function renderLocal(media) {
    const track = media.screenTrack || media.camTrack;
    const showing = Boolean(media.screenTrack || (media.camTrack && media.camOn));
    localVideo.hidden = !showing;
    localPlaceholder.hidden = showing;

    if (media.pending) localPlaceholder.textContent = 'Đang xin quyền camera…';
    else if (media.camTrack) localPlaceholder.textContent = 'Camera đang tắt';
    else localPlaceholder.textContent = 'Không có camera';

    localBox.classList.toggle('mirror', !media.screenTrack); // camera thì lật như soi gương, màn hình thì không

    // Chỉ gắn lại nguồn khi track thật sự đổi, tránh hình bị chớp.
    const current = localVideo.srcObject ? localVideo.srcObject.getVideoTracks()[0] : null;
    if (track !== current) localVideo.srcObject = track ? new MediaStream([track]) : null;
  }

  const remoteBox = h('div', { class: 'video remote', title: 'Bấm để phóng to / thu nhỏ' }, remoteVideo, remotePlaceholder, remoteName, unmuteBtn);
  remoteBox.addEventListener('click', (event) => {
    if (event.target !== unmuteBtn) ctx.layout.classList.toggle('wide-video');
  });
  const localBox = h('div', { class: 'video local' }, localVideo, localPlaceholder, h('span', { class: 'video-name' }, 'Bạn'));

  return { remoteBox, localBox, renderRemote, renderLocal, setRemoteStream };
}
