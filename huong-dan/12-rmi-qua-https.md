# 12. RMI qua HTTPS (tunneling)

Câu hỏi mục tiêu: **"RMI em làm ở đâu? Đường hầm HTTPS là gì? Stub và skeleton nằm ở đâu trong code?"**

## 1. Trả lời nhanh

> "Dạ, em dùng RMI cho máy chấm. Judge không tự chấm mà gọi hàm từ xa `grader.grade(job)` trên một máy chấm con viết bằng Java. Lời gọi đó không đi qua cổng riêng của RMI mà được đóng gói vào một yêu cầu HTTPS POST, đi qua cổng 8443 của Gateway. Em tự viết stub ở file `HttpsStub.java` và skeleton ở file `TunnelServer.java`, dùng đúng cơ chế tuần tự hóa đối tượng của Java như RMI chuẩn."

Toàn bộ mã Java nằm ở `rmi/src/codemeet/rmi/` (16 file nhỏ).

## 2. RMI là gì (phần lý thuyết phải thuộc)

**RMI** (Remote Method Invocation) cho phép gọi phương thức của một đối tượng nằm ở **máy khác** giống như gọi một đối tượng tại chỗ.

Bốn thành phần:

| Thành phần | Vai trò | Trong dự án |
|---|---|---|
| **Giao diện từ xa** | "bản hợp đồng": hai bên thống nhất có những phương thức nào | `Grader.java` |
| **Đối tượng thật** | code chạy thật, nằm ở máy nhận | `GraderImpl.java` |
| **Stub** | người đại diện ở máy gọi: nhận lời gọi, đóng gói, gửi đi | `HttpsStub.java` |
| **Skeleton** | người đại diện ở máy nhận: mở gói, gọi đối tượng thật, gửi kết quả về | `TunnelServer.java` |
| **Registry** | bảng tra "tên → đối tượng" để bên gọi tìm được | `TunnelServer.bind()` |

Hai từ khóa nữa:

- **Tuần tự hóa (serialization):** đổi một đối tượng Java thành dãy byte để gửi qua mạng, rồi dựng lại ở máy kia. Lớp nào muốn gửi đi được thì phải `implements Serializable`.
- **Marshalling / unmarshalling:** việc đóng gói tham số trước khi gửi và mở gói khi nhận.

Một lời gọi từ xa đi như sau:

```
bên gọi                                                          bên nhận
grader.grade(job)
   │
   ▼
 STUB ── đóng gói (tên hàm + tham số) ──▶ mạng ──▶ SKELETON ── mở gói ──▶ đối tượng thật .grade(job)
 STUB ◀──────────── kết quả ───────────── mạng ◀── SKELETON ◀──────────── kết quả
```

## 3. Vì sao cần đường hầm HTTPS

RMI chuẩn của Java mở **cổng TCP riêng** (1099 cho Registry, cộng một cổng ngẫu nhiên cho mỗi đối tượng) và nói giao thức riêng tên là JRMP. Ra ngoài Internet thì gặp hai vấn đề:

1. Tường lửa thường chỉ cho qua cổng web (443), chặn các cổng lạ.
2. JRMP mặc định **không mã hóa**.

**Tunneling** = gói lời gọi RMI vào thân của một yêu cầu **HTTPS POST**. Với tường lửa, nó trông như một yêu cầu web bình thường nên đi lọt; nhờ TLS nên được mã hóa và bên gọi xác thực được máy chủ.

Java từng có sẵn tính năng "RMI HTTP tunneling" nhưng đã **gỡ bỏ từ Java 9**. Vì vậy dự án tự viết phần stub và skeleton. Nói thật điểm này khi thầy hỏi: dự án không dùng `UnicastRemoteObject` hay `rmiregistry` của JDK; nó tự cài đặt cùng cơ chế (giao diện `Remote`, `RemoteException`, tuần tự hóa đối tượng, stub động, registry theo tên) trên đường truyền HTTPS.

## 4. Đường đi của một lần nộp bài

```
Trình duyệt ─HTTPS─▶ Gateway ─▶ Room ─▶ Judge (Node)
                                          │ khởi động chương trình Java
                                          ▼
                                    GradeClient ── grader.grade(job) ──┐
                                                                       │ HTTPS POST /api/rmi/grader
                                                                       │ thân = đối tượng Invocation đã tuần tự hóa
                                    Gateway :8443 (kết thúc TLS) ◀─────┘
                                          │ HTTP nội bộ
                                          ▼
                                    TunnelServer (skeleton) ─▶ GraderImpl.grade(job)
                                          │ biên dịch, chạy từng test
                                          ▼
                                    đối tượng Reply (chứa GradeResult) quay về theo đường cũ
```

Judge viết bằng Node nên không tự nói RMI được. Nó khởi động chương trình Java `GradeClient`; chính `GradeClient` mới là **bên gọi hàm từ xa**. Ranh giới giữa các dịch vụ vẫn là HTTP/JSON (SOA không đổi); RMI nằm giữa hai chương trình Java.

## 5. Mở code ra chỉ cho thầy

Thư mục `rmi/src/codemeet/rmi/`:

| Thầy hỏi | File | Dòng |
|---|---|---|
| Giao diện từ xa đâu? | `Grader.java` | 13: `public interface Grader extends Remote`; 16: `grade(GradeJob) throws RemoteException` |
| Tham số và kết quả gửi đi thế nào? | `GradeJob.java`, `GradeResult.java` | đều `implements Serializable` |
| Lời gọi được đóng gói ra sao? | `Invocation.java` | 11: gồm tên đối tượng, tên phương thức, tham số |
| Câu trả lời đóng gói ra sao? | `Reply.java` | 9: gồm giá trị trả về hoặc lỗi |
| Tuần tự hóa ở đâu? | `Wire.java` | 25: `toBytes` (ObjectOutputStream); 34: `fromBytes` (ObjectInputStream) |
| **Stub đâu?** | `HttpsStub.java` | 37: `lookup`; 47: `invoke` |
| Stub được tạo thế nào? | `HttpsStub.java` | 39 đến 41: `Proxy.newProxyInstance` |
| Chỗ nào gửi qua HTTPS? | `HttpsStub.java` | 57: đóng gói; 65: `http.send` |
| Java tin chứng chỉ của Gateway thế nào? | `TrustCa.java` | 19: nạp `certs/ca.crt` làm CA tin cậy |
| **Skeleton đâu?** | `TunnelServer.java` | 42: `handle`; 71: `dispatch`; 80: `method.invoke` |
| Registry đâu? | `TunnelServer.java` | 31: `bind`; `WorkerMain.java` 21: `server.bind("grader", new GraderImpl())` |
| Đối tượng thật đâu? | `GraderImpl.java` | 22: `grade` |
| Chỗ nào gọi hàm từ xa? | `GradeClient.java` | 34: `lookup`; ngay dưới: `grader.grade(job)` |

Phần Node:

| Việc | File | Dòng |
|---|---|---|
| Gateway chuyển tiếp đường hầm | `services/gateway/routes.mjs` | 17: `/api/rmi` |
| Judge chọn chấm tại chỗ hay qua RMI | `services/judge/index.mjs` | 90 |
| Judge khởi động `GradeClient` | `services/judge/remote.mjs` | 29 và 38 |
| Giao diện ghi "chấm qua RMI/HTTPS bởi máy …" | `web/src/pages/room/result-view.js` | 67 |

## 6. Ba điểm kỹ thuật đáng nói

**Stub động (dynamic proxy).** `Proxy.newProxyInstance` tạo ngay lúc chạy một đối tượng có đủ các phương thức của giao diện `Grader`. Mọi lời gọi vào nó đều rơi vào hàm `invoke`. Nhờ vậy thêm phương thức mới vào giao diện thì không phải viết thêm stub. RMI chuẩn của Java từ bản 5 cũng tạo stub theo cách này.

**Lỗi đi xuyên mạng.** Nếu phương thức ở xa ném lỗi, skeleton bỏ lỗi đó vào `Reply.error` (`TunnelServer.java` dòng 82), stub ném lại ở bên gọi (`HttpsStub.java` dòng 77). Rớt mạng hay sai chứng chỉ thì stub ném `RemoteException`. Đây là lý do mọi phương thức từ xa phải khai báo `throws RemoteException`.

**An toàn khi đọc đối tượng từ mạng.** Dựng lại đối tượng từ dãy byte nhận qua mạng là việc nguy hiểm (kẻ xấu có thể gửi đối tượng chế tạo riêng để chạy mã độc). Dự án có bốn lớp bảo vệ:

1. Kiểm tra khóa `X-Rmi-Key` **trước khi** đọc dữ liệu (`TunnelServer.java` dòng 46).
2. Danh sách trắng các lớp được phép dựng lại (`Wire.java` dòng 22, `ObjectInputFilter`).
3. Skeleton chỉ cho gọi phương thức khai báo trong giao diện `Remote` (`TunnelServer.java` dòng 88).
4. Máy chấm con chỉ nghe trên `127.0.0.1`; từ ngoài chỉ vào được qua Gateway bằng HTTPS.

## 7. Cách chạy

```powershell
# 1. Bật chế độ RMI: thêm dòng này vào file .env
RMI_URL=https://localhost:8443/api/rmi

# 2. Cửa sổ thứ nhất: biên dịch Java và chạy máy chấm con
npm run rmi

# 3. Cửa sổ thứ hai: chạy hệ thống như thường
npm start
```

Cần JDK 17 trở lên (`java` và `javac` trong PATH). Bỏ dòng `RMI_URL` thì Judge tự chấm tại chỗ như cũ.

## 8. Chứng minh trước mặt thầy

| Cách | Thấy gì |
|---|---|
| Nộp một bài trong phòng | dòng kết quả ghi: *chấm qua RMI/HTTPS bởi máy "TÊN-MÁY"* |
| Nhìn cửa sổ `npm run rmi` | mỗi lần nộp hiện: `[worker] nhận lời gọi grader.grade() qua đường hầm` |
| Tắt cửa sổ máy chấm con rồi nộp bài | báo "Máy chấm con (RMI) không phản hồi", các phần khác vẫn chạy |
| Gọi thẳng vào đường hầm không kèm khóa | bị từ chối với mã 403 |

Lệnh thử người lạ gọi vào đường hầm:

```bash
curl -k -X POST https://localhost:8443/api/rmi/grader     # trả 403
```

## 9. Kết quả thử thật (13/12/2026, trên máy này)

| Thử | Kết quả |
|---|---|
| Nộp bài Python qua RMI/HTTPS | 5/5 test, mỗi test 100 đến 123 ms, tổng 2,4 giây |
| Nộp bài JavaScript | 5/5 test, tổng 2,0 giây |
| Nộp bài Java | 5/5 test, tổng 3,1 giây |
| Nộp bài C++ | **không chạy được trên máy này**: Smart App Control của Windows chặn file `.exe` vừa biên dịch; máy chấm con báo đúng lý do |
| Bài sai | 2/5 test, test ẩn không lộ dữ liệu |
| Vòng lặp vô hạn | mọi test báo quá thời gian |
| Lỗi biên dịch | trả về thông báo của trình biên dịch |
| Gọi đường hầm không khóa hoặc sai khóa | 403 |
| Nộp bài từ trình duyệt (hai người trong phòng) | người kia thấy "Đạt 5/5 test · chấm qua RMI/HTTPS bởi máy …" |

Mỗi lần nộp chậm hơn chấm tại chỗ khoảng 1,5 giây, chủ yếu do phải khởi động máy ảo Java cho `GradeClient`.

## 10. Giới hạn nên nói thật

- **Tự cài đặt, không phải JRMP.** Như mục 3: cùng mô hình và cùng cơ chế tuần tự hóa với RMI, nhưng không dùng `java.rmi.server` của JDK.
- **Chưa thử trên hai máy khác nhau.** Mọi phép thử chạy trên một máy. Về nguyên tắc, đặt `RMI_URL` trỏ tới Gateway của máy khác là dùng được, nhưng chưa kiểm chứng.
- **Chỉ một chiều gọi.** Bên gọi gọi máy chấm con và chờ kết quả; chưa có callback (máy chấm con gọi ngược lại để báo tiến độ).
- **Chỉ phần "Nộp bài" đi qua RMI.** "Chạy thử" vẫn do Judge chấm tại chỗ.
- **TLS kết thúc ở Gateway.** Đoạn từ Gateway tới máy chấm con là HTTP trong nội bộ máy.

## 11. Câu hỏi hay gặp

**RMI khác gì với gọi HTTP/JSON thông thường?**
Với RMI, bên gọi làm việc với **đối tượng và phương thức** của ngôn ngữ; việc đóng gói là tự động nhờ tuần tự hóa. Với HTTP/JSON, mình phải tự đổi dữ liệu sang JSON và tự đặt đường dẫn. Đổi lại, RMI buộc hai bên cùng là Java.

**Vì sao không dùng luôn RMI chuẩn với SSL?**
RMI chuẩn với SSL vẫn cần mở cổng riêng nên vẫn bị tường lửa chặn. Đường hầm HTTPS đi qua đúng cổng web đang mở và dùng lại được Gateway có sẵn.

**SOA của em có còn không khi thêm RMI?**
Còn nguyên. Năm dịch vụ vẫn gọi nhau bằng HTTP/JSON. RMI là cách hai chương trình Java trong cụm máy chấm nói chuyện với nhau, tức là chi tiết bên trong của dịch vụ Judge.

**Vì sao Judge (Node) không gọi thẳng?**
Vì RMI dựa trên tuần tự hóa đối tượng Java, ngôn ngữ khác không đọc được. Nên bên gọi phải là một chương trình Java (`GradeClient`).
