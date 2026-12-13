# 09. Ngân hàng câu hỏi bảo vệ

Cách dùng: che phần trả lời, tự nói thành tiếng, rồi mới so. Mỗi câu trả lời dài khoảng 20 đến 40 giây và có một chỗ trong code để mở ra chỉ.

## A. Câu hỏi tổng quan

**1. Đề tài của em làm gì?**
Ứng dụng phỏng vấn lập trình cho hai người: gọi video, cùng soạn code, đánh dấu đoạn code để hỏi, chạy và chấm bài ngay trong phòng. Video, âm thanh và code đi thẳng giữa hai máy trên UDP; máy chủ gồm 5 dịch vụ lo phần quản lý.

**2. Phần nào trong đề tài liên quan tới lập trình mạng nhất?**
Bốn phần: (1) kết nối P2P trên UDP qua WebRTC và việc vượt NAT; (2) giao thức báo hiệu tự thiết kế trên WebSocket; (3) Gateway tự viết bằng socket TCP; (4) các dịch vụ gọi nhau qua mạng theo SOA.

**3. Vì sao làm trên web mà tên đề tài là ứng dụng desktop?**
Nói thật: ứng dụng chạy trong trình duyệt trên máy tính. Em đã viết phần vỏ desktop bằng Electron (thư mục `desktop/`), bên trong vẫn là nhân Chromium nên phần mạng giữ nguyên. Trên máy em, Windows Smart App Control chặn file chạy của Electron nên em chưa chạy thử được bản này.

**4. Em gặp khó khăn gì lớn nhất?**
Chọn một trong hai chuyện thật: (a) lỗi máy chấm khi chương trình in ra vô hạn, xem `06-may-cham.md` mục 8; (b) hai bên cùng gửi lời mời WebRTC gây đụng nhau, giải quyết bằng quy ước "ai vào trước thì mời".

## B. SOA

**5. Em thể hiện SOA thế nào trong code?**
Xem câu trả lời mẫu ở `02-soa.md` mục 5. Mở `scripts/run.mjs` dòng 80 và `services/common/call.mjs`.

**6. SOA khác gì với việc chia code thành nhiều thư mục?**
Chia thư mục thì vẫn là một chương trình, gọi nhau bằng lời gọi hàm. Ở đây mỗi dịch vụ là một **tiến trình riêng**, gọi nhau qua **mạng**, có **dữ liệu riêng**. Tắt một dịch vụ thì các dịch vụ khác vẫn chạy.

**7. Các dịch vụ gọi nhau bằng gì? Nếu dịch vụ kia chết thì sao?**
Bằng HTTP/JSON qua hàm `callService`. Có giới hạn thời gian chờ (`call.mjs` dòng 22); quá hạn hoặc không nối được thì trả lỗi 503 kèm thông báo rõ ràng (dòng 25), không bị treo.

**8. Vì sao cần Gateway?**
Để trình duyệt chỉ cần biết một địa chỉ, và để che các dịch vụ phía sau. Gateway cũng là nơi chặn các đường dẫn nội bộ (`gateway/routes.mjs` dòng 59).

**9. Làm sao dịch vụ Room biết người gọi là ai mà không hỏi Auth?**
Auth ký JWT; Room tự kiểm tra chữ ký bằng khóa chung (`common/auth.mjs` dòng 20).

**10. Em có dùng RMI không?**
Có, cho máy chấm. Judge gọi hàm từ xa `grader.grade(job)` trên máy chấm con viết bằng Java; lời gọi được đóng gói trong một yêu cầu HTTPS POST đi qua Gateway (RMI qua đường hầm HTTPS). Stub ở `rmi/src/codemeet/rmi/HttpsStub.java`, skeleton ở `TunnelServer.java`. Giữa năm dịch vụ thì em vẫn dùng HTTP/JSON. Xem `12-rmi-qua-https.md`.

**10b. Stub và skeleton là gì?**
Stub là người đại diện của đối tượng từ xa ở phía gọi: nhận lời gọi, đóng gói tên hàm và tham số, gửi đi, chờ kết quả. Skeleton ở phía nhận: mở gói, gọi đối tượng thật, gửi kết quả về.

**10c. Vì sao phải đi đường hầm HTTPS?**
RMI chuẩn mở cổng riêng nên hay bị tường lửa chặn và mặc định không mã hóa. Gói lời gọi vào HTTPS thì đi qua cổng web đang mở và được TLS bảo vệ.

**11. SOA với microservice khác nhau thế nào?**
Microservice là một kiểu SOA chia nhỏ hơn, nhấn mạnh mỗi dịch vụ triển khai độc lập và sở hữu dữ liệu riêng. Dự án của em theo đúng hai điểm đó.

## C. P2P, UDP, WebRTC

**12. P2P của em ở đâu?**
`web/src/rtc/peer.js` dòng 28 tạo `RTCPeerConnection`. Chứng minh bằng bảng thông số trong phòng, hoặc tắt máy chủ giữa buổi.

**13. Đây có phải P2P thuần không?**
Không, là P2P lai. Xem câu trả lời mẫu ở `03-p2p-udp-webrtc.md` mục 6.

**14. UDP ở đâu? Em có tự mở socket UDP không?**
Em không tự mở socket UDP; trình duyệt mở khi tạo kết nối WebRTC. Toàn bộ chồng giao thức WebRTC (ICE, DTLS, SRTP, SCTP) chạy trên UDP. Bảng thông số trong phòng hiện "Giao thức: UDP", lấy từ `getStats()`.

**15. Vì sao dùng UDP mà không dùng TCP?**
Với video và âm thanh, gói tới muộn cũng vô dụng. TCP sẽ bắt mọi gói sau phải chờ gói bị mất được gửi lại, làm cuộc gọi khựng. UDP cho dùng ngay gói nào tới.

**16. UDP không tin cậy, sao code không bị mất ký tự?**
Code đi qua DataChannel, tức SCTP chạy trên UDP. SCTP tự đánh số và gửi lại gói mất. Thêm nữa, CRDT cho phép gửi trùng mà không sai.

**17. NAT là gì, em vượt NAT thế nào?**
NAT cho nhiều máy dùng chung một địa chỉ công khai, nên máy ngoài không gửi thẳng vào được. Em dùng ICE: STUN để biết địa chỉ công khai, thử nối thẳng; không được thì đi vòng qua TURN.

**18. STUN và TURN khác nhau thế nào?**
STUN chỉ trả lời "địa chỉ công khai của anh là gì", dữ liệu vẫn đi thẳng. TURN thì chuyển tiếp toàn bộ dữ liệu, tốn băng thông máy chủ, chỉ dùng khi không còn cách khác.

**19. SDP là gì? Offer và answer là gì?**
SDP là bản mô tả phiên: loại dữ liệu, bộ mã hóa, dấu vân tay chứng chỉ. Bên mời gửi offer, bên kia trả answer.

**20. Nếu cả hai cùng gửi offer thì sao?**
Không xảy ra: em quy ước người có mặt trong phòng trước là bên khởi tạo (`room-link.js`, hàm `onServerMessage`).

**21. Đang gọi mà đổi mạng (Wi-Fi sang 4G) thì sao?**
Kết nối chuyển sang trạng thái `failed`, bên khởi tạo gọi `restartIce()` để dò lại đường mà không dựng lại cuộc gọi (`peer.js` dòng 78). Phần này em viết theo tài liệu nhưng chưa thử đổi mạng thật.

**22. Phòng 3 người trở lên được không?**
Hiện chỉ 2 người. Nối thẳng từng cặp thì số kết nối tăng theo bình phương số người; phòng đông cần thêm máy chủ chuyển tiếp chọn lọc (SFU).

## D. Báo hiệu, WebSocket, Gateway

**23. Hai máy tìm thấy nhau thế nào?**
Xem câu trả lời mẫu ở `04-bao-hieu-va-gateway.md` mục 8.

**24. Vì sao dùng WebSocket mà không dùng HTTP thường?**
Vì máy chủ cần chủ động báo cho trình duyệt (ví dụ khi người kia vừa vào). HTTP thường chỉ trả lời khi được hỏi.

**25. Làm sao biết một kết nối đã chết?**
Máy chủ ping mỗi 30 giây, không thấy pong thì đóng (`signaling.mjs` dòng 94). Phía trình duyệt tự nối lại với thời gian chờ tăng dần (`signal-socket.js` dòng 60).

**26. Gateway chuyển tiếp WebSocket thế nào?**
Mở socket TCP tới Room bằng `net.connect`, gửi lại yêu cầu Upgrade, rồi nối hai socket bằng `pipe` (`proxy.mjs` dòng 42 đến 56).

**27. Máy chủ báo hiệu có đọc được nội dung cuộc gọi không?**
Không. Nó chỉ chuyển SDP và candidate. Video và code đi thẳng giữa hai máy và được mã hóa bằng DTLS/SRTP.

## E. Soạn code chung

**28. Hai người gõ cùng lúc sao không loạn?**
Xem `05-soan-code-chung.md` mục 8.

**29. Tải lại trang có mất code không?**
Không. Trình duyệt gửi bản chụp lên máy chủ sau 1,5 giây ngừng gõ, lưu ở cột `doc_state`; khi vào lại phòng thì nhận về.

**30. Khi P2P chưa nối được thì gõ code có sang máy kia không?**
Có, đi vòng qua WebSocket (`room-link.js` dòng 102).

## F. Máy chấm và bảo mật

**31. Chạy code của người lạ có nguy hiểm không?**
Xem `06-may-cham.md` mục 10.

**32. Người dùng có xem được test ẩn không?**
Không. Test ẩn chỉ trả qua đường dẫn nội bộ cần khóa, và Gateway chặn đường dẫn đó từ bên ngoài.

**33. Mật khẩu lưu thế nào? JWT là gì?**
Xem `07-bao-mat.md` mục 8.

**34. Ứng viên có tự tạo phòng hay xem điểm của mình được không?**
Không. Tạo phòng cần vai trò người phỏng vấn (trả 403 nếu sai). Điểm và nhận xét chỉ được đưa vào dữ liệu gửi cho chủ phòng (`room/db.mjs`, hàm `view`).

**35. HTTPS của em ở đâu?**
Ở Gateway, file `services/gateway/secure.mjs` dòng 20: em dùng module `https` của Node với khóa và chứng chỉ do em tự tạo bằng `services/tls/make-cert.mjs` (một CA riêng ký chứng chỉ máy chủ). Cổng HTTP 8080 chỉ còn chuyển hướng sang HTTPS. Xem `11-https.md`.

**35b. Bắt tay TLS diễn ra thế nào?**
Trình duyệt gửi ClientHello kèm khóa tạm; máy chủ trả ServerHello kèm khóa tạm của nó, chứng chỉ và chữ ký; hai bên tính ra cùng một khóa chung rồi mã hóa mọi dữ liệu. TLS 1.3 chỉ cần một lượt đi về. Kết nối của em đo được là TLSv1.3 với bộ mật mã TLS_AES_256_GCM_SHA384. Xem `11-https.md` mục 4.

**35c. Vì sao trình duyệt báo "không an toàn" với trang của em?**
Vì chứng chỉ do CA em tự tạo ký, mà CA đó chưa nằm trong danh sách máy tin. Mã hóa vẫn hoạt động đầy đủ; cài `certs/ca.crt` vào kho CA gốc của máy thì hết cảnh báo. Trang thật trên Internet dùng CA công cộng như Let's Encrypt.

**36. Vì sao bắt buộc HTTPS khi đưa lên mạng?**
Trình duyệt chỉ cho mở camera và micro trên HTTPS hoặc `localhost`. Ngoài ra kênh báo hiệu mang dấu vân tay chứng chỉ của kết nối P2P nên cần được bảo vệ.

## G. Câu hỏi "bẫy" nên chuẩn bị

**37. Tắt máy chủ thì hệ thống còn chạy không?**
Cuộc gọi đang diễn ra vẫn chạy (video và gõ code), em đã thử. Nhưng không vào phòng mới, không chạy và nộp bài được.

**38. Em đã thử qua Internet chưa?**
Trả lời đúng theo thực tế của bạn. Đến ngày 12/12/2026, các phép thử có ghi lại đều chạy trên một máy (hai trình duyệt), chưa có số liệu qua Internet hay qua TURN.

**39. Em tự viết bao nhiêu, dùng thư viện bao nhiêu?**
Tự viết: giao thức báo hiệu, Gateway, 5 dịch vụ, máy chấm, giao diện (không dùng khung giao diện nào). Dùng thư viện: Yjs (CRDT), Monaco (trình soạn code), Express, ws, pg. WebRTC là có sẵn trong trình duyệt.

**40. Điểm yếu nhất của hệ thống là gì?**
Ba điểm: chưa đo kiểm trên mạng thật với nhiều loại NAT; phòng chỉ 2 người; mức cô lập của máy chấm chưa đủ để mở cho người lạ.

**41. Nếu làm tiếp, em làm gì?**
Thử nghiệm qua Internet và thống kê tỉ lệ nối thẳng so với qua TURN; cho các dịch vụ gọi nhau bằng TLS hai chiều; thêm máy chủ SFU cho phòng nhiều người.
