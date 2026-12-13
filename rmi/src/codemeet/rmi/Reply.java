package codemeet.rmi;

import java.io.Serializable;

// CÂU TRẢ LỜI của một lời gọi từ xa, đi ngược lại trong thân của phản hồi HTTPS.
// Chỉ một trong hai trường có giá trị:
//   value : kết quả phương thức trả về (khi chạy thành công)
//   error : lỗi phương thức ném ra (khi thất bại). Lỗi cũng được gửi về để ném lại ở bên gọi.
public class Reply implements Serializable {
    private static final long serialVersionUID = 1L;

    public Object value;
    public Throwable error;

    public static Reply ok(Object value) {
        Reply reply = new Reply();
        reply.value = value;
        return reply;
    }

    public static Reply fail(Throwable error) {
        Reply reply = new Reply();
        reply.error = error;
        return reply;
    }
}
