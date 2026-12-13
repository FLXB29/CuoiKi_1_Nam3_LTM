package codemeet.rmi;

import java.io.Serializable;

// MỘT LỜI GỌI TỪ XA được đóng gói để gửi qua đường hầm HTTPS.
// Khi bên gọi viết  grader.grade(job)  thì thứ thật sự đi qua mạng là một đối tượng Invocation:
//   objectName = "grader"   gọi đối tượng nào (tên đã đăng ký ở máy nhận)
//   method     = "grade"    gọi phương thức nào
//   args       = [job]      các tham số
// Đối tượng này được tuần tự hóa thành byte và đặt vào thân của một yêu cầu HTTPS POST.
public class Invocation implements Serializable {
    private static final long serialVersionUID = 1L;

    public String objectName;
    public String method;
    public Object[] args;

    public Invocation(String objectName, String method, Object[] args) {
        this.objectName = objectName;
        this.method = method;
        this.args = args;
    }
}
