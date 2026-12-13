# 06. Máy chấm (Judge service)

Câu hỏi mục tiêu: **"Chấm bài thế nào? Chạy code của người lạ có nguy hiểm không?"**

## 1. Hai việc của máy chấm

| | Chạy thử | Nộp bài |
|---|---|---|
| Route | `POST /run` (`services/judge/index.mjs` dòng 53) | `POST /submit` (dòng 81) |
| Dữ liệu vào | do người dùng tự nhập | bộ test của đề |
| Kết quả | chương trình in ra gì | đạt bao nhiêu test |

Trình duyệt không gọi thẳng Judge. Nó gọi Room (`/api/rooms/:code/run` hoặc `/submit`), Room kiểm tra quyền rồi mới gọi Judge (`services/room/routes-exec.mjs`).

## 2. Các bước chấm một bài

1. **Lấy test.** Judge gọi Problem bằng khóa nội bộ để lấy toàn bộ test, kể cả test ẩn (`index.mjs` dòng 86).
2. **Xếp hàng.** `queue.mjs`, hàm `withSlot` (dòng 12): tối đa 2 lượt chấm cùng lúc, 20 lượt chờ. Đầy thì trả lỗi 503 thay vì để máy chủ quá tải.
3. **Chuẩn bị.** `program.mjs`: tạo thư mục tạm (dòng 12), ghi file nguồn (dòng 39), biên dịch nếu là C++ hoặc Java (dòng 44).
4. **Chạy từng test.** `grade.mjs`, hàm `gradeAll` (dòng 24): đưa dữ liệu vào stdin, đọc stdout.
5. **So kết quả.** Hàm `normalize` (dòng 6) bỏ khoảng trắng cuối dòng và dòng trống cuối, nên in thừa một dấu xuống dòng vẫn tính là đúng.
6. **Dọn dẹp.** Thư mục tạm luôn bị xóa, kể cả khi có lỗi (`index.mjs`, hàm `withProgram`).

## 3. Các trạng thái của một test

Hàm `statusOf`, `grade.mjs` dòng 14:

| Mã | Nghĩa |
|---|---|
| AC | đúng |
| WA | sai kết quả |
| TLE | quá thời gian |
| RE | lỗi khi chạy |
| OLE | in ra quá nhiều |
| SKIP | bỏ qua vì đã hết tổng thời gian |

## 4. Lệnh biên dịch và chạy: `languages.mjs`

Bảng `LANGS` (dòng 7) khai báo 4 ngôn ngữ. Lúc khởi động, Judge thử gọi từng công cụ với `--version` để biết máy có cài không (hàm `detectLanguages`); thiếu công cụ nào thì ngôn ngữ đó bị tắt chứ không làm sập dịch vụ.

| Ngôn ngữ | Biên dịch | Chạy |
|---|---|---|
| JavaScript | không | `node main.js` |
| Python | không | `python3 main.py` (Windows: `py -3 main.py`) |
| C++ | `g++ -O2 -std=c++17` | file `main` vừa tạo |
| Java | `javac Main.java` | `java -Xmx256m -cp . Main` |

## 5. Các lớp bảo vệ khi chạy code người lạ

Tất cả nằm ở `services/judge/exec.mjs`, hàm `execLimited` (dòng 57).

| Nguy cơ | Biện pháp | Ở đâu |
|---|---|---|
| Vòng lặp vô hạn | hết giờ thì dừng cả cây tiến trình | hẹn giờ ở dòng 94, `killTree` ở dòng 38 |
| In ra vô hạn làm đầy bộ nhớ | quá 100 KB thì dừng | hàm `collect`, hằng `MAX_OUTPUT` dòng 6 |
| Đọc trộm khóa bí mật | tiến trình con chỉ nhận vài biến môi trường tối thiểu, **không** có `JWT_SECRET`, mật khẩu database | `childEnv`, dòng 16 |
| Gửi code khổng lồ | code và dữ liệu vào tối đa 64 KB | `index.mjs` dòng 18 |
| Ăn hết bộ nhớ | JavaScript và Java bị giới hạn 256 MB | `NODE_OPTIONS` trong `childEnv`, `-Xmx256m` trong `languages.mjs` |
| Nhiều người chấm cùng lúc | hàng đợi | `queue.mjs` |
| Để lại rác | thư mục tạm riêng, luôn xóa | `program.mjs` dòng 12 và 23 |

Khi chạy bằng Docker còn thêm (xem `docker-compose.yml`, mục `judge`):

- chạy code dưới tài khoản quyền thấp (uid 2000),
- hệ thống file chỉ đọc (`read_only: true`),
- bỏ gần hết đặc quyền (`cap_drop: [ALL]`, dòng 93),
- không ra được Internet (mạng `internal`, dòng 147),
- giới hạn 1 GB RAM, 1,5 CPU, 256 tiến trình.

## 6. Giới hạn thời gian

| Giới hạn | Giá trị | Ở đâu |
|---|---|---|
| Mỗi test | 5 giây (Java 8 giây) | `languages.mjs`, trường `timeoutMs` |
| Tổng một lần nộp | 30 giây | `grade.mjs` dòng 2 |
| Biên dịch | 20 giây | `program.mjs` dòng 9 |
| Room chờ Judge | 45 giây (chạy thử), 90 giây (nộp bài) | `routes-exec.mjs` dòng 20 và 23 |

## 7. Vì sao test ẩn không bị lộ

- Problem chỉ trả test ẩn qua đường dẫn `/internal/...` cần khóa nội bộ (`services/problem/index.mjs` dòng 87).
- Khi trả kết quả về trình duyệt, Judge chỉ kèm dữ liệu của **test ví dụ**; test ẩn chỉ có trạng thái và thời gian (`grade.mjs`, đoạn `if (test.sample)`).

Đã thử: nộp một bài sai, kết quả trả về không chứa dữ liệu vào hay kết quả mong đợi của test ẩn nào.

## 8. Một lỗi thật đã gặp và sửa

Khi thử chương trình in ra vô hạn, máy chủ bị treo vài chục giây. Nguyên nhân: mỗi khúc dữ liệu nhận thêm lại gọi lệnh dừng tiến trình một lần, sinh ra hàng loạt lệnh `taskkill`. Cách sửa trong hàm `collect` của `exec.mjs`: chỉ gọi dừng **một lần**, sau đó bỏ qua dữ liệu còn lại và đóng ống đọc. Sau khi sửa, trường hợp này xử lý trong 0,4 giây.

Đây là ví dụ tốt để kể khi thầy hỏi "em gặp khó khăn gì".

## 9. Kết quả đo thật (cùng một đề, trên máy này)

| Ngôn ngữ | Kết quả | Thời gian mỗi test |
|---|---|---|
| JavaScript | 5/5 | 86 đến 108 ms |
| Python | 5/5 | 75 đến 104 ms |
| C++ | 5/5 | 29 đến 33 ms (test đầu 1,3 giây) |
| Java | 5/5 | 170 đến 275 ms |

## 10. Câu trả lời mẫu

> "Dạ, code của người dùng chạy trong một tiến trình con riêng, không chạy trong tiến trình của dịch vụ. Tiến trình con bị giới hạn thời gian, giới hạn lượng chữ in ra, và không được truyền các biến môi trường chứa khóa bí mật. Khi triển khai bằng Docker, nó còn chạy dưới tài khoản quyền thấp, không ra được Internet và bị giới hạn bộ nhớ, CPU. Mức này đủ cho đồ án nhưng em biết chưa đủ để mở cho người lạ dùng tự do."
