// Đánh dấu một vùng code để hỏi. Mỗi đánh dấu lưu trong tài liệu dùng chung nên cả hai người đều thấy.
//
// Vị trí được lưu dạng "tương đối" (bám vào ký tự, không phải số thứ tự).
// Nhờ vậy khi ai đó gõ thêm ở phía trên, vùng đánh dấu tự trôi theo đúng đoạn code ban đầu.
import * as Y from 'yjs';

// start, end: vị trí ký tự đầu và cuối của vùng chọn. note: câu hỏi hoặc ghi chú.
export function addMark(collab, start, end, note) {
  const user = collab.user;
  const startPos = Y.createRelativePositionFromTypeIndex(collab.ytext, start);
  // Tham số -1: điểm cuối bám vào ký tự bên trái, nên gõ thêm ngay sau vùng đánh dấu không làm nó phình ra.
  const endPos = Y.createRelativePositionFromTypeIndex(collab.ytext, end, -1);

  collab.marks.push([
    {
      id: `${collab.doc.clientID}-${Date.now()}`,
      start: Y.relativePositionToJSON(startPos),
      end: Y.relativePositionToJSON(endPos),
      note,
      authorId: user.id,
      author: user.name,
      role: user.role,
    },
  ]);
}

export function removeMark(collab, id) {
  const all = collab.marks.toArray();
  for (let i = 0; i < all.length; i++) {
    if (all[i].id === id) {
      collab.marks.delete(i, 1);
      return;
    }
  }
}

// Đổi một vị trí tương đối (đã lưu dạng JSON) về số thứ tự ký tự hiện tại. Trả null nếu không còn.
function toIndex(collab, json) {
  const relative = Y.createRelativePositionFromJSON(json);
  const absolute = Y.createAbsolutePositionFromRelativePosition(relative, collab.doc);
  return absolute ? absolute.index : null;
}

// Vị trí hiện tại của một đánh dấu: { start, end }. Trả null nếu đoạn code đó đã bị xóa hết.
export function resolveMark(collab, mark) {
  const start = toIndex(collab, mark.start);
  const end = toIndex(collab, mark.end);
  if (start === null || end === null || end <= start) return null;
  return { start, end };
}
