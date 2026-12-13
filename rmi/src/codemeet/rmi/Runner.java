package codemeet.rmi;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.concurrent.TimeUnit;

// Chạy một lệnh trong tiến trình con, có giới hạn thời gian và giới hạn lượng chữ in ra.
// Đây là lớp bảo vệ để code của người dùng không làm treo hay làm đầy bộ nhớ máy chấm.
public class Runner {
    static final int MAX_OUTPUT = 100 * 1024; // tối đa 100 KB chữ in ra

    // Kết quả của một lần chạy.
    public static class Result {
        public String stdout = "";
        public String stderr = "";
        public int exitCode = -1;
        public boolean timedOut; // bị dừng vì quá thời gian
        public boolean truncated; // bị dừng vì in ra quá nhiều
        public String startError; // khác null nếu không khởi động được chương trình
        public long timeMs;
    }

    public static Result run(List<String> command, File dir, String stdin, int timeoutMs) {
        Result result = new Result();
        long started = System.currentTimeMillis();
        ProcessBuilder builder = new ProcessBuilder(command).directory(dir);
        // Không cho tiến trình con thấy các biến môi trường chứa khóa bí mật, mật khẩu.
        builder.environment().keySet().removeIf((name) -> name.matches("(?i).*(SECRET|KEY|PASSWORD|TOKEN).*"));

        Process process;
        try {
            process = builder.start();
        } catch (IOException e) {
            result.startError = e.getMessage();
            return result;
        }

        // Hai luồng phụ đọc stdout và stderr. Phải đọc song song, nếu không tiến trình con sẽ bị kẹt khi in nhiều.
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        ByteArrayOutputStream err = new ByteArrayOutputStream();
        Thread outReader = new Thread(() -> copyLimited(process, process.getInputStream(), out, result));
        Thread errReader = new Thread(() -> copyLimited(process, process.getErrorStream(), err, result));
        outReader.start();
        errReader.start();

        try (OutputStream in = process.getOutputStream()) {
            in.write(stdin.getBytes(StandardCharsets.UTF_8)); // đưa dữ liệu vào stdin rồi đóng lại
        } catch (IOException e) {
            // chương trình thoát trước khi đọc hết dữ liệu vào: bỏ qua
        }

        try {
            // Chờ tối đa timeoutMs. Hết giờ mà chưa xong thì dừng cả tiến trình lẫn các tiến trình nó sinh ra.
            if (!process.waitFor(timeoutMs, TimeUnit.MILLISECONDS)) {
                result.timedOut = true;
                kill(process);
            }
            process.waitFor();
            outReader.join(2000);
            errReader.join(2000);
            result.exitCode = process.exitValue();
        } catch (InterruptedException e) {
            kill(process);
        }
        result.stdout = out.toString(StandardCharsets.UTF_8);
        result.stderr = err.toString(StandardCharsets.UTF_8);
        result.timeMs = System.currentTimeMillis() - started;
        return result;
    }

    // Chép dữ liệu từ tiến trình con vào bộ đệm. Vượt giới hạn thì đánh dấu và dừng tiến trình.
    private static void copyLimited(Process process, InputStream from, ByteArrayOutputStream to, Result result) {
        byte[] chunk = new byte[8192];
        try {
            int count;
            while ((count = from.read(chunk)) != -1) {
                if (to.size() + count > MAX_OUTPUT) {
                    result.truncated = true;
                    kill(process);
                    return;
                }
                to.write(chunk, 0, count);
            }
        } catch (IOException e) {
            // ống đọc bị đóng khi tiến trình con dừng: bình thường
        }
    }

    private static void kill(Process process) {
        process.descendants().forEach(ProcessHandle::destroyForcibly); // các tiến trình con cháu
        process.destroyForcibly();
    }
}
