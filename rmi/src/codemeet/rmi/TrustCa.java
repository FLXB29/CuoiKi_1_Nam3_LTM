package codemeet.rmi;

import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.KeyStore;
import java.security.cert.Certificate;
import java.security.cert.CertificateFactory;
import javax.net.ssl.SSLContext;
import javax.net.ssl.TrustManagerFactory;

// Dạy cho Java tin CA của dự án (file certs/ca.crt), để kết nối HTTPS tới Gateway được chấp nhận.
// Mặc định Java chỉ tin các CA công cộng. Chứng chỉ của Gateway do CA tự tạo ký nên phải khai báo thêm.
// Lưu ý: ở đây KHÔNG tắt việc kiểm tra chứng chỉ. Java vẫn kiểm tra đầy đủ chữ ký và tên máy chủ,
// chỉ là danh sách CA được tin lúc này gồm đúng một CA của dự án.
public class TrustCa {

    // caFile: đường dẫn tới ca.crt. Trả về SSLContext để đưa cho HttpClient.
    public static SSLContext contextFor(String caFile) throws Exception {
        // 1. Đọc chứng chỉ CA từ file (định dạng X.509).
        Certificate ca;
        try (InputStream in = Files.newInputStream(Path.of(caFile))) {
            ca = CertificateFactory.getInstance("X.509").generateCertificate(in);
        }

        // 2. Đặt nó vào một "kho chứng chỉ tin cậy" rỗng. load(null, null) = tạo kho mới trong bộ nhớ.
        KeyStore store = KeyStore.getInstance(KeyStore.getDefaultType());
        store.load(null, null);
        store.setCertificateEntry("codemeet-ca", ca);

        // 3. Tạo bộ kiểm tra chứng chỉ dựa trên kho đó.
        TrustManagerFactory factory = TrustManagerFactory.getInstance(TrustManagerFactory.getDefaultAlgorithm());
        factory.init(store);

        // 4. SSLContext là "bộ cấu hình TLS" mà HttpClient sẽ dùng khi bắt tay với máy chủ.
        SSLContext context = SSLContext.getInstance("TLS");
        context.init(null, factory.getTrustManagers(), null);
        return context;
    }
}
