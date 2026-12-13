package codemeet.rmi;

import java.io.Serializable;
import java.util.ArrayList;
import java.util.List;

// Kết quả chấm một bài. Đối tượng này là GIÁ TRỊ TRẢ VỀ của lời gọi từ xa grade(job).
public class GradeResult implements Serializable {
    private static final long serialVersionUID = 1L;

    public int passed; // số test đạt
    public int total; // tổng số test
    public String compileError; // khác null nếu biên dịch lỗi (khi đó không chạy test nào)
    public String worker; // tên máy đã chấm bài này
    public List<Item> results = new ArrayList<>();

    // Kết quả của một test.
    public static class Item implements Serializable {
        private static final long serialVersionUID = 1L;

        public int ord;
        public boolean sample;
        public String status; // AC, WA, TLE, RE, OLE hoặc SKIP (ý nghĩa: xem GraderImpl)
        public long timeMs;
        // Bốn trường dưới chỉ được điền cho test ví dụ. Test ẩn để null để không lộ dữ liệu.
        public String input;
        public String expected;
        public String actual;
        public String stderr;
    }
}
