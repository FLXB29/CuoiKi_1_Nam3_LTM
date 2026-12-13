package codemeet.rmi;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Method;
import java.net.InetSocketAddress;
import java.rmi.Remote;
import java.security.MessageDigest;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;

// SKELETON + REGISTRY ở phía máy nhận lời gọi.
//   - Registry: bảng tra "tên -> đối tượng thật", giống RMI Registry. Dùng bind() để đăng ký.
//   - Skeleton: nhận yêu cầu HTTP, mở gói Invocation, gọi đúng phương thức của đối tượng thật, gửi Reply về.
// Máy chủ này chỉ nói HTTP thường trong nội bộ. Phần HTTPS do Gateway đảm nhận ở phía trước (kết thúc TLS).
public class TunnelServer {
    private static final int MAX_BODY = 2 * 1024 * 1024; // mỗi lời gọi tối đa 2 MB

    // ConcurrentHashMap: bảng tra dùng được an toàn khi nhiều luồng cùng đọc ghi.
    private final Map<String, Remote> registry = new ConcurrentHashMap<>();
    private final String key;

    public TunnelServer(String key) {
        this.key = key;
    }

    // Đăng ký một đối tượng dưới một cái tên, để bên gọi tìm được bằng lookup(tên).
    public void bind(String name, Remote object) {
        registry.put(name, object);
    }

    public void start(String host, int port) throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress(host, port), 0);
        server.createContext("/rmi/", this::handle); // mọi đường dẫn /rmi/<tên> đều vào hàm handle
        server.setExecutor(Executors.newFixedThreadPool(2)); // xử lý tối đa 2 lời gọi cùng lúc
        server.start();
    }

    private void handle(HttpExchange exchange) throws IOException {
        try (exchange) {
            // 1. Kiểm tra khóa TRƯỚC khi đọc dữ liệu: người lạ không được phép gửi đối tượng vào đây.
            String given = exchange.getRequestHeaders().getFirst("X-Rmi-Key");
            if (given == null || !MessageDigest.isEqual(given.getBytes(), key.getBytes())) {
                exchange.sendResponseHeaders(403, -1); // -1: không có thân phản hồi
                return;
            }
            if (!exchange.getRequestMethod().equals("POST")) {
                exchange.sendResponseHeaders(405, -1);
                return;
            }
            byte[] body = exchange.getRequestBody().readNBytes(MAX_BODY);

            // 2. Mở gói lời gọi, thực hiện, đóng gói câu trả lời.
            Reply reply;
            try {
                reply = dispatch((Invocation) Wire.fromBytes(body));
            } catch (Exception e) {
                reply = Reply.fail(new java.rmi.RemoteException("Lời gọi không hợp lệ: " + e));
            }
            byte[] out = Wire.toBytes(reply);
            exchange.getResponseHeaders().set("Content-Type", Wire.CONTENT_TYPE);
            exchange.sendResponseHeaders(200, out.length);
            exchange.getResponseBody().write(out);
        }
    }

    // Tìm đối tượng theo tên, tìm phương thức theo tên, gọi nó bằng "phản chiếu" (reflection).
    private Reply dispatch(Invocation call) throws Exception {
        Remote target = registry.get(call.objectName);
        if (target == null) return Reply.fail(new java.rmi.NotBoundException(call.objectName));

        Method method = findRemoteMethod(target, call.method);
        if (method == null) return Reply.fail(new java.rmi.RemoteException("Không có phương thức từ xa: " + call.method));

        System.out.println("[worker] nhận lời gọi " + call.objectName + "." + call.method + "() qua đường hầm");
        try {
            return Reply.ok(method.invoke(target, call.args));
        } catch (InvocationTargetException e) {
            return Reply.fail(e.getCause()); // lỗi do chính phương thức ném ra: gửi về cho bên gọi
        }
    }

    // Chỉ cho gọi các phương thức khai báo trong giao diện từ xa (kế thừa Remote),
    // không cho gọi các phương thức khác của đối tượng.
    private static Method findRemoteMethod(Remote target, String name) {
        for (Class<?> type : target.getClass().getInterfaces()) {
            if (!Remote.class.isAssignableFrom(type)) continue;
            for (Method method : type.getMethods()) {
                if (method.getName().equals(name)) return method;
            }
        }
        return null;
    }
}
