package codemeet.rmi;

import java.lang.reflect.InvocationHandler;
import java.lang.reflect.Method;
import java.lang.reflect.Proxy;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.rmi.RemoteException;
import java.time.Duration;

// STUB: "người đại diện" của đối tượng từ xa ở phía bên gọi.
// Bên gọi cầm stub và gọi hàm như với một đối tượng bình thường. Stub không tự làm việc đó mà:
//   1. đóng gói tên hàm và tham số thành một Invocation
//   2. gửi nó trong một yêu cầu HTTPS POST tới Gateway (đây chính là "đường hầm HTTPS")
//   3. chờ phản hồi, mở gói Reply, trả kết quả (hoặc ném lại lỗi) cho bên gọi
// RMI chuẩn gửi bước 2 qua một cổng TCP riêng, thường bị tường lửa chặn. Ở đây nó đi qua cổng HTTPS.
public class HttpsStub implements InvocationHandler {
    private final HttpClient http;
    private final String url; // ví dụ https://localhost:8443/api/rmi/grader
    private final String objectName;
    private final String key; // khóa chứng minh bên gọi là thành phần của hệ thống

    private HttpsStub(String baseUrl, String objectName, String key, String caFile) throws Exception {
        this.objectName = objectName;
        this.url = baseUrl + "/" + objectName;
        this.key = key;
        this.http = HttpClient.newBuilder()
                .sslContext(TrustCa.contextFor(caFile)) // tin CA của dự án
                .connectTimeout(Duration.ofSeconds(8))
                .build();
    }

    // Giống Naming.lookup() của RMI: xin một stub cho đối tượng có tên objectName.
    // type là giao diện từ xa, ví dụ Grader.class.
    public static <T> T lookup(String baseUrl, String objectName, Class<T> type, String key, String caFile) throws Exception {
        HttpsStub handler = new HttpsStub(baseUrl, objectName, key, caFile);
        // Proxy.newProxyInstance tạo ra, ngay lúc chạy, một đối tượng "giả" có đủ các phương thức của giao diện.
        // Mọi lời gọi vào đối tượng giả đó đều được chuyển tới hàm invoke() bên dưới.
        Object proxy = Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[] {type}, handler);
        return type.cast(proxy);
    }

    // Được gọi mỗi khi bên gọi dùng một phương thức của stub.
    @Override
    public Object invoke(Object proxy, Method method, Object[] args) throws Throwable {
        // Các hàm chung của mọi đối tượng (toString, hashCode, equals) thì trả lời tại chỗ, không gửi đi.
        if (method.getDeclaringClass() == Object.class) {
            if (method.getName().equals("toString")) return "HttpsStub(" + url + ")";
            if (method.getName().equals("hashCode")) return System.identityHashCode(proxy);
            return proxy == args[0];
        }

        Reply reply;
        try {
            byte[] body = Wire.toBytes(new Invocation(objectName, method.getName(), args));
            HttpRequest request = HttpRequest.newBuilder(URI.create(url))
                    .timeout(Duration.ofSeconds(90))
                    .header("Content-Type", Wire.CONTENT_TYPE)
                    .header("X-Rmi-Key", key)
                    .POST(HttpRequest.BodyPublishers.ofByteArray(body))
                    .build();
            // send() chờ tới khi có phản hồi: lời gọi từ xa là đồng bộ, giống gọi hàm thường.
            HttpResponse<byte[]> response = http.send(request, HttpResponse.BodyHandlers.ofByteArray());
            if (response.statusCode() != 200) {
                throw new RemoteException("Máy chấm con trả về mã HTTP " + response.statusCode());
            }
            reply = (Reply) Wire.fromBytes(response.body());
        } catch (RemoteException e) {
            throw e;
        } catch (Exception e) {
            // Rớt mạng, sai chứng chỉ, hết thời gian chờ...: báo cho bên gọi bằng RemoteException.
            throw new RemoteException("Không gọi được " + objectName + "." + method.getName() + "(): " + e, e);
        }

        if (reply.error != null) throw reply.error; // phương thức ở xa ném lỗi: ném lại ở đây
        return reply.value;
    }
}
