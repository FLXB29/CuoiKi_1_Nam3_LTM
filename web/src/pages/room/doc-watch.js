// Theo dõi tài liệu dùng chung: khi nó thay đổi (do mình hoặc do người kia) thì cập nhật giao diện.
import { TEMPLATES } from '../../templates.js';

// observe(hàm): Yjs gọi hàm mỗi khi phần dữ liệu đó thay đổi, bất kể ai là người thay đổi.
export function watchDocument(ctx) {
  const collab = ctx.collab;
  collab.meta.observe(() => ctx.codeArea.applyLanguage()); // đổi ngôn ngữ
  collab.marks.observe(() => ctx.marksPanel.queueRender()); // thêm / bỏ đánh dấu
  collab.ytext.observe(() => ctx.marksPanel.queueRender()); // code đổi làm vị trí các đánh dấu dịch chuyển
  collab.chat.observe(() => ctx.chatPanel.onChange()); // tin nhắn mới
}

// Nạp code khung vào phòng mới. Chỉ người phỏng vấn làm việc này, và chỉ một lần cho mỗi phòng.
// Nếu cả hai máy cùng tự chèn, code khung sẽ bị nhân đôi.
function insertStarterCode(ctx) {
  const collab = ctx.collab;
  if (ctx.page.disposed || !ctx.room.isOwner) return;
  if (collab.meta.get('init')) return; // phòng này đã được nạp rồi

  collab.doc.transact(() => {
    collab.meta.set('init', true);
    if (collab.ytext.length === 0) {
      const lang = ctx.currentLang();
      collab.meta.set('language', lang);
      collab.ytext.insert(0, TEMPLATES[lang]);
    }
  });
}

// Chờ 1,2 giây sau khi vào phòng rồi mới nạp, để kịp nhận trạng thái từ máy chủ và từ người kia
// (nếu phòng đã có code thì không chèn gì nữa).
export function scheduleStarterCode(ctx) {
  if (ctx.starterScheduled) return;
  ctx.starterScheduled = true;
  setTimeout(() => insertStarterCode(ctx), 1200);
}
