// Phòng đang diễn ra: tạo kết nối, tạo các khối giao diện, ghép chúng lại.
//
// Mọi khối dùng chung một object "ctx" (ngữ cảnh của phòng). Trong ctx có:
//   - dữ liệu: room, peer (người kia), peerMedia, wsUp, pcState, relayed
//   - công cụ: link (kết nối), collab (tài liệu dùng chung), ed (trình soạn code)
//   - các khối giao diện: topbar, tabs, problemPanel, marksPanel, chatPanel, codeArea, consoleBox, exec, video, media, stats
// Khối này muốn gọi khối kia thì đi qua ctx, ví dụ ctx.topbar.render().
import { auth } from '../../api.js';
import { h } from '../../dom.js';
import { RoomLink } from '../../rtc/room-link.js';
import { createCollab } from '../../collab/collab.js';
import { createEditor } from '../../editor/editor.js';
import { COLOR, noMedia } from './constants.js';
import { createTopbar } from './topbar.js';
import { createSideTabs } from './side-tabs.js';
import { createProblemPanel } from './problem-panel.js';
import { createMarksPanel } from './marks-panel.js';
import { createChatPanel } from './chat-panel.js';
import { createConsoleBox } from './console-box.js';
import { createExec } from './exec.js';
import { createCodeArea } from './code-area.js';
import { createVideo } from './video.js';
import { createMedia } from './media.js';
import { createStats } from './stats.js';
import { watchDocument } from './doc-watch.js';
import { wireEvents } from './events.js';

// info = { code, room, iceServers, langs }
export function startLiveRoom(root, page, info) {
  const me = auth.user;
  const myRole = info.room.isOwner ? 'interviewer' : 'candidate';
  const link = new RoomLink(info.code, () => auth.token, info.iceServers);
  const collab = createCollab(link, { id: me.id, name: me.name, role: myRole, color: COLOR[myRole] });
  page.cleanups.push(() => link.close());
  page.cleanups.push(() => collab.destroy());

  const ctx = {
    root, page, me, myRole, link, collab,
    code: info.code,
    langs: info.langs,
    room: info.room,
    problem: null,
    peer: null,
    peerMedia: noMedia(),
    wsUp: false,
    pcState: 'new',
    relayed: false,
    ed: null,
  };
  // Ngôn ngữ đang dùng: ưu tiên giá trị trong tài liệu dùng chung, rồi tới giá trị lưu ở phòng.
  ctx.currentLang = () => collab.meta.get('language') || ctx.room.language || 'javascript';

  // Tạo các khối. Thứ tự có ý nghĩa: khối tạo sau dùng phần tử của khối tạo trước.
  ctx.topbar = createTopbar(ctx);
  ctx.consoleBox = createConsoleBox();
  ctx.exec = createExec(ctx);
  ctx.codeArea = createCodeArea(ctx);
  ctx.problemPanel = createProblemPanel(ctx);
  ctx.marksPanel = createMarksPanel(ctx);
  ctx.chatPanel = createChatPanel(ctx);
  ctx.tabs = createSideTabs(ctx);
  ctx.video = createVideo(ctx);
  ctx.media = createMedia(ctx);
  ctx.stats = createStats(ctx);

  // Bố cục ba cột: trái (đề, đánh dấu, chat) - giữa (code) - phải (video).
  const rightColumn = h(
    'aside',
    { class: 'side-right' },
    ctx.video.remoteBox,
    ctx.video.localBox,
    ctx.media.note,
    ctx.media.controls,
    h('h4', { class: 'stats-title' }, 'Thông số đường truyền'),
    ctx.stats.el,
  );
  ctx.layout = h('div', { class: 'room' }, ctx.topbar.el, h('div', { class: 'room-body' }, ctx.tabs.el, ctx.codeArea.el, rightColumn));
  root.replaceChildren(ctx.layout);

  // Trình soạn code phải tạo sau khi khung chứa đã nằm trên trang, để nó đo được kích thước.
  ctx.ed = createEditor(ctx.codeArea.editorHost, collab, ctx.currentLang());
  page.cleanups.push(() => ctx.ed.dispose());
  ctx.marksPanel.attachEditor();
  ctx.codeArea.attachEditor();

  watchDocument(ctx);
  wireEvents(ctx);

  // Vẽ lần đầu.
  ctx.tabs.show('problem');
  ctx.topbar.render();
  ctx.media.render();
  ctx.video.renderRemote();
  ctx.marksPanel.render();
  ctx.chatPanel.render();
  ctx.codeArea.applyLanguage();
  ctx.problemPanel.load();
  ctx.stats.start();

  // Đóng tab hoặc rời trang: lưu ngay bản code mới nhất lên máy chủ.
  const saveNow = () => collab.flushSnapshot();
  window.addEventListener('beforeunload', saveNow);
  page.cleanups.push(() => {
    window.removeEventListener('beforeunload', saveNow);
    saveNow();
  });

  link.connect();
  ctx.media.init();
}
