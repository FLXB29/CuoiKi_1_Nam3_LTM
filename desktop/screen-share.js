// Chia sẻ màn hình trong ứng dụng desktop.
// Trình duyệt có sẵn hộp thoại "chọn màn hình hoặc cửa sổ để chia sẻ", còn Electron thì không:
// khi trang gọi getDisplayMedia(), Electron hỏi lại ứng dụng "muốn chia sẻ nguồn nào?".
// File này trả lời câu hỏi đó bằng một hộp thoại đơn giản liệt kê các màn hình và cửa sổ đang mở.
import { desktopCapturer, dialog, BrowserWindow } from 'electron';

const MAX_CHOICES = 8; // hộp thoại chỉ hiện tối đa 8 lựa chọn cho gọn
const MAX_NAME = 45; // tên cửa sổ dài quá thì cắt bớt

function shortName(name) {
  if (name.length <= MAX_NAME) return name;
  return name.slice(0, MAX_NAME - 1) + '…';
}

// Hỏi người dùng muốn chia sẻ nguồn nào. Trả về nguồn được chọn, hoặc null nếu bấm Hủy.
async function askSource() {
  // desktopCapturer.getSources trả về danh sách màn hình ('screen') và cửa sổ ('window') có thể quay.
  const sources = await desktopCapturer.getSources({ types: ['screen', 'window'] });
  const choices = sources.slice(0, MAX_CHOICES);
  if (choices.length === 0) return null;

  const buttons = [];
  for (const source of choices) buttons.push(shortName(source.name));
  buttons.push('Hủy');

  // getFocusedWindow: cửa sổ đang dùng, để hộp thoại hiện đè lên đúng cửa sổ đó.
  const parent = BrowserWindow.getFocusedWindow() || BrowserWindow.getAllWindows()[0];
  const answer = await dialog.showMessageBox(parent, {
    type: 'question',
    title: 'Chia sẻ màn hình',
    message: 'Bạn muốn chia sẻ màn hình hoặc cửa sổ nào?',
    detail: 'Người còn lại trong phòng sẽ nhìn thấy nội dung bạn chọn.',
    buttons,
    cancelId: buttons.length - 1, // bấm Esc hoặc đóng hộp thoại = bấm "Hủy"
    noLink: true, // hiện các lựa chọn thành nút bấm bình thường
  });

  if (answer.response >= choices.length) return null; // người dùng bấm "Hủy"
  return choices[answer.response];
}

// session: phiên làm việc của cửa sổ ứng dụng.
export function setupScreenShare(session) {
  // Handler này được gọi mỗi lần trang bấm nút "Chia sẻ màn hình".
  // callback({ video: nguồn }) = đồng ý chia sẻ nguồn đó; callback(null) = từ chối.
  session.setDisplayMediaRequestHandler(async (request, callback) => {
    try {
      const source = await askSource();
      if (source) callback({ video: source });
      else callback(null);
    } catch (err) {
      console.error('Không lấy được danh sách màn hình:', err.message);
      callback(null);
    }
  });
}
