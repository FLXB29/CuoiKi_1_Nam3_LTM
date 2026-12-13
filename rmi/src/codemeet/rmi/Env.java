package codemeet.rmi;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

// Đọc cấu hình: ưu tiên biến môi trường, sau đó tới file .env ở thư mục đang chạy (gốc dự án).
public class Env {

    // Trả về giá trị của biến "name". Không có ở đâu cả thì trả về fallback.
    public static String get(String name, String fallback) {
        String value = System.getenv(name);
        if (value != null && !value.isEmpty()) return value;

        Path file = Path.of(".env");
        if (!Files.exists(file)) return fallback;
        try {
            for (String line : Files.readAllLines(file)) {
                String trimmed = line.trim();
                // Mỗi dòng có dạng TÊN=giá trị. Dòng bắt đầu bằng # là ghi chú.
                if (trimmed.startsWith("#") || !trimmed.startsWith(name + "=")) continue;
                String found = trimmed.substring(name.length() + 1).trim();
                // Bỏ cặp dấu nháy kép bao quanh, nếu có.
                if (found.length() >= 2 && found.startsWith("\"") && found.endsWith("\"")) {
                    found = found.substring(1, found.length() - 1);
                }
                if (!found.isEmpty()) return found;
            }
        } catch (IOException e) {
            // không đọc được file .env: dùng giá trị mặc định
        }
        return fallback;
    }
}
