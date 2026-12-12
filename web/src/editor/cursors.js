// Tô màu con trỏ và vùng bôi đen của người kia trong trình soạn code, kèm nhãn tên.
//
// Thư viện y-monaco đã gắn sẵn cho mỗi người một cặp class CSS theo số hiệu của họ:
//   .yRemoteSelection-<số>      vùng người đó đang bôi đen
//   .yRemoteSelectionHead-<số>  vị trí con trỏ của người đó
// File này chỉ việc sinh CSS cho các class ấy, với màu và tên lấy từ "awareness".

function cssFor(clientId, user) {
  // Chỉ nhận màu dạng #rrggbb và bỏ ký tự đặc biệt trong tên, vì chúng được ghép vào chuỗi CSS.
  let color = '#c2410c';
  if (/^#[0-9a-f]{6}$/i.test(user.color)) color = user.color;
  const name = String(user.name || '').replace(/["\\\n\r]/g, '').slice(0, 30);

  return `
.yRemoteSelection-${clientId} { background-color: ${color}33; }
.yRemoteSelectionHead-${clientId} {
  position: absolute; box-sizing: border-box; height: 100%; border-left: 2px solid ${color};
}
.yRemoteSelectionHead-${clientId}::after {
  content: "${name}"; position: absolute; left: -2px; top: -1.35em; padding: 0 5px;
  border-radius: 3px 3px 3px 0; background: ${color}; color: #ffffff;
  font: 600 11px/1.5 system-ui, sans-serif; white-space: nowrap; pointer-events: none; z-index: 5;
}`;
}

// Bắt đầu theo dõi. Trả về một hàm để dừng theo dõi.
export function watchRemoteCursors(collab) {
  const style = document.createElement('style');
  document.head.append(style);

  function repaint() {
    let css = '';
    // getStates() trả về Map: số hiệu người dùng -> trạng thái của họ.
    for (const [clientId, state] of collab.awareness.getStates()) {
      const isMe = clientId === collab.doc.clientID;
      if (!isMe && state.user) css = css + cssFor(clientId, state.user);
    }
    style.textContent = css;
  }

  collab.awareness.on('change', repaint);
  repaint();

  return function stop() {
    collab.awareness.off('change', repaint);
    style.remove();
  };
}
