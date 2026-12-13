package codemeet.rmi;

import java.io.File;
import java.io.PrintStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.Arrays;
import java.util.List;

// BÊN GỌI: chương trình nhỏ do Judge service (Node) khởi động mỗi khi cần chấm một bài qua RMI.
// Nó đọc bài từ một thư mục, GỌI HÀM TỪ XA grader.grade(job) qua đường hầm HTTPS, rồi in kết quả ra dạng JSON.
//
// Chạy:  java -cp rmi/out codemeet.rmi.GradeClient <thư mục bài> <ngôn ngữ>
// Thư mục bài gồm: code (mã nguồn), 1.in, 1.out, 2.in, 2.out, ... và samples (số thứ tự các test ví dụ).
public class GradeClient {
    public static void main(String[] args) throws Exception {
        File dir = new File(args[0]);
        GradeJob job = new GradeJob();
        job.language = args[1];
        job.code = Files.readString(new File(dir, "code").toPath());

        List<String> samples = Arrays.asList(Files.readString(new File(dir, "samples").toPath()).trim().split(" "));
        for (int ord = 1; new File(dir, ord + ".in").exists(); ord++) {
            String input = Files.readString(new File(dir, ord + ".in").toPath());
            String expected = Files.readString(new File(dir, ord + ".out").toPath());
            job.tests.add(new GradeJob.Test(ord, input, expected, samples.contains(String.valueOf(ord))));
        }

        String url = Env.get("RMI_URL", "https://localhost:8443/api/rmi");
        String key = Env.get("INTERNAL_KEY", "");
        String caFile = Env.get("RMI_CA_FILE", "certs/ca.crt");

        // 1. Xin stub của đối tượng từ xa tên "grader" (giống Naming.lookup trong RMI chuẩn).
        Grader grader = HttpsStub.lookup(url, "grader", Grader.class, key, caFile);
        // 2. Gọi như một hàm bình thường. Thật ra lời gọi này đi qua HTTPS tới máy chấm con rồi mới chạy.
        GradeResult result = grader.grade(job);

        PrintStream out = new PrintStream(System.out, true, StandardCharsets.UTF_8);
        out.println(toJson(result));
    }

    // Viết kết quả thành JSON để Judge service (Node) đọc được.
    private static String toJson(GradeResult result) {
        StringBuilder json = new StringBuilder("{");
        json.append("\"passed\":").append(result.passed).append(",\"total\":").append(result.total);
        json.append(",\"worker\":").append(quote(result.worker));
        if (result.compileError != null) json.append(",\"compileError\":").append(quote(result.compileError));
        json.append(",\"results\":[");
        for (int i = 0; i < result.results.size(); i++) {
            GradeResult.Item item = result.results.get(i);
            if (i > 0) json.append(",");
            json.append("{\"ord\":").append(item.ord).append(",\"sample\":").append(item.sample);
            json.append(",\"status\":").append(quote(item.status)).append(",\"timeMs\":").append(item.timeMs);
            if (item.input != null) json.append(",\"input\":").append(quote(item.input));
            if (item.expected != null) json.append(",\"expected\":").append(quote(item.expected));
            if (item.actual != null) json.append(",\"actual\":").append(quote(item.actual));
            if (item.stderr != null) json.append(",\"stderr\":").append(quote(item.stderr));
            json.append("}");
        }
        return json.append("]}").toString();
    }

    // Bọc một chuỗi trong dấu nháy kép và thay các ký tự đặc biệt theo quy tắc của JSON.
    private static String quote(String text) {
        StringBuilder out = new StringBuilder("\"");
        for (char c : text.toCharArray()) {
            if (c == '"') out.append("\\\"");
            else if (c == '\\') out.append("\\\\");
            else if (c == '\n') out.append("\\n");
            else if (c == '\r') out.append("\\r");
            else if (c == '\t') out.append("\\t");
            else if (c < 0x20) out.append(String.format("\\u%04x", (int) c));
            else out.append(c);
        }
        return out.append("\"").toString();
    }
}
