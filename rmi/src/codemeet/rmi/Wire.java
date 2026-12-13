package codemeet.rmi;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.ObjectInputFilter;
import java.io.ObjectInputStream;
import java.io.ObjectOutputStream;

// Đổi đối tượng Java thành dãy byte và ngược lại (tuần tự hóa). Cả hai đầu đường hầm dùng chung lớp này.
// RMI chuẩn của Java cũng dùng đúng cơ chế ObjectOutputStream / ObjectInputStream này.
public class Wire {

    // Kiểu nội dung ghi trong header Content-Type của yêu cầu và phản hồi HTTPS.
    public static final String CONTENT_TYPE = "application/x-java-serialized-object";

    // DANH SÁCH TRẮNG các lớp được phép dựng lại từ dãy byte.
    // Đọc đối tượng từ dữ liệu nhận qua mạng là việc nguy hiểm: kẻ xấu có thể gửi một đối tượng
    // được chế tạo riêng để chạy mã độc. Bộ lọc này chỉ nhận các lớp của dự án và vài lớp cơ bản của Java,
    // còn lại ("!*") đều bị từ chối.
    private static final ObjectInputFilter FILTER =
            ObjectInputFilter.Config.createFilter("codemeet.rmi.*;java.lang.*;java.util.*;java.rmi.*;java.io.*;!*");

    // Đối tượng -> dãy byte.
    public static byte[] toBytes(Object object) throws IOException {
        ByteArrayOutputStream buffer = new ByteArrayOutputStream();
        try (ObjectOutputStream out = new ObjectOutputStream(buffer)) {
            out.writeObject(object);
        }
        return buffer.toByteArray();
    }

    // Dãy byte -> đối tượng.
    public static Object fromBytes(byte[] bytes) throws IOException, ClassNotFoundException {
        try (ObjectInputStream in = new ObjectInputStream(new ByteArrayInputStream(bytes))) {
            in.setObjectInputFilter(FILTER);
            return in.readObject();
        }
    }
}
