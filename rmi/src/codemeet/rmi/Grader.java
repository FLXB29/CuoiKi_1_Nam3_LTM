package codemeet.rmi;

import java.rmi.Remote;
import java.rmi.RemoteException;

// GIAO DIỆN TỪ XA của máy chấm con.
// Đây là "bản hợp đồng" giữa hai máy: bên gọi chỉ biết giao diện này, không biết code thật nằm ở đâu.
//
// Theo quy ước của RMI:
//   - giao diện phải kế thừa java.rmi.Remote (chỉ để đánh dấu "gọi được từ máy khác")
//   - mọi phương thức phải khai báo "throws RemoteException", vì gọi qua mạng thì luôn có thể hỏng giữa chừng
//   - tham số và kết quả phải là Serializable (đổi được thành dãy byte để gửi đi)
public interface Grader extends Remote {

    // Chấm một bài: biên dịch, chạy với từng test, trả về kết quả từng test.
    GradeResult grade(GradeJob job) throws RemoteException;

    // Hỏi thăm: máy chấm con còn sống không và đang chạy trên máy nào.
    String ping() throws RemoteException;
}
