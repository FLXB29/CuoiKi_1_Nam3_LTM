// Các hằng số dùng chung trong trang phòng.

// Màu của mỗi vai trò: dùng cho con trỏ trong trình soạn code, vùng đánh dấu, chấm trạng thái.
export const COLOR = { interviewer: '#c2410c', candidate: '#0f766e' };

// Trạng thái thiết bị của người kia khi chưa biết gì: coi như đang tắt hết.
export function noMedia() {
  return { mic: false, cam: false, screen: false };
}

// Nhãn tiếng Việt cho kết quả từng test.
export const TEST_STATUS = {
  AC: 'Đúng',
  WA: 'Sai kết quả',
  TLE: 'Quá thời gian',
  RE: 'Lỗi khi chạy',
  OLE: 'In ra quá nhiều',
  SKIP: 'Bỏ qua',
};
