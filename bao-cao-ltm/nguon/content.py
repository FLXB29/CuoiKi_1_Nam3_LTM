# Nội dung báo cáo Lập trình mạng. Ký hiệu trong chuỗi: **đậm**, *nghiêng*, `mã`, [@khoa] = trích dẫn tài liệu.
TITLE = ['SỬ DỤNG WEBRTC, WEBSOCKET VÀ JAVA RMI QUA HTTPS', 'ĐỂ XÂY DỰNG HỆ THỐNG PHỎNG VẤN LẬP TRÌNH', 'TRỰC TUYẾN CODEMEET THEO MÔ HÌNH P2P']
STUDENTS = [('LÊ THANH PHÚC', '24IT205'), ('NGUYỄN TẤN PHÁT', '24IT198'), ('VĂN KHÁNH', '24IT114')]
SIGN = ['Lê Thanh Phúc', 'Nguyễn Tấn Phát', 'Văn Khánh']
FOOTER = ''          # chữ bên trái chân trang; để trống thì chân trang chỉ còn số trang
GVHD = 'TS. LÊ TÂN'
DATE = 'Đà Nẵng, tháng 12 năm 2026'
OLD = '../../bao-cao/nguon/'          # hình và ảnh chụp màn hình dùng lại từ báo cáo đồ án cơ sở

THANKS = [
    'Lời đầu tiên, chúng em xin gửi lời cảm ơn tới các Thầy Cô giáo và các cán bộ đang công tác tại Khoa Khoa học Máy tính – Trường Đại học Công nghệ Thông tin và Truyền thông Việt - Hàn đã tạo điều kiện để chúng em học tập và hoàn thành báo cáo môn Lập trình mạng.',
    'Đặc biệt, chúng em xin bày tỏ lòng biết ơn sâu sắc tới thầy TS. LÊ TÂN, người đã trực tiếp giảng dạy, định hướng đề tài và góp ý cho nhóm trong suốt quá trình thực hiện. Những yêu cầu của thầy về mô hình ngang hàng, về HTTPS và về gọi phương thức từ xa là lý do để nhóm tìm hiểu kỹ hơn những phần này.',
    'Qua quá trình xây dựng CodeMeet, chúng em có cơ hội vận dụng kiến thức của môn học vào một bài toán cụ thể: làm sao để hai máy tính ở hai mạng khác nhau tìm thấy nhau, truyền hình ảnh, âm thanh và mã nguồn trực tiếp cho nhau, trong khi máy chủ chỉ giữ vai trò điều phối. Do thời gian và kinh nghiệm còn hạn chế, báo cáo khó tránh khỏi thiếu sót; chúng em mong nhận được ý kiến góp ý của quý Thầy Cô.',
    'Chúng em xin trân trọng cảm ơn!',
]

ABBR = [
    ('P2P', 'Peer-to-Peer', 'Mô hình mạng ngang hàng'),
    ('WebRTC', 'Web Real-Time Communication', 'Truyền thông thời gian thực trên trình duyệt'),
    ('ICE', 'Interactive Connectivity Establishment', 'Cơ chế tìm và kiểm tra đường kết nối'),
    ('STUN', 'Session Traversal Utilities for NAT', 'Cho biết địa chỉ công khai sau NAT'),
    ('TURN', 'Traversal Using Relays around NAT', 'Chuyển tiếp dữ liệu khi không nối thẳng được'),
    ('NAT', 'Network Address Translation', 'Chuyển đổi địa chỉ mạng'),
    ('SDP', 'Session Description Protocol', 'Định dạng mô tả phiên truyền thông'),
    ('UDP', 'User Datagram Protocol', 'Giao thức gói tin không kết nối'),
    ('TLS', 'Transport Layer Security', 'Giao thức bảo mật tầng giao vận'),
    ('HTTPS', 'Hypertext Transfer Protocol Secure', 'HTTP chạy trên TLS'),
    ('RMI', 'Remote Method Invocation', 'Gọi phương thức từ xa'),
    ('SOA', 'Service-Oriented Architecture', 'Kiến trúc hướng dịch vụ'),
    ('JWT', 'JSON Web Token', 'Thẻ xác thực có chữ ký'),
    ('CRDT', 'Conflict-free Replicated Data Type', 'Kiểu dữ liệu tự hội tụ khi sửa đồng thời'),
    ('CA', 'Certificate Authority', 'Nơi cấp chứng chỉ số'),
]

REFS = {
    'kurose': 'J. F. Kurose and K. W. Ross, *Computer Networking: A Top-Down Approach*, 8th ed. Hoboken, NJ, USA: Pearson, 2021.',
    'w3c': 'C. Jennings, H. Boström, and J.-I. Bruaroey, Eds., “WebRTC 1.0: Real-Time Communication Between Browsers,” World Wide Web Consortium (W3C), W3C Recommendation, Jan. 2021.',
    'rfc8445': 'A. Keränen, C. Holmberg, and J. Rosenberg, “Interactive Connectivity Establishment (ICE): A Protocol for Network Address Translator (NAT) Traversal,” Internet Engineering Task Force, RFC 8445, Jul. 2018.',
    'rfc8656': 'T. Reddy, A. Johnston, P. Matthews, and J. Rosenberg, “Traversal Using Relays around NAT (TURN): Relay Extensions to Session Traversal Utilities for NAT (STUN),” Internet Engineering Task Force, RFC 8656, Feb. 2020.',
    'rfc6455': 'I. Fette and A. Melnikov, “The WebSocket Protocol,” Internet Engineering Task Force, RFC 6455, Dec. 2011.',
    'rfc8446': 'E. Rescorla, “The Transport Layer Security (TLS) Protocol Version 1.3,” Internet Engineering Task Force, RFC 8446, Aug. 2018.',
    'tanenbaum': 'M. van Steen and A. S. Tanenbaum, *Distributed Systems*, 3rd ed. Maarten van Steen, 2017.',
    'rmi': 'Oracle, *Java Remote Method Invocation Specification*, Java SE 21. Redwood Shores, CA, USA: Oracle Corporation, 2023.',
    'erl': 'T. Erl, *Service-Oriented Architecture: Concepts, Technology, and Design*. Upper Saddle River, NJ, USA: Prentice Hall, 2005.',
    'shapiro': 'M. Shapiro, N. Preguiça, C. Baquero, and M. Zawirski, “Conflict-free replicated data types,” in *Stabilization, Safety, and Security of Distributed Systems (SSS 2011)*, Lecture Notes in Computer Science, vol. 6976. Berlin, Germany: Springer, 2011, pp. 386–400.',
}

CODE_STUB = '''
// HttpsStub.java (rút gọn): chạy mỗi khi bên gọi dùng một phương thức của stub
public Object invoke(Object proxy, Method method, Object[] args) throws Throwable {
    // 1. Gói lời gọi (tên đối tượng, tên phương thức, tham số) thành dãy byte
    byte[] body = Wire.toBytes(new Invocation(objectName, method.getName(), args));
    // 2. Gửi bằng HTTPS POST tới https://<gateway>/api/rmi, kèm khoá dùng chung
    HttpRequest request = HttpRequest.newBuilder(URI.create(url))
            .header("X-Rmi-Key", key)
            .POST(HttpRequest.BodyPublishers.ofByteArray(body)).build();
    HttpResponse<byte[]> response =
            http.send(request, HttpResponse.BodyHandlers.ofByteArray());
    if (response.statusCode() != 200)
        throw new RemoteException("Máy chấm con trả về mã HTTP " + response.statusCode());
    // 3. Mở gói phản hồi: kết quả của phương thức, hoặc ngoại lệ ném ra ở máy kia
    Reply reply = (Reply) Wire.fromBytes(response.body());   // phần trả kết quả lược bớt
}
'''

B = []
def h1(t): B.append(('h1', t))
def h2(t): B.append(('h2', t))
def h3(t): B.append(('h3', t))
def p(t): B.append(('p', t))
def ul(*items): B.append(('ul', list(items)))
def fig(src, cap, **k): B.append(('fig', src, cap, k))
def tbl(cap, widths, rows): B.append(('tbl', cap, widths, rows))
def code(t): B.append(('code', t))

# ============================== MỞ ĐẦU ==============================
h1('MỞ ĐẦU')
h2('1. Giới thiệu đề tài')
p('Phỏng vấn lập trình trực tuyến cần ba thứ diễn ra cùng lúc: hai người nhìn và nghe thấy nhau, cùng soạn một đoạn mã, và chạy thử đoạn mã đó với bộ test. Các nền tảng phổ biến thường đưa toàn bộ hình ảnh, âm thanh và nội dung soạn thảo đi vòng qua máy chủ của nhà cung cấp. Cách làm này dễ triển khai nhưng làm tăng độ trễ, tốn băng thông máy chủ và khiến buổi phỏng vấn dừng hẳn khi máy chủ gặp sự cố.')
p('Đề tài xây dựng **CodeMeet**, một hệ thống phỏng vấn lập trình trong đó dữ liệu thời gian thực đi thẳng giữa hai trình duyệt theo mô hình ngang hàng (P2P) trên UDP, còn máy chủ chỉ làm ba việc: xác thực, giới thiệu hai bên với nhau và chấm bài. Đây cũng là dịp để nhóm cài đặt các kỹ thuật trọng tâm của môn Lập trình mạng: socket và WebSocket, vượt NAT, HTTPS với TLS, và gọi phương thức từ xa (RMI).')
h2('2. Hướng giải quyết')
p('Nhóm dùng WebRTC để thiết lập đường truyền trực tiếp giữa hai trình duyệt, dùng WebSocket làm kênh báo hiệu, và tổ chức phía máy chủ thành năm dịch vụ nhỏ theo kiến trúc hướng dịch vụ (SOA) đứng sau một cổng API tự viết. Toàn bộ lưu lượng giữa trình duyệt và máy chủ đi qua HTTPS. Phần chấm bài có thể giao cho một máy chấm viết bằng Java, được gọi theo kiểu RMI nhưng vận chuyển trong đường hầm HTTPS thay cho giao thức gốc của RMI.')
h2('3. Mục tiêu của đề tài')
ul('Hai người ở hai mạng khác nhau gọi video, nói chuyện, chia sẻ màn hình và soạn chung một tệp mã nguồn theo thời gian thực qua kết nối P2P.',
   'Buổi phỏng vấn vẫn tiếp tục khi máy chủ ngừng hoạt động giữa chừng.',
   'Mọi kết nối tới máy chủ đều được mã hoá bằng TLS; nhóm tự cấp và tự quản lý chứng chỉ.',
   'Máy chấm từ xa được gọi như một đối tượng cục bộ thông qua stub và skeleton tự cài đặt, đi qua HTTPS.',
   'Mã nguồn chia nhỏ, có chú thích, đủ đơn giản để từng thành viên giải thích được phần mình phụ trách.')
h2('4. Kế hoạch thực hiện')
tbl('Kế hoạch thực hiện đề tài', [2500, 6500], [
    ['Giai đoạn', 'Nội dung'],
    ['Khảo sát', 'Tìm hiểu WebRTC, ICE, STUN, TURN; xác định chức năng và phạm vi của hệ thống.'],
    ['Xây dựng nền kết nối', 'Dựng năm dịch vụ và cổng API, kênh báo hiệu WebSocket, kết nối P2P giữa hai trình duyệt.'],
    ['Chức năng phỏng vấn', 'Gọi video, chia sẻ màn hình, soạn mã chung bằng CRDT, ngân hàng đề và máy chấm tự động.'],
    ['HTTPS và RMI', 'Tự cấp chứng chỉ, bật HTTPS ở cổng API; viết máy chấm Java và đường hầm RMI qua HTTPS.'],
    ['Kiểm thử và báo cáo', 'Thử trên hai mạng khác nhau, thử ép đi qua TURN, thử tắt máy chủ; viết báo cáo.'],
])
h2('5. Bố cục báo cáo')
p('Chương 1 trình bày các mô hình mạng và giao thức mà hệ thống dựa vào. Chương 2 phân tích yêu cầu và mô tả thiết kế, tập trung vào kết nối ngang hàng, HTTPS và RMI qua HTTPS. Chương 3 trình bày việc triển khai và kết quả kiểm thử. Phần cuối nêu kết quả, hạn chế và hướng phát triển.')

# ============================== CHƯƠNG 1 ==============================
h1('CHƯƠNG 1 - CƠ SỞ LÝ THUYẾT')
h2('1.1 Mô hình khách – chủ và mô hình ngang hàng')
p('Trong mô hình khách – chủ, máy chủ luôn bật, có địa chỉ cố định và phục vụ yêu cầu của nhiều máy khách; các máy khách không trao đổi trực tiếp với nhau. Trong mô hình ngang hàng, các máy đầu cuối tự trao đổi dữ liệu với nhau và hầu như không phụ thuộc vào máy chủ [@kurose]. CodeMeet thuộc dạng **ngang hàng lai**: máy chủ vẫn cần ở giai đoạn đầu để xác thực và giới thiệu hai bên, nhưng sau khi kết nối đã thông thì hình ảnh, âm thanh và mã nguồn không còn đi qua máy chủ.')
h2('1.2 WebRTC và cơ chế vượt NAT')
p('WebRTC là bộ giao diện lập trình của trình duyệt cho phép hai trang web truyền âm thanh, hình ảnh và dữ liệu tuỳ ý trực tiếp cho nhau [@w3c]. Bên dưới, WebRTC chạy trên UDP: luồng hình và tiếng được đóng gói bằng SRTP, còn kênh dữ liệu (RTCDataChannel) dùng SCTP bọc trong DTLS. Mọi luồng đều được mã hoá bắt buộc.')
p('Phần lớn máy tính nằm sau NAT nên không có địa chỉ công khai. ICE giải quyết việc này bằng cách thu thập mọi địa chỉ có thể dùng (gọi là ứng viên), gửi cho bên kia rồi thử từng cặp cho tới khi tìm được cặp thông [@rfc8445]. Có ba loại ứng viên: *host* là địa chỉ trong mạng nội bộ; *srflx* là địa chỉ công khai do máy chủ STUN cho biết; *relay* là địa chỉ trên máy chủ TURN, dùng khi NAT không cho nối thẳng và mọi gói tin phải đi vòng qua TURN [@rfc8656]. Hình 1 minh hoạ ba đường đi này.')
fig(OLD + 'fig/f1-2.png', 'Vượt NAT bằng STUN, TURN và ICE', width_in=5.3)
p('Trước khi ICE chạy được, hai bên phải trao đổi bản mô tả phiên (SDP offer và answer) cùng danh sách ứng viên. WebRTC không quy định kênh trao đổi này; CodeMeet dùng WebSocket, giao thức giữ một kết nối TCP hai chiều lâu dài sau một lần bắt tay HTTP [@rfc6455].')
h2('1.3 HTTPS và TLS')
p('HTTPS là HTTP chạy trên một kết nối đã được TLS bảo vệ. TLS cho ba bảo đảm: nội dung được mã hoá, dữ liệu không bị sửa trên đường truyền, và máy khách biết chắc mình đang nói chuyện với đúng máy chủ nhờ chứng chỉ số do một CA ký. Ở TLS 1.3, việc bắt tay chỉ cần một lượt đi về, và chỉ các bộ mã có xác thực kèm theo mới được dùng [@rfc8446]. Với ứng dụng này HTTPS còn là điều kiện bắt buộc: trình duyệt chỉ cho phép dùng camera, micro và chia sẻ màn hình trên trang có ngữ cảnh an toàn.')
h2('1.4 Gọi phương thức từ xa và đường hầm HTTPS')
p('RMI cho phép một chương trình Java gọi phương thức của đối tượng nằm ở máy khác như thể đối tượng đó ở ngay trong chương trình. Bên gọi giữ một **stub** có cùng giao diện với đối tượng thật; stub đóng gói tên phương thức và tham số thành dãy byte rồi gửi đi. Ở máy kia, **skeleton** mở gói, gọi đối tượng thật và gửi kết quả về; một **registry** giúp tra đối tượng theo tên [@tanenbaum; @rmi]. RMI gốc dùng giao thức JRMP trên cổng TCP riêng nên thường bị tường lửa chặn và không được mã hoá. Kỹ thuật *đường hầm HTTPS* giữ nguyên cách lập trình của RMI nhưng đặt lời gọi đã tuần tự hoá vào thân một yêu cầu HTTPS POST, nhờ vậy lời gọi đi qua được cổng 443 quen thuộc và được TLS bảo vệ.')
h2('1.5 Kiến trúc hướng dịch vụ')
p('SOA chia hệ thống thành các dịch vụ độc lập, mỗi dịch vụ đảm nhận một nghiệp vụ, tự quản lý dữ liệu của mình và chỉ giao tiếp với dịch vụ khác qua giao diện mạng đã công bố [@erl]. Máy khách không gọi thẳng từng dịch vụ mà đi qua một cổng API, nơi tập trung việc định tuyến và bảo mật.')
h2('1.6 Tổng kết chương 1')
p('Chương này đã nêu những nền tảng mà hệ thống sử dụng: mô hình ngang hàng lai, WebRTC cùng ICE, STUN, TURN để hai máy sau NAT nối được với nhau, TLS để bảo vệ đường truyền tới máy chủ, RMI với đường hầm HTTPS để gọi máy chấm từ xa, và SOA để tổ chức phía máy chủ.')

# ============================== CHƯƠNG 2 ==============================
h1('CHƯƠNG 2 - PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG')
h2('2.1 Phân tích yêu cầu')
p('Hệ thống có hai tác nhân chính. **Người phỏng vấn** quản lý ngân hàng đề, tạo buổi phỏng vấn, theo dõi và đánh giá. **Ứng viên** vào phòng bằng đường liên kết, làm bài và nộp bài. Hai tác nhân phụ là dịch vụ đăng nhập của Google và máy chủ STUN/TURN. Bảng 2 liệt kê các yêu cầu chức năng, Hình 2 là biểu đồ ca sử dụng tổng quát.')
tbl('Yêu cầu chức năng của CodeMeet', [2400, 6600], [
    ['Nhóm chức năng', 'Mô tả'],
    ['Tài khoản', 'Đăng ký, đăng nhập bằng email và mật khẩu hoặc bằng Google; phân vai người phỏng vấn và ứng viên.'],
    ['Phòng phỏng vấn', 'Tạo phòng với mã 8 ký tự, chọn đề; sao chép đường liên kết để gửi cho ứng viên ở mạng khác.'],
    ['Kết nối ngang hàng', 'Gọi video, âm thanh, chia sẻ màn hình; xem thông số đường truyền (loại ứng viên, độ trễ, tỉ lệ mất gói).'],
    ['Soạn mã chung', 'Hai người cùng sửa một tệp, thấy con trỏ của nhau; đánh dấu dòng và nhắn tin trong phòng.'],
    ['Chấm bài', 'Chạy thử với dữ liệu tự nhập; nộp bài để chấm theo bộ test, trong đó có test ẩn.'],
    ['Kết thúc', 'Lưu mã cuối cùng, lịch sử nộp bài và nhận xét của người phỏng vấn để xem lại.'],
])
fig(OLD + 'fig/f2-1.png', 'Biểu đồ ca sử dụng tổng quát của hệ thống', width_in=4.0)
p('Về phi chức năng, hệ thống cần: dữ liệu thời gian thực không đi qua máy chủ khi nối thẳng được; mọi kết nối tới máy chủ dùng TLS 1.2 trở lên; mã do ứng viên nộp được chạy có giới hạn (5 giây mỗi test, mã nguồn tối đa 64 KB); và buổi phỏng vấn không gián đoạn khi mất kết nối tới máy chủ.')
h2('2.2 Kiến trúc hệ thống')
p('Phía máy chủ gồm năm tiến trình Node.js độc lập (Hình 3). **API Gateway** là điểm vào duy nhất, lắng nghe HTTPS ở cổng 8443, định tuyến yêu cầu theo tiền tố đường dẫn và chuyển tiếp kết nối WebSocket. Bốn dịch vụ phía sau gồm **Auth** (tài khoản, cấp JWT), **Room** (phòng và kênh báo hiệu), **Problem** (đề bài, bộ test) và **Judge** (chạy và chấm mã). Mỗi dịch vụ có schema riêng trong PostgreSQL và không đọc bảng của dịch vụ khác; khi cần dữ liệu của nhau, chúng gọi nhau bằng HTTP/JSON kèm một khoá nội bộ mà Gateway luôn xoá khỏi yêu cầu đến từ bên ngoài.')
fig('fig/arch.png', 'Kiến trúc tổng thể của CodeMeet', width_in=5.5)
tbl('Các kênh giao tiếp trong hệ thống', [2500, 2300, 4200], [
    ['Kênh', 'Giao thức', 'Dữ liệu'],
    ['Trình duyệt ↔ Gateway', 'HTTPS (TLS 1.3)', 'Đăng nhập, phòng, đề bài, nộp bài'],
    ['Trình duyệt ↔ Room', 'WebSocket trên TLS', 'Báo hiệu: SDP, ứng viên ICE, trạng thái phòng'],
    ['Trình duyệt ↔ Trình duyệt', 'WebRTC trên UDP', 'Video, âm thanh (SRTP); mã nguồn, con trỏ, tin nhắn (DataChannel)'],
    ['Trình duyệt ↔ STUN/TURN', 'STUN, TURN', 'Hỏi địa chỉ công khai; chuyển tiếp khi không nối thẳng được'],
    ['Gateway ↔ dịch vụ', 'HTTP/JSON nội bộ', 'Yêu cầu REST đã định tuyến'],
    ['Judge ↔ máy chấm Java', 'RMI qua HTTPS', 'Lời gọi `grade(job)` đã tuần tự hoá'],
])
h2('2.3 Thiết kế kết nối ngang hàng')
p('Khi ứng viên mở đường liên kết phòng, việc thiết lập kết nối diễn ra theo các bước sau:')
ul('Trình duyệt mở WebSocket tới dịch vụ Room và phải gửi JWT trong vòng 8 giây, nếu không kết nối bị đóng. Room kiểm tra thẻ, kiểm tra phòng còn mở rồi báo cho người đã có mặt trong phòng.',
   'Trình duyệt lấy danh sách máy chủ STUN/TURN từ `/api/ice` và tạo `RTCPeerConnection`. Người vào trước tạo SDP offer, người vào sau trả lời bằng SDP answer; Room chỉ chuyển tiếp nguyên vẹn, không đọc nội dung.',
   'Mỗi bên gửi dần các ứng viên ICE của mình cho bên kia qua WebSocket. ICE thử từng cặp bằng gói STUN trên UDP và chọn cặp thông tốt nhất, ưu tiên đường nối thẳng trước đường qua TURN.',
   'Sau bắt tay DTLS, video và âm thanh chạy bằng SRTP; kênh dữ liệu mở với cùng số hiệu ở hai bên (`negotiated: true, id: 0`) để không bên nào phải chờ bên kia tạo trước.')
p('Nội dung soạn thảo được biểu diễn bằng CRDT, nên hai người gõ cùng lúc vẫn hội tụ về một kết quả mà không cần máy chủ phân xử [@shapiro]. Các thay đổi đi qua kênh dữ liệu P2P; chỉ khi kênh này chưa mở, chúng mới tạm đi vòng qua WebSocket. Kênh báo hiệu tự nối lại với thời gian chờ tăng dần 1, 2, 4, 8 giây.')
h2('2.4 Thiết kế HTTPS tại Gateway')
p('TLS được kết thúc tại Gateway: trình duyệt bắt tay TLS với Gateway, còn từ Gateway vào các dịch vụ là HTTP trên giao diện nội bộ của cùng máy. Nhóm tự dựng một CA riêng (hạn 10 năm) và dùng CA này ký chứng chỉ máy chủ (hạn 1 năm); chứng chỉ ghi sẵn tên `localhost` và các địa chỉ IP trong mạng LAN của máy để máy khác trong mạng truy cập không bị báo sai tên. Gateway chỉ chấp nhận TLS 1.2 trở lên, gắn tiêu đề HSTS vào mọi phản hồi, và mở thêm cổng 8080 chỉ để trả lời mã 301 chuyển hướng sang HTTPS. Đường dẫn `/api/tls-info` cho biết phiên bản TLS và bộ mã của kết nối hiện tại.')
h2('2.5 Thiết kế RMI qua HTTPS')
p('Việc chấm bài được tách thành một **máy chấm con** viết bằng Java, có thể đặt ở máy khác. Hai bên dùng chung giao diện từ xa `Grader`, kế thừa `java.rmi.Remote`, với phương thức `grade(GradeJob)` khai báo `throws RemoteException` đúng quy ước của RMI. Thay cho JRMP, nhóm tự cài đặt lớp vận chuyển (Hình 4):')
ul('**Stub** (`HttpsStub`) là một đối tượng do `java.lang.reflect.Proxy` sinh ra lúc chạy. Mỗi lời gọi được gói thành đối tượng `Invocation`, tuần tự hoá và gửi bằng HTTPS POST tới `/api/rmi`; stub chỉ tin chứng chỉ do CA của dự án ký.',
   '**Skeleton và registry** (`TunnelServer`) chỉ lắng nghe trên `127.0.0.1:4005`, nên mọi lời gọi từ ngoài buộc phải đi qua Gateway. Nó tra đối tượng theo tên đã `bind`, gọi phương thức thật rồi trả về đối tượng `Reply` chứa kết quả hoặc ngoại lệ.',
   '**An toàn khi giải tuần tự**: skeleton kiểm tra khoá trong tiêu đề `X-Rmi-Key` trước khi đọc thân yêu cầu, và chỉ cho phép giải tuần tự các lớp nằm trong một danh sách cho phép (`ObjectInputFilter`).')
fig('fig/rmi.png', 'Đường đi của một lời gọi RMI qua đường hầm HTTPS', width_in=5.8)
h2('2.6 Tổng kết chương 2')
p('Thiết kế tách rõ hai mặt phẳng: mặt phẳng điều khiển đi qua máy chủ bằng HTTPS và WebSocket, mặt phẳng dữ liệu đi thẳng giữa hai trình duyệt bằng WebRTC. Phía máy chủ theo SOA với một cổng API kết thúc TLS, và máy chấm được gọi từ xa theo kiểu RMI trong đường hầm HTTPS.')

# ============================== CHƯƠNG 3 ==============================
h1('CHƯƠNG 3 - TRIỂN KHAI VÀ KIỂM THỬ')
h2('3.1 Môi trường và công cụ')
p('Phía máy chủ viết bằng Node.js; cổng API dùng trực tiếp các mô-đun `https`, `http` và `net` của Node.js chứ không dùng phần mềm proxy có sẵn. Dữ liệu lưu trong PostgreSQL. Giao diện là ứng dụng web một trang, dùng trình soạn thảo Monaco và thư viện Yjs cho CRDT. Máy chấm con và lớp RMI gồm 16 tệp Java chạy trên Java 21. Máy chủ TURN dùng gói miễn phí Open Relay của Metered. Giao diện có nút tạo đường liên kết công khai bằng cloudflared để người ở mạng khác vào được.')
h2('3.2 Cài đặt các kỹ thuật mạng chính')
p('Kết nối ngang hàng nằm trong `web/src/rtc/`, kênh báo hiệu trong `services/room/`, HTTPS trong `services/gateway/secure.mjs` và `services/tls/`. Đoạn mã dưới đây là phần lõi của stub: toàn bộ việc gọi từ xa thu về một yêu cầu HTTPS POST, còn nơi gọi chỉ thấy một lời gọi `grader.grade(job)` bình thường.')
code(CODE_STUB)
h2('3.3 Giao diện phòng phỏng vấn')
p('Hình 5 là phòng phỏng vấn khi ứng viên vừa nộp bài: bên trái là đề bài, ở giữa là trình soạn thảo dùng chung và kết quả chấm từng test, bên phải là video của hai người. Bảng thông số trong phòng cho biết kết nối đang nối thẳng hay đi qua TURN.')
fig(OLD + 'shots/07-room-submit.png', 'Phòng phỏng vấn: soạn mã chung, video và kết quả chấm', width_in=4.1, border=True)
h2('3.4 Kết quả kiểm thử')
p('Nhóm kiểm thử từng kỹ thuật bằng thao tác thật trên hệ thống đang chạy. Bảng 4 tóm tắt các phép thử và kết quả quan sát được.')
tbl('Kết quả kiểm thử các kỹ thuật mạng', [1900, 3100, 4000], [
    ['Nội dung', 'Cách thử', 'Kết quả'],
    ['HTTPS', 'Gọi `/api/tls-info`; truy cập bằng HTTP; ép dùng TLS 1.1', 'TLS 1.3, bộ mã TLS_AES_256_GCM_SHA384; nhận mã 301 sang HTTPS; TLS 1.1 bị từ chối'],
    ['P2P trong cùng mạng', 'Hai trình duyệt vào cùng phòng', 'Nối thẳng trên UDP, cặp ứng viên host – host'],
    ['P2P khác mạng', 'Hai máy ở hai nhà, vào phòng bằng đường liên kết công khai, dùng 10 phút', 'Mọi chức năng chạy bình thường; lưu lượng qua TURN chỉ khoảng 1 MB, tức dữ liệu đi thẳng'],
    ['Ép đi qua TURN', 'Chỉ cho phép ứng viên relay', 'Kết nối relay – relay trên UDP, độ trễ khứ hồi 77 ms, 640×480 ở 19 hình/giây, không mất gói'],
    ['Tắt máy chủ giữa buổi', 'Dừng cả năm dịch vụ khi đang gọi', 'Video tiếp tục, mã gõ sau đó vẫn tới bên kia; giao diện báo mất kết nối máy chủ'],
    ['RMI qua HTTPS', 'Nộp bài Python, JavaScript, Java; gọi `/api/rmi` thiếu khoá', 'Đạt 5/5 test, 2–3 giây mỗi lần nộp; thiếu hoặc sai khoá nhận mã 403'],
])
h2('3.5 Tổng kết chương 3')
p('Các kỹ thuật đã thiết kế đều chạy được trên hệ thống thật. Buổi phỏng vấn giữa hai mạng khác nhau gần như không dùng tới TURN và không gián đoạn khi máy chủ dừng, đúng với tính chất của mô hình ngang hàng.')

# ============================== KẾT LUẬN ==============================
h1('KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN')
h2('1. Kết quả đạt được')
p('Nhóm đã xây dựng được hệ thống phỏng vấn lập trình trực tuyến hoạt động đầy đủ: gọi video, chia sẻ màn hình và soạn mã chung qua kết nối P2P trên UDP; máy chủ tổ chức theo SOA với năm dịch vụ sau một cổng API tự viết; toàn bộ đường truyền tới máy chủ dùng HTTPS với chứng chỉ do nhóm tự cấp; máy chấm Java được gọi từ xa theo kiểu RMI trong đường hầm HTTPS, có stub, skeleton và registry tự cài đặt. Qua đó nhóm hiểu rõ hơn cách hai máy sau NAT tìm thấy nhau và vai trò của từng giao thức trong quá trình đó.')
h2('2. Hạn chế')
ul('Hệ thống là ngang hàng lai: vẫn cần máy chủ để xác thực, báo hiệu và chấm bài; mỗi phòng chỉ hỗ trợ hai người.',
   'Chứng chỉ do CA riêng ký nên trình duyệt chỉ tin sau khi cài CA vào máy; máy chủ TURN phụ thuộc vào gói miễn phí của bên thứ ba.',
   'Lớp RMI tự cài đặt chưa có gọi ngược (callback) và thu gom rác phân tán như RMI gốc; trên máy thử nghiệm, máy chấm Java chưa chạy được bài C++ do chính sách của hệ điều hành chặn tệp thực thi vừa biên dịch.',
   'Mã của ứng viên mới được giới hạn thời gian và dung lượng, chưa chạy trong môi trường cách ly hoàn toàn.')
h2('3. Hướng phát triển')
p('Nhóm dự định mở rộng phòng cho nhiều người theo mô hình lưới hoặc qua máy chủ chuyển tiếp chọn lọc; chạy mã của ứng viên trong container; bổ sung callback cho lớp RMI để máy chấm báo tiến độ từng test về máy gọi; và triển khai lên máy chủ có tên miền với chứng chỉ do CA công cộng cấp.')

h1('TÀI LIỆU THAM KHẢO')
B.append(('refs',))
