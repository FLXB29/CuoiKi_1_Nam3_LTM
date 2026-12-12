// Tài liệu dùng chung của phòng, xây trên thư viện Yjs.
// Yjs là một "CRDT": mỗi thao tác gõ thành một bản cập nhật nhỏ, và hai máy áp dụng các bản cập nhật
// theo thứ tự nào cũng ra cùng một nội dung. Nhờ vậy hai người gõ cùng lúc không cần máy chủ phân xử.
//
// Trong tài liệu (doc) có:
//   code  : nội dung trình soạn thảo          meta : ngôn ngữ đang chọn
//   marks : các vùng code được đánh dấu       chat : tin nhắn
// "awareness" là trạng thái tạm thời của mỗi người: tên, màu, vị trí con trỏ, vùng đang bôi đen.
import * as Y from 'yjs';
import { Awareness, encodeAwarenessUpdate, applyAwarenessUpdate, removeAwarenessStates } from 'y-protocols/awareness';
import { toBase64, fromBase64 } from '../rtc/base64.js';

const REMOTE = 'remote'; // nhãn đánh dấu thay đổi đến từ người kia, để không gửi ngược lại
const TYPE_DOC = 0; // byte đầu của gói tin: 0 = cập nhật tài liệu
const TYPE_AWARENESS = 1; //                 1 = cập nhật con trỏ

// Ghép 1 byte loại tin vào trước nội dung.
function pack(type, payload) {
  const out = new Uint8Array(payload.length + 1);
  out[0] = type;
  out.set(payload, 1);
  return out;
}

// link: RoomLink để gửi dữ liệu. user: { id, name, role, color } của người đang dùng máy này.
export function createCollab(link, user) {
  const doc = new Y.Doc();
  const ytext = doc.getText('code');
  const meta = doc.getMap('meta');
  const marks = doc.getArray('marks');
  const chat = doc.getArray('chat');
  const awareness = new Awareness(doc);
  awareness.setLocalStateField('user', user);

  let snapshotTimer = null;

  // Gửi bản chụp toàn bộ tài liệu lên máy chủ để tải lại trang không mất code.
  function sendSnapshot() {
    snapshotTimer = null;
    link.sendWs({
      type: 'snapshot',
      state: toBase64(Y.encodeStateAsUpdate(doc)),
      code: ytext.toString(),
      language: meta.get('language') || 'javascript',
    });
  }

  // Tài liệu thay đổi do mình gõ: gửi bản cập nhật cho người kia, và hẹn lưu bản chụp sau 1,5 giây ngừng gõ.
  doc.on('update', (update, origin) => {
    if (origin === REMOTE) return;
    link.sendPeer(pack(TYPE_DOC, update));
    clearTimeout(snapshotTimer);
    snapshotTimer = setTimeout(sendSnapshot, 1500);
  });

  // Con trỏ của mình di chuyển: gửi cho người kia.
  awareness.on('update', (changes, origin) => {
    if (origin === REMOTE) return;
    const changed = changes.added.concat(changes.updated, changes.removed);
    if (changed.includes(doc.clientID)) {
      link.sendPeer(pack(TYPE_AWARENESS, encodeAwarenessUpdate(awareness, [doc.clientID])));
    }
  });

  return {
    doc, ytext, meta, marks, chat, awareness, user,

    // Nhận một gói nhị phân từ người kia.
    handlePeerData(bytes) {
      const payload = bytes.subarray(1);
      try {
        if (bytes[0] === TYPE_DOC) Y.applyUpdate(doc, payload, REMOTE);
        else if (bytes[0] === TYPE_AWARENESS) applyAwarenessUpdate(awareness, payload, REMOTE);
      } catch (err) {
        console.warn('Bỏ qua một gói dữ liệu hỏng', err);
      }
    },

    // Gửi toàn bộ trạng thái hiện có. Gọi khi vừa có người vào hoặc kênh P2P vừa mở.
    // Gửi trùng không sao: áp dụng lại một bản cập nhật đã có thì không đổi gì.
    syncNow() {
      link.sendPeer(pack(TYPE_DOC, Y.encodeStateAsUpdate(doc)));
      link.sendPeer(pack(TYPE_AWARENESS, encodeAwarenessUpdate(awareness, [doc.clientID])));
    },

    // Nạp bản chụp máy chủ đang giữ (khi vừa vào phòng).
    applyServerState(base64) {
      if (!base64) return;
      try {
        Y.applyUpdate(doc, fromBase64(base64), REMOTE);
      } catch (err) {
        console.warn('Bản chụp từ máy chủ không đọc được', err);
      }
    },

    // Người kia rời phòng: xóa con trỏ của họ khỏi màn hình.
    peerGone() {
      const others = [];
      for (const clientId of awareness.getStates().keys()) {
        if (clientId !== doc.clientID) others.push(clientId);
      }
      removeAwarenessStates(awareness, others, REMOTE);
    },

    // Lưu bản chụp ngay, không chờ hết 1,5 giây (dùng khi sắp rời trang).
    flushSnapshot() {
      if (!snapshotTimer) return;
      clearTimeout(snapshotTimer);
      sendSnapshot();
    },

    destroy() {
      clearTimeout(snapshotTimer);
      awareness.destroy();
      doc.destroy();
    },
  };
}
