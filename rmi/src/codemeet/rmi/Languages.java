package codemeet.rmi;

import java.io.File;
import java.util.List;

// Tên file nguồn, lệnh biên dịch và lệnh chạy của từng ngôn ngữ mà máy chấm con hỗ trợ.
public class Languages {
    static final boolean WINDOWS = System.getProperty("os.name").toLowerCase().contains("win");

    // Tên file để ghi mã nguồn. Trả về null nếu ngôn ngữ không được hỗ trợ.
    static String fileName(String language) {
        switch (language) {
            case "javascript": return "main.js";
            case "python": return "main.py";
            case "cpp": return "main.cpp";
            case "java": return "Main.java";
            default: return null;
        }
    }

    // Lệnh biên dịch. Trả về null với ngôn ngữ không cần biên dịch.
    static List<String> compileCommand(String language, File dir) {
        if (language.equals("cpp")) {
            if (WINDOWS) return List.of("g++", "-static", "-O2", "-std=c++17", "-o", exePath(dir), "main.cpp");
            return List.of("g++", "-O2", "-std=c++17", "-o", exePath(dir), "main.cpp");
        }
        if (language.equals("java")) return List.of("javac", "-encoding", "UTF-8", "-d", ".", "Main.java");
        return null;
    }

    // Lệnh chạy chương trình.
    static List<String> runCommand(String language, File dir) {
        switch (language) {
            case "javascript": return List.of("node", "main.js");
            case "python": return WINDOWS ? List.of("py", "-3", "main.py") : List.of("python3", "main.py");
            case "cpp": return List.of(exePath(dir));
            default: return List.of("java", "-Xmx256m", "-cp", ".", "Main"); // -Xmx256m: tối đa 256 MB bộ nhớ
        }
    }

    // Thời gian tối đa cho mỗi lần chạy (mili giây). Java khởi động chậm hơn nên được nhiều hơn.
    static int timeoutMs(String language) {
        return language.equals("java") ? 8000 : 5000;
    }

    private static String exePath(File dir) {
        return new File(dir, WINDOWS ? "main.exe" : "main").getAbsolutePath();
    }
}
