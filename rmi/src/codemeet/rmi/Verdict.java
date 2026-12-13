package codemeet.rmi;

import java.io.File;
import java.util.List;

// Hai việc nhỏ của máy chấm con: chạy một test (có thử lại trên Windows) và kết luận trạng thái của test đó.
public class Verdict {
    private static final long MAX_WAIT_MS = 12000;

    // Chạy chương trình với một bộ dữ liệu vào.
    // Riêng trên Windows: tính năng Smart App Control có thể chặn file .exe vừa biên dịch trong vài giây đầu.
    // Khi đó thử lại mỗi 0,8 giây, tối đa 12 giây. Trên Linux không có hiện tượng này.
    static Runner.Result runTest(List<String> command, File dir, String input, int timeoutMs) {
        long deadline = System.currentTimeMillis() + MAX_WAIT_MS;
        while (true) {
            Runner.Result run = Runner.run(command, dir, input, timeoutMs);
            boolean blocked = run.startError != null && Languages.WINDOWS;
            if (!blocked || System.currentTimeMillis() >= deadline) return run;
            try {
                Thread.sleep(800);
            } catch (InterruptedException e) {
                return run;
            }
        }
    }

    // Đổi thông báo lỗi khởi động thành câu dễ hiểu cho người dùng.
    static String explainStartError(String error) {
        if (error.contains("Application Control")) {
            return "Windows (Smart App Control) đang chặn file vừa biên dịch trên máy chấm con. "
                    + "Hãy dùng ngôn ngữ khác trên máy này, hoặc chạy máy chấm con trên Linux.";
        }
        return "Không chạy được chương trình: " + error;
    }

    // AC = đúng, WA = sai kết quả, TLE = quá thời gian, RE = lỗi khi chạy, OLE = in ra quá nhiều.
    static String statusOf(Runner.Result run, String expected) {
        if (run.startError != null) return "RE";
        if (run.timedOut) return "TLE";
        if (run.truncated) return "OLE";
        if (run.exitCode != 0) return "RE";
        return normalize(run.stdout).equals(normalize(expected)) ? "AC" : "WA";
    }

    // Bỏ \r, khoảng trắng cuối mỗi dòng và dòng trống cuối, để in thừa một dấu xuống dòng vẫn tính là đúng.
    private static String normalize(String text) {
        return text.replace("\r\n", "\n").replaceAll("[ \\t]+\\n", "\n").stripTrailing();
    }
}
