package codemeet.rmi;

import java.io.Serializable;
import java.util.ArrayList;
import java.util.List;

// Một yêu cầu chấm bài: ngôn ngữ, mã nguồn và bộ test.
// Đối tượng này là THAM SỐ của lời gọi từ xa grade(job).
// "implements Serializable" cho phép Java đổi cả đối tượng thành dãy byte để gửi qua mạng,
// rồi dựng lại y nguyên ở máy bên kia. Nhờ vậy không phải tự chuyển sang JSON.
public class GradeJob implements Serializable {
    // Số phiên bản của lớp. Hai máy phải dùng cùng số này thì mới đọc được dữ liệu của nhau.
    private static final long serialVersionUID = 1L;

    public String language; // "javascript", "python", "cpp" hoặc "java"
    public String code; // mã nguồn người dùng nộp
    public List<Test> tests = new ArrayList<>();

    // Một test: dữ liệu vào, kết quả mong đợi, có phải test ví dụ không.
    public static class Test implements Serializable {
        private static final long serialVersionUID = 1L;

        public int ord; // số thứ tự, bắt đầu từ 1
        public String input;
        public String expected;
        public boolean sample; // true: test ví dụ, được phép trả chi tiết về cho người dùng

        public Test(int ord, String input, String expected, boolean sample) {
            this.ord = ord;
            this.input = input;
            this.expected = expected;
            this.sample = sample;
        }
    }
}
