// Lớp phát sự kiện tối giản. Lớp khác kế thừa nó để có:
//   doiTuong.on('ten-su-kien', ham)   đăng ký một hàm lắng nghe
//   doiTuong.emit('ten-su-kien', a)   gọi mọi hàm đã đăng ký cho sự kiện đó
export class Emitter {
  constructor() {
    this.handlers = {}; // tên sự kiện -> mảng các hàm
  }

  on(event, fn) {
    if (!this.handlers[event]) this.handlers[event] = [];
    this.handlers[event].push(fn);
  }

  emit(event, data) {
    const list = this.handlers[event] || [];
    for (const fn of list) {
      try {
        fn(data);
      } catch (err) {
        // Một hàm lắng nghe bị lỗi không được làm hỏng các hàm còn lại.
        console.error(`Lỗi khi xử lý sự kiện "${event}"`, err);
      }
    }
  }
}
