package codemeet.rmi;

// ĐIỂM KHỞI ĐỘNG CỦA MÁY CHẤM CON (phía nhận lời gọi từ xa).
// Chạy:  npm run rmi
//
// Việc làm ở đây giống hệt một máy chủ RMI chuẩn, chỉ khác đường truyền:
//   RMI chuẩn        : tạo đối tượng -> đăng ký vào RMI Registry -> chờ lời gọi trên cổng TCP riêng
//   Dự án (đường hầm): tạo đối tượng -> bind vào TunnelServer    -> chờ lời gọi đi qua Gateway bằng HTTPS
public class WorkerMain {
    public static void main(String[] args) throws Exception {
        // Khóa chung với Judge service (lấy từ file .env). Không có khóa thì không nhận lời gọi nào.
        String key = Env.get("INTERNAL_KEY", "");
        if (key.isEmpty()) {
            System.err.println("Thiếu INTERNAL_KEY. Hãy chạy lệnh này ở thư mục gốc dự án (nơi có file .env).");
            System.exit(1);
        }
        String host = Env.get("RMI_WORKER_HOST", "127.0.0.1"); // chỉ nghe trong máy; Gateway đứng trước lo HTTPS
        int port = Integer.parseInt(Env.get("RMI_WORKER_PORT", "4005"));

        TunnelServer server = new TunnelServer(key);
        server.bind("grader", new GraderImpl()); // đăng ký đối tượng thật dưới tên "grader"
        server.start(host, port);
        System.out.println("[worker] máy chấm con đang chờ lời gọi từ xa ở " + host + ":" + port + " (tên đối tượng: grader)");
    }
}
