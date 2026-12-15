# Hướng dẫn học dự án CodeMeet

Thư mục này giúp bạn hiểu dự án đủ sâu để tự giải thích code và trả lời câu hỏi khi bảo vệ.
Mỗi file trả lời một nhóm câu hỏi, và luôn chỉ ra **file nào, dòng nào** trong code là bằng chứng.

## Đọc theo thứ tự này

| File | Đọc xong bạn trả lời được |
|---|---|
| [01-tong-quan.md](01-tong-quan.md) | Dự án làm gì, gồm những phần nào, một buổi phỏng vấn chạy qua những bước nào |
| [02-soa.md](02-soa.md) | "Em thể hiện SOA ở đâu trong code?" |
| [03-p2p-udp-webrtc.md](03-p2p-udp-webrtc.md) | "P2P ở đâu? UDP ở đâu? Có phải P2P thuần không?" |
| [04-bao-hieu-va-gateway.md](04-bao-hieu-va-gateway.md) | "Hai máy tìm thấy nhau bằng cách nào? Gateway làm gì?" |
| [05-soan-code-chung.md](05-soan-code-chung.md) | "Hai người gõ cùng lúc sao không bị loạn?" |
| [06-may-cham.md](06-may-cham.md) | "Chạy code của người lạ có nguy hiểm không? Chấm bài thế nào?" |
| [07-bao-mat.md](07-bao-mat.md) | "Đăng nhập, JWT, mật khẩu, HTTPS làm thế nào?" |
| [08-co-so-du-lieu.md](08-co-so-du-lieu.md) | "Có những bảng nào? Vì sao chia schema?" |
| [09-cau-hoi-bao-ve.md](09-cau-hoi-bao-ve.md) | Ngân hàng câu hỏi hay gặp kèm câu trả lời mẫu |
| [10-kich-ban-demo.md](10-kich-ban-demo.md) | Trình tự demo và cách chứng minh P2P, UDP ngay trước mặt thầy |
| [11-https.md](11-https.md) | "HTTPS em làm ở đâu trong code? TLS bắt tay thế nào?" |
| [12-rmi-qua-https.md](12-rmi-qua-https.md) | "RMI em làm ở đâu? Stub, skeleton, đường hầm HTTPS là gì?" |
| [13-so-tay-nguoi-A.md](13-so-tay-nguoi-A.md) | Sổ tay từng file mã nguồn cho người A: P2P, báo hiệu, Gateway, HTTPS, soạn code chung |
| [14-so-tay-nguoi-B.md](14-so-tay-nguoi-B.md) | Sổ tay từng file mã nguồn cho người B: SOA, phòng, chấm bài, RMI, đề bài, đăng nhập |

## Cách học cho nhanh

1. Đọc `01-tong-quan.md` để có bức tranh chung.
2. Chạy dự án lên (`npm start`), mở hai cửa sổ và thử một buổi phỏng vấn theo `10-kich-ban-demo.md`.
3. Đọc các file 02 đến 08. Ở mỗi mục, **mở đúng file code được nhắc tới** và đọc đoạn đó. Mỗi file code chỉ khoảng 100 dòng và dòng đầu luôn ghi nó làm gì.
4. Che câu trả lời trong `09-cau-hoi-bao-ve.md` và tự trả lời thử.

## Tóm tắt dự án trong 30 giây

> CodeMeet là ứng dụng phỏng vấn lập trình cho hai người. Video, âm thanh và nội dung code đi **trực tiếp giữa hai máy (P2P) trên UDP** nhờ WebRTC. Phần máy chủ gồm **5 dịch vụ độc lập theo kiến trúc hướng dịch vụ (SOA)**: Gateway, Auth, Room, Problem, Judge. Máy chủ chỉ lo đăng nhập, quản lý phòng, giúp hai máy tìm thấy nhau và chấm bài; nó không chuyển tiếp video hay code.

## Ba điều phải nói thật khi bị hỏi

- **Đây là P2P lai, không phải P2P thuần.** Dữ liệu chính đi thẳng giữa hai máy, nhưng vẫn cần máy chủ để tìm nhau và đăng nhập. Xem `03-p2p-udp-webrtc.md`, mục 6.
- **RMI là phần tự cài đặt, chỉ dùng cho máy chấm.** Năm dịch vụ vẫn gọi nhau bằng HTTP/JSON; riêng việc chấm bài có thể đi qua RMI trong đường hầm HTTPS tới máy chấm con viết bằng Java. Dự án tự viết stub và skeleton, không dùng `rmiregistry` của JDK. Xem `12-rmi-qua-https.md`.
- **HTTPS dùng chứng chỉ tự tạo.** Gateway tự phục vụ HTTPS, nhưng chứng chỉ do CA của riêng dự án ký nên trình duyệt cảnh báo cho tới khi cài CA vào máy. Xem `11-https.md`.

Số dòng trong các file hướng dẫn được lấy từ bản code ngày 13/12/2026. Nếu bạn sửa code, số dòng có thể lệch vài dòng; khi đó tìm theo tên hàm.
