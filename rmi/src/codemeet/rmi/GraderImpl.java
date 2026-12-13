package codemeet.rmi;

import java.io.File;
import java.io.IOException;
import java.net.InetAddress;
import java.nio.file.Files;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Stream;

// ĐỐI TƯỢNG THẬT đứng sau giao diện từ xa Grader. Code ở đây chạy trên máy chấm con.
// Bên gọi không bao giờ chạm trực tiếp vào lớp này; họ chỉ cầm stub (xem HttpsStub).
public class GraderImpl implements Grader {
    private static final long BUDGET_MS = 30000; // tổng thời gian chạy tối đa cho một lần nộp bài

    @Override
    public String ping() {
        return "máy chấm con trên " + hostName();
    }

    @Override
    public GradeResult grade(GradeJob job) {
        GradeResult result = new GradeResult();
        result.total = job.tests.size();
        result.worker = hostName();

        String fileName = Languages.fileName(job.language);
        if (fileName == null) {
            result.compileError = "Máy chấm con không hỗ trợ ngôn ngữ: " + job.language;
            return result;
        }

        File dir = null;
        try {
            // Mỗi lượt chấm dùng một thư mục tạm riêng, xong thì xóa.
            dir = Files.createTempDirectory("rmi-judge-").toFile();
            Files.writeString(new File(dir, fileName).toPath(), job.code);

            List<String> compile = Languages.compileCommand(job.language, dir);
            if (compile != null) {
                Runner.Result built = Runner.run(compile, dir, "", 20000);
                if (built.startError != null || built.timedOut || built.exitCode != 0) {
                    String message = (built.stderr + built.stdout).trim();
                    if (built.startError != null) message = built.startError;
                    result.compileError = message.isEmpty() ? "Lỗi biên dịch" : message;
                    return result;
                }
            }

            long spent = 0;
            for (GradeJob.Test test : job.tests) {
                GradeResult.Item item = new GradeResult.Item();
                item.ord = test.ord;
                item.sample = test.sample;
                if (spent >= BUDGET_MS) {
                    item.status = "SKIP"; // hết tổng thời gian: bỏ qua các test còn lại
                    result.results.add(item);
                    continue;
                }
                Runner.Result run = Verdict.runTest(Languages.runCommand(job.language, dir), dir, test.input, Languages.timeoutMs(job.language));
                spent += run.timeMs;
                item.timeMs = run.timeMs;
                item.status = Verdict.statusOf(run, test.expected);
                if (item.status.equals("AC")) result.passed++;
                if (test.sample) {
                    // Test ví dụ: trả đầy đủ để ứng viên thấy mình sai ở đâu. Test ẩn thì không trả dữ liệu.
                    item.input = test.input;
                    item.expected = test.expected;
                    item.actual = run.stdout;
                    item.stderr = run.stderr;
                } else if (item.status.equals("RE")) {
                    item.stderr = run.stderr;
                }
                if (run.startError != null) {
                    // Không khởi động được chương trình: các test sau cũng sẽ vậy, bỏ qua luôn cho khỏi chờ.
                    item.stderr = Verdict.explainStartError(run.startError);
                    spent = BUDGET_MS;
                }
                result.results.add(item);
            }
        } catch (IOException e) {
            result.compileError = "Máy chấm con gặp lỗi khi chuẩn bị bài: " + e.getMessage();
        } finally {
            deleteQuietly(dir);
        }
        return result;
    }

    private static String hostName() {
        try {
            return InetAddress.getLocalHost().getHostName();
        } catch (IOException e) {
            return "không rõ";
        }
    }

    private static void deleteQuietly(File dir) {
        if (dir == null) return;
        // Xóa từ trong ra ngoài: sắp xếp ngược để file con bị xóa trước thư mục chứa nó.
        try (Stream<java.nio.file.Path> paths = Files.walk(dir.toPath())) {
            paths.sorted(Comparator.reverseOrder()).forEach((path) -> path.toFile().delete());
        } catch (IOException e) {
            // không xóa được thư mục tạm thì bỏ qua
        }
    }
}
