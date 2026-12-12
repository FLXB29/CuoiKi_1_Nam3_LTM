# Nội dung báo cáo. Ký hiệu trong chuỗi: **đậm**, *nghiêng*, `mã`, [@khoa] = trích dẫn tài liệu.
TITLE = 'SỬ DỤNG GIAO THỨC UDP VÀ MÔ HÌNH P2P ĐỂ XÂY DỰNG ỨNG DỤNG DESKTOP PHỎNG VẤN LẬP TRÌNH TRỰC TUYẾN'
TITLE_HEADER = 'Sử dụng giao thức UDP và mô hình P2P để xây dựng ứng dụng desktop phỏng vấn lập trình trực tuyến'
GVHD = 'ThS. NGUYỄN THANH CẨM'
DATE_COVER = 'Đà Nẵng, tháng 11 năm 2026'

THANKS = [
    'Không có sự thành công nào đạt được mà không có sự đồng hành, hỗ trợ và giúp đỡ, dù trực tiếp hay gián tiếp, từ những người xung quanh. Để hoàn thành đồ án này, chúng em đã nhận được sự quan tâm, hướng dẫn và giúp đỡ tận tình từ các thầy cô thuộc Khoa Khoa học Máy tính, Trường Đại học Công nghệ Thông tin và Truyền thông Việt – Hàn. Chúng em xin bày tỏ lòng biết ơn chân thành đến quý thầy cô đã truyền đạt cho chúng em những kiến thức chuyên môn quý báu, đồng thời tạo điều kiện thuận lợi để chúng em thực hiện và hoàn thành đồ án. Đặc biệt, chúng em xin chân thành cảm ơn ThS. Nguyễn Thanh Cẩm, người đã trực tiếp hướng dẫn, định hướng đề tài và góp ý cho chúng em trong suốt quá trình thực hiện.',
    'Mặc dù đã rất cố gắng nhưng do giới hạn về thời gian và kinh nghiệm nên đề tài khó tránh khỏi những thiếu sót. Chúng em rất mong nhận được sự thông cảm và những ý kiến đóng góp của thầy cô và các bạn để đề tài được hoàn thiện hơn.',
]

ABBR = [
    ('API', 'Application Programming Interface'),
    ('CRDT', 'Conflict-free Replicated Data Type'),
    ('DTLS', 'Datagram Transport Layer Security'),
    ('HTTP', 'Hypertext Transfer Protocol'),
    ('ICE', 'Interactive Connectivity Establishment'),
    ('JWT', 'JSON Web Token'),
    ('NAT', 'Network Address Translation'),
    ('P2P', 'Peer-to-Peer (mạng ngang hàng)'),
    ('REST', 'Representational State Transfer'),
    ('RTT', 'Round-Trip Time (độ trễ khứ hồi)'),
    ('SCTP', 'Stream Control Transmission Protocol'),
    ('SDP', 'Session Description Protocol'),
    ('SOA', 'Service-Oriented Architecture'),
    ('SRTP', 'Secure Real-time Transport Protocol'),
    ('STUN', 'Session Traversal Utilities for NAT'),
    ('TCP', 'Transmission Control Protocol'),
    ('TURN', 'Traversal Using Relays around NAT'),
    ('UDP', 'User Datagram Protocol'),
    ('WebRTC', 'Web Real-Time Communication'),
]

REFS = {
    'kurose': 'J. F. Kurose and K. W. Ross, *Computer Networking: A Top-Down Approach*, 8th ed. Hoboken, NJ, USA: Pearson, 2021.',
    'tanenbaum': 'A. S. Tanenbaum, N. Feamster, and D. J. Wetherall, *Computer Networks*, 6th ed. Harlow, U.K.: Pearson, 2021.',
    'stevens': 'W. R. Stevens, B. Fenner, and A. M. Rudoff, *UNIX Network Programming, Volume 1: The Sockets Networking API*, 3rd ed. Boston, MA, USA: Addison-Wesley, 2004.',
    'rfc768': 'J. Postel, “User Datagram Protocol,” Internet Engineering Task Force, RFC 768, Aug. 1980.',
    'schollmeier': 'R. Schollmeier, “A definition of peer-to-peer networking for the classification of peer-to-peer architectures and applications,” in *Proc. 1st Int. Conf. Peer-to-Peer Computing*, Linköping, Sweden, 2001, pp. 101–102.',
    'steinmetz': 'R. Steinmetz and K. Wehrle, Eds., *Peer-to-Peer Systems and Applications* (Lecture Notes in Computer Science, vol. 3485). Berlin, Germany: Springer, 2005.',
    'ford': 'B. Ford, P. Srisuresh, and D. Kegel, “Peer-to-peer communication across network address translators,” in *Proc. USENIX Annual Technical Conf.*, Anaheim, CA, USA, 2005, pp. 179–192.',
    'rfc8489': 'M. Petit-Huguenin, G. Salgueiro, J. Rosenberg, D. Wing, R. Mahy, and P. Matthews, “Session Traversal Utilities for NAT (STUN),” Internet Engineering Task Force, RFC 8489, Feb. 2020.',
    'rfc8656': 'T. Reddy, A. Johnston, P. Matthews, and J. Rosenberg, “Traversal Using Relays around NAT (TURN): Relay extensions to Session Traversal Utilities for NAT (STUN),” Internet Engineering Task Force, RFC 8656, Feb. 2020.',
    'rfc8445': 'A. Keränen, C. Holmberg, and J. Rosenberg, “Interactive Connectivity Establishment (ICE): A protocol for Network Address Translator (NAT) traversal,” Internet Engineering Task Force, RFC 8445, Jul. 2018.',
    'rfc8825': 'H. Alvestrand, “Overview: Real-time protocols for browser-based applications,” Internet Engineering Task Force, RFC 8825, Jan. 2021.',
    'w3c': 'C. Jennings, H. Boström, and J.-I. Bruaroey, Eds., “WebRTC 1.0: Real-time communication between browsers,” World Wide Web Consortium (W3C), W3C Recommendation, Jan. 2021.',
    'loreto': 'S. Loreto and S. P. Romano, *Real-Time Communication with WebRTC: Peer-to-Peer in the Browser*. Sebastopol, CA, USA: O’Reilly Media, 2014.',
    'grigorik': 'I. Grigorik, *High Performance Browser Networking*. Sebastopol, CA, USA: O’Reilly Media, 2013.',
    'rfc3711': 'M. Baugher, D. McGrew, M. Naslund, E. Carrara, and K. Norrman, “The Secure Real-time Transport Protocol (SRTP),” Internet Engineering Task Force, RFC 3711, Mar. 2004.',
    'rfc6347': 'E. Rescorla and N. Modadugu, “Datagram Transport Layer Security version 1.2,” Internet Engineering Task Force, RFC 6347, Jan. 2012.',
    'rfc8866': 'A. Begen, P. Kyzivat, C. Perkins, and M. Handley, “SDP: Session Description Protocol,” Internet Engineering Task Force, RFC 8866, Jan. 2021.',
    'rfc8831': 'R. Jesup, S. Loreto, and M. Tüxen, “WebRTC data channels,” Internet Engineering Task Force, RFC 8831, Jan. 2021.',
    'rfc4960': 'R. Stewart, Ed., “Stream Control Transmission Protocol,” Internet Engineering Task Force, RFC 4960, Sep. 2007.',
    'rfc6455': 'I. Fette and A. Melnikov, “The WebSocket Protocol,” Internet Engineering Task Force, RFC 6455, Dec. 2011.',
    'erl': 'T. Erl, *Service-Oriented Architecture: Concepts, Technology, and Design*. Upper Saddle River, NJ, USA: Prentice Hall, 2005.',
    'newman': 'S. Newman, *Building Microservices: Designing Fine-Grained Systems*, 2nd ed. Sebastopol, CA, USA: O’Reilly Media, 2021.',
    'richardson': 'C. Richardson, *Microservices Patterns: With Examples in Java*. Shelter Island, NY, USA: Manning, 2018.',
    'shapiro': 'M. Shapiro, N. Preguiça, C. Baquero, and M. Zawirski, “Conflict-free replicated data types,” in *Stabilization, Safety, and Security of Distributed Systems (SSS 2011)*, Lecture Notes in Computer Science, vol. 6976. Berlin, Germany: Springer, 2011, pp. 386–400.',
    'nicolaescu': 'P. Nicolaescu, K. Jahns, M. Derntl, and R. Klamma, “Near real-time peer-to-peer shared editing on extensible data types,” in *Proc. 19th Int. Conf. Supporting Group Work (GROUP ’16)*, Sanibel Island, FL, USA: ACM, 2016, pp. 39–49.',
    'kleppmann': 'M. Kleppmann, *Designing Data-Intensive Applications*. Sebastopol, CA, USA: O’Reilly Media, 2017.',
    'rfc7519': 'M. Jones, J. Bradley, and N. Sakimura, “JSON Web Token (JWT),” Internet Engineering Task Force, RFC 7519, May 2015.',
    'provos': 'N. Provos and D. Mazières, “A future-adaptable password scheme,” in *Proc. USENIX Annual Technical Conf. (FREENIX Track)*, Monterey, CA, USA, 1999, pp. 81–91.',
    'oidc': 'N. Sakimura, J. Bradley, M. Jones, B. de Medeiros, and C. Mortimore, “OpenID Connect Core 1.0,” OpenID Foundation, Final Specification, Nov. 2014.',
    'tilkov': 'S. Tilkov and S. Vinoski, “Node.js: Using JavaScript to build high-performance network programs,” *IEEE Internet Computing*, vol. 14, no. 6, pp. 80–83, Nov.–Dec. 2010.',
    'stonebraker': 'M. Stonebraker and L. A. Rowe, “The design of POSTGRES,” in *Proc. ACM SIGMOD Int. Conf. Management of Data*, Washington, DC, USA, 1986, pp. 340–355.',
    'merkel': 'D. Merkel, “Docker: Lightweight Linux containers for consistent development and deployment,” *Linux Journal*, vol. 2014, no. 239, Mar. 2014.',
    'fowler': 'M. Fowler, *UML Distilled: A Brief Guide to the Standard Object Modeling Language*, 3rd ed. Boston, MA, USA: Addison-Wesley, 2003.',
}

SHOT = {'border': True}
SHOTT = {'border': True, 'trim': True}

CODE_PEER = '''
// web/src/rtc/peer.js (rút gọn)
this.pc = new RTCPeerConnection({ iceServers });        // danh sách STUN/TURN lấy từ /api/ice

// Kênh dữ liệu: hai bên cùng tự tạo với cùng số hiệu, không cần ai mở trước.
this.channel = this.pc.createDataChannel('collab', { negotiated: true, id: 0 });
this.channel.binaryType = 'arraybuffer';

if (initiator) {                                        // người có mặt trong phòng trước
  this.audioLine = this.pc.addTransceiver('audio', { direction: 'sendrecv' });
  this.videoLine = this.pc.addTransceiver('video', { direction: 'sendrecv' });
}

// Trình duyệt tìm được một địa chỉ (ICE candidate): gửi cho bên kia qua WebSocket.
pc.onicecandidate = (event) => {
  if (event.candidate) this.sendSignal({ candidate: event.candidate });
};

// Bên khởi tạo soạn lời mời (SDP offer) và gửi đi.
pc.onnegotiationneeded = async () => {
  if (!this.initiator) return;
  await pc.setLocalDescription();
  this.sendSignal({ description: pc.localDescription });
};

// Đường truyền hỏng (đổi mạng, NAT hết hạn): dò lại đường đi, không dựng lại cuộc gọi.
pc.onconnectionstatechange = () => {
  if (pc.connectionState === 'failed') {
    if (this.initiator) pc.restartIce();
    else this.sendSignal({ restart: true });
  }
};
'''

CODE_LINK = '''
// web/src/rtc/room-link.js (rút gọn)
// Ưu tiên kênh P2P. Kênh chưa mở (đang kết nối, hoặc mạng chặn UDP) thì gửi vòng qua máy chủ.
sendPeer(data) {
  if (this.rtc && this.rtc.send(data)) return true;     // RTCDataChannel trên UDP
  if (!this.peer) return false;
  const packed = typeof data === 'string' ? { t: data } : { b: toBase64(data) };
  return this.socket.send({ type: 'relay', data: packed });   // WebSocket trên TCP
}
'''

CODE_COLLAB = '''
// web/src/collab/collab.js (rút gọn)
const doc = new Y.Doc();
const ytext = doc.getText('code');                      // nội dung trình soạn thảo

// Tài liệu thay đổi do mình gõ: gửi bản cập nhật cho người kia,
// và hẹn lưu bản chụp lên máy chủ sau 1,5 giây ngừng gõ.
doc.on('update', (update, origin) => {
  if (origin === REMOTE) return;                        // thay đổi đến từ người kia: không gửi ngược lại
  link.sendPeer(pack(TYPE_DOC, update));                // 1 byte loại tin + bản cập nhật Yjs
  clearTimeout(snapshotTimer);
  snapshotTimer = setTimeout(sendSnapshot, 1500);
});

// Nhận một gói nhị phân từ người kia.
handlePeerData(bytes) {
  const payload = bytes.subarray(1);
  if (bytes[0] === TYPE_DOC) Y.applyUpdate(doc, payload, REMOTE);
  else if (bytes[0] === TYPE_AWARENESS) applyAwarenessUpdate(awareness, payload, REMOTE);
}
'''

CODE_SIGNAL = '''
// services/room/signaling.mjs (rút gọn)
function handleMessage(ws, msg) {
  const user = ws.ctx.user;
  const code = ws.ctx.code;
  if (msg.type === 'signal' || msg.type === 'relay') {
    // signal: gói báo hiệu WebRTC (SDP, ICE candidate).
    // relay : dữ liệu code gửi vòng qua máy chủ khi kênh P2P chưa mở.
    // Cả hai đều chỉ cần chuyển nguyên vẹn cho người còn lại.
    broadcast(code, { type: msg.type, from: user.id, data: msg.data }, user.id);
  } else if (msg.type === 'snapshot') {
    saveSnapshot(code, msg);
  }
}
'''

CODE_PROXY = '''
// services/gateway/proxy.mjs (rút gọn)
export function proxyUpgrade(req, socket, head, targetUrl) {
  const target = new URL(targetUrl);
  const upstream = net.connect(Number(target.port), target.hostname, () => {
    // Dựng lại dòng yêu cầu và các header đúng như trình duyệt đã gửi.
    let text = `${req.method} ${req.url} HTTP/${req.httpVersion}\\r\\n`;
    for (let i = 0; i < req.rawHeaders.length; i += 2) {
      text = text + `${req.rawHeaders[i]}: ${req.rawHeaders[i + 1]}\\r\\n`;
    }
    upstream.write(text + '\\r\\n');
    upstream.pipe(socket);      // từ đây gateway chỉ chuyển byte qua lại giữa hai socket TCP
    socket.pipe(upstream);
  });
}
'''

B = []
def h1(t): B.append(('h1', t))
def h1x(t): B.append(('h1x', t))
def h2(t): B.append(('h2', t))
def h3(t): B.append(('h3', t))
def hb(t): B.append(('hb', t))
def p(t): B.append(('p', t))
def ul(*items): B.append(('ul', list(items)))
def fig(src, cap, **k): B.append(('fig', src, cap, k))
def tbl(cap, widths, rows): B.append(('tbl', cap, widths, rows))
def code(t): B.append(('code', t))

# =====================================================================================
h1x('GIỚI THIỆU')
hb('1. Lý do chọn đề tài')
p('Phỏng vấn kỹ thuật là khâu quan trọng trong quy trình tuyển dụng lập trình viên. Khác với phỏng vấn thông thường, người phỏng vấn không chỉ cần nghe và nhìn thấy ứng viên mà còn cần quan sát trực tiếp cách ứng viên viết code, đặt câu hỏi vào từng đoạn code cụ thể và kiểm tra ngay lời giải có chạy đúng hay không. Khi buổi phỏng vấn diễn ra từ xa, các công cụ họp trực tuyến thông dụng chỉ đáp ứng được phần gọi video và chia sẻ màn hình; việc cùng soạn thảo và chạy thử code phải dùng thêm một công cụ khác, khiến trải nghiệm bị rời rạc.')
p('Về mặt kỹ thuật, đây là một bài toán điển hình của lĩnh vực lập trình mạng: dữ liệu âm thanh, hình ảnh và từng thao tác gõ phím cần đến nơi với độ trễ thấp nhất có thể. Nếu toàn bộ dữ liệu đi vòng qua một máy chủ trung gian, độ trễ tăng lên và máy chủ phải gánh toàn bộ băng thông của mọi cuộc gọi. Mô hình mạng ngang hàng (P2P) kết hợp với giao thức UDP giải quyết cả hai vấn đề: hai máy trao đổi trực tiếp với nhau, còn UDP không bắt gói tin đến sau phải chờ gói tin bị mất được gửi lại [@kurose].')
p('Xuất phát từ nhu cầu thực tế và mong muốn vận dụng kiến thức về tầng giao vận, mô hình P2P và kiến trúc hướng dịch vụ vào một sản phẩm hoàn chỉnh, nhóm chọn đề tài “Sử dụng giao thức UDP và mô hình P2P để xây dựng ứng dụng desktop phỏng vấn lập trình trực tuyến”. Sản phẩm của đề tài được đặt tên là **CodeMeet**.')
hb('2. Mục tiêu của đề tài')
ul('Xây dựng ứng dụng phỏng vấn lập trình cho hai người (người phỏng vấn và ứng viên) chạy trên máy tính để bàn và máy tính xách tay, gồm: gọi video và âm thanh, cùng soạn code theo thời gian thực, đánh dấu đoạn code để hỏi, nhắn tin, chạy thử và chấm bài tự động.',
   'Truyền video, âm thanh và dữ liệu soạn thảo trực tiếp giữa hai máy theo mô hình P2P trên giao thức UDP; máy chủ chỉ đóng vai trò giúp hai bên tìm thấy nhau.',
   'Tổ chức phần máy chủ theo kiến trúc hướng dịch vụ (SOA): mỗi dịch vụ là một tiến trình độc lập, có dữ liệu riêng và chỉ giao tiếp với nhau qua mạng.',
   'Có cơ chế quan sát đường truyền (loại kết nối, giao thức, độ trễ, tỉ lệ mất gói) để kiểm chứng rằng dữ liệu thực sự đi theo đường P2P trên UDP.',
   'Bảo đảm các yêu cầu an toàn cơ bản: xác thực người dùng, phân quyền theo vai trò, cô lập code do người dùng gửi lên.')
hb('3. Đối tượng và phạm vi nghiên cứu')
p('Đối tượng nghiên cứu của đề tài là giao thức UDP và các giao thức thời gian thực xây dựng trên UDP (ICE, STUN, TURN, DTLS, SRTP, SCTP), mô hình mạng ngang hàng, kỹ thuật vượt NAT, kiến trúc hướng dịch vụ và kiểu dữ liệu sao chép không xung đột (CRDT) dùng cho soạn thảo cộng tác.')
p('Về phạm vi, mỗi phòng phỏng vấn gồm đúng hai người nên chỉ cần một kết nối ngang hàng. Ứng dụng hướng tới người dùng máy tính để bàn và máy tính xách tay; giao diện chạy trong trình duyệt hiện đại (Google Chrome, Microsoft Edge, Brave) nên không cần cài đặt thêm phần mềm, đồng thời tận dụng được ngăn xếp giao thức thời gian thực WebRTC có sẵn trong trình duyệt. Máy chấm hỗ trợ bốn ngôn ngữ: JavaScript, Python, C++ và Java.')
hb('4. Phương pháp thực hiện')
ul('Nghiên cứu lý thuyết từ giáo trình mạng máy tính và các tài liệu chuẩn (RFC) của IETF, khuyến nghị của W3C về các giao thức liên quan.',
   'Phân tích yêu cầu và thiết kế hệ thống bằng các biểu đồ UML: ca sử dụng, lớp, hoạt động và tuần tự [@fowler].',
   'Cài đặt theo hướng tăng dần: dựng kênh báo hiệu, thiết lập kết nối P2P, sau đó bổ sung từng chức năng trên kết nối đó.',
   'Thử nghiệm trên hệ thống thật và đối chiếu số liệu đường truyền do trình duyệt cung cấp với thiết kế.')
hb('5. Bố cục báo cáo')
p('Ngoài phần Giới thiệu, báo cáo gồm ba chương và hai phần cuối:')
ul('**Chương 1. Tổng quan và cơ sở lý thuyết:** trình bày bài toán, giao thức UDP, mô hình P2P, kỹ thuật vượt NAT, WebRTC, kiến trúc hướng dịch vụ, CRDT và các công nghệ sử dụng.',
   '**Chương 2. Phân tích thiết kế hệ thống:** xác định yêu cầu, biểu đồ ca sử dụng tổng quát và đặc tả từng ca sử dụng, biểu đồ lớp, biểu đồ hoạt động, biểu đồ tuần tự, cơ sở dữ liệu, kiến trúc tổng thể, thiết kế truyền thông, giao diện lập trình và bảo mật.',
   '**Chương 3. Cài đặt thử nghiệm và phát triển hệ thống:** môi trường, cách cài đặt các thành phần chính, kết quả giao diện, kết quả thử nghiệm và phương án triển khai.',
   '**Kết luận và hướng phát triển:** những việc đã làm được, những hạn chế còn tồn tại và hướng phát triển tiếp theo.',
   '**Tài liệu tham khảo:** danh mục tài liệu được đánh số theo thứ tự trích dẫn trong báo cáo.')

# =====================================================================================
h1('TỔNG QUAN VÀ CƠ SỞ LÝ THUYẾT')
h2('Tổng quan về bài toán phỏng vấn lập trình trực tuyến')
h3('Bối cảnh và nhu cầu')
p('Một buổi phỏng vấn lập trình trực tuyến có ba luồng thông tin diễn ra đồng thời. Thứ nhất là luồng đa phương tiện (hình ảnh, giọng nói) để hai người trao đổi tự nhiên như khi ngồi cạnh nhau. Thứ hai là luồng soạn thảo: nội dung code, vị trí con trỏ và vùng bôi đen của mỗi người phải hiện gần như tức thời ở phía bên kia. Thứ ba là luồng điều khiển: chọn đề bài, chạy thử, nộp bài, xem kết quả chấm. Hai luồng đầu đòi hỏi độ trễ thấp và diễn ra liên tục; luồng thứ ba thưa hơn nhưng đòi hỏi chính xác và có kiểm soát quyền.')
h3('Các hướng giải quyết hiện có')
p('Cách làm phổ biến nhất là ghép hai công cụ: một phần mềm họp trực tuyến để gọi video và một trang soạn thảo trực tuyến để viết code. Cách này không cần xây dựng gì nhưng hai công cụ không biết gì về nhau: người phỏng vấn không đánh dấu được đoạn code để hỏi, kết quả chạy thử không được chia sẻ, và sau buổi phỏng vấn không còn lại bản ghi thống nhất nào.')
p('Các nền tảng phỏng vấn chuyên dụng giải quyết được những điểm trên, nhưng phần lớn là sản phẩm thương mại và truyền dữ liệu theo mô hình khách – chủ: mọi thao tác gõ phím đều đi qua máy chủ của nhà cung cấp. Với một đồ án lấy truyền thông mạng làm trọng tâm, hướng đi này không làm nổi bật được nội dung cần thể hiện.')
h3('Hướng tiếp cận của đề tài')
p('Đề tài chọn cách tách hệ thống thành hai mặt phẳng. **Mặt phẳng dữ liệu** gồm video, âm thanh, nội dung code, con trỏ và tin nhắn, được truyền trực tiếp giữa hai máy theo mô hình P2P trên UDP. **Mặt phẳng điều khiển** gồm tài khoản, phòng phỏng vấn, ngân hàng đề và máy chấm, do các dịch vụ phía máy chủ đảm nhận theo kiến trúc hướng dịch vụ. Máy chủ còn làm thêm một việc không thể thiếu trong mọi hệ thống P2P: giúp hai máy trao đổi thông tin ban đầu để tìm thấy nhau (báo hiệu). Cách chia này vừa giảm tải cho máy chủ, vừa cho độ trễ thấp nhất ở những luồng cần độ trễ thấp.')

h2('Giao thức UDP')
h3('Đặc điểm và cấu trúc gói tin')
p('UDP (User Datagram Protocol) là giao thức tầng giao vận được đặc tả trong RFC 768 [@rfc768]. UDP cung cấp dịch vụ truyền gói tin không kết nối: bên gửi không cần bắt tay trước khi gửi, mỗi gói (datagram) được xử lý độc lập, không có cơ chế báo nhận, gửi lại, sắp xếp thứ tự hay điều khiển tắc nghẽn [@kurose]. Phần đầu của một gói UDP chỉ dài 8 byte, gồm bốn trường như ở Bảng 1-1.')
tbl('Cấu trúc phần đầu gói tin UDP', [2400, 1500, 5160], [
    ['Trường', 'Kích thước', 'Ý nghĩa'],
    ['Cổng nguồn (Source Port)', '16 bit', 'Cổng của tiến trình gửi; bên nhận dùng để gửi trả lời.'],
    ['Cổng đích (Destination Port)', '16 bit', 'Cổng của tiến trình nhận; hệ điều hành dựa vào đây để giao gói tin cho đúng ứng dụng.'],
    ['Độ dài (Length)', '16 bit', 'Tổng độ dài của phần đầu và phần dữ liệu, tính theo byte.'],
    ['Tổng kiểm tra (Checksum)', '16 bit', 'Dùng để phát hiện lỗi bit trên phần đầu và dữ liệu.'],
])
p('Về mặt lập trình, ứng dụng làm việc với UDP thông qua socket kiểu datagram: mỗi lần gửi là một gói tin trọn vẹn, và ranh giới giữa các gói được giữ nguyên ở bên nhận [@stevens]. Đây là điểm khác căn bản so với TCP, nơi dữ liệu là một luồng byte liên tục không có ranh giới.')
h3('So sánh UDP với TCP')
p('TCP bảo đảm dữ liệu đến đủ và đúng thứ tự bằng cách đánh số byte, báo nhận và gửi lại. Cái giá phải trả là hiện tượng *chặn đầu hàng* (head-of-line blocking): khi một gói bị mất, mọi dữ liệu đến sau đều bị giữ lại trong bộ đệm cho tới khi gói đó được gửi lại thành công [@tanenbaum]. Bảng 1-2 tóm tắt những khác biệt chính giữa hai giao thức.')
tbl('So sánh giao thức TCP và UDP', [2300, 3380, 3380], [
    ['Tiêu chí', 'TCP', 'UDP'],
    ['Kết nối', 'Hướng kết nối, bắt tay ba bước trước khi truyền', 'Không kết nối, gửi ngay'],
    ['Độ tin cậy', 'Báo nhận, gửi lại, bảo đảm thứ tự', 'Không bảo đảm; ứng dụng tự xử lý nếu cần'],
    ['Đơn vị dữ liệu', 'Luồng byte, không giữ ranh giới', 'Gói tin, giữ nguyên ranh giới'],
    ['Điều khiển tắc nghẽn', 'Có, tự giảm tốc độ gửi', 'Không có sẵn'],
    ['Phần đầu', 'Tối thiểu 20 byte', '8 byte'],
    ['Khi mất gói', 'Dữ liệu phía sau phải chờ gói được gửi lại', 'Gói phía sau vẫn được giao ngay'],
    ['Ứng dụng tiêu biểu', 'Web, thư điện tử, truyền tệp', 'Thoại, video trực tiếp, trò chơi, DNS'],
])
h3('Vì sao ứng dụng thời gian thực chọn UDP')
p('Với âm thanh và hình ảnh trực tiếp, một gói tin đến muộn cũng vô dụng như một gói tin bị mất: khung hình của 300 mili giây trước không còn ý nghĩa khi cuộc trò chuyện đã đi tiếp. Người nghe chấp nhận được một tiếng rè ngắn, nhưng không chấp nhận được việc cả cuộc gọi khựng lại để chờ gửi lại. Vì vậy các ứng dụng đa phương tiện thời gian thực truyền dữ liệu trên UDP và tự xử lý mất gói ở tầng ứng dụng bằng các kỹ thuật như che lỗi hay điều chỉnh tốc độ mã hoá [@kurose; @grigorik].')
p('Một lý do nữa khiến UDP phù hợp với mô hình P2P là kỹ thuật vượt NAT bằng “đục lỗ” (hole punching) hoạt động ổn định với UDP hơn nhiều so với TCP, do UDP không có trạng thái kết nối để thiết bị NAT phải theo dõi chặt chẽ [@ford]. Nội dung này được trình bày ở mục 1.3.2.')

h2('Mô hình mạng ngang hàng (P2P)')
h3('Khái niệm')
p('Trong mô hình khách – chủ, các máy khách không liên lạc trực tiếp với nhau; mọi trao đổi đều thông qua máy chủ. Ngược lại, trong mô hình ngang hàng, các nút tham gia vừa cung cấp vừa sử dụng tài nguyên, và trao đổi trực tiếp với nhau không qua thực thể trung gian [@schollmeier]. Hình 1-1 minh hoạ hai mô hình.')
fig('fig/f1-1.png', 'Mô hình khách – chủ và mô hình ngang hàng')
p('Các hệ thống P2P trong thực tế hiếm khi thuần tuý ngang hàng. Phần lớn theo dạng *lai*: một thành phần trung tâm giúp các nút tìm thấy nhau, còn dữ liệu chính được truyền trực tiếp giữa các nút [@steinmetz]. Hệ thống của đề tài thuộc dạng này: máy chủ báo hiệu chỉ chuyển vài gói tin nhỏ lúc bắt đầu, còn toàn bộ video, âm thanh và dữ liệu soạn thảo đi thẳng giữa hai máy.')
h3('Vấn đề NAT và kỹ thuật vượt NAT')
p('Trở ngại lớn nhất của P2P trên Internet là NAT. Đa số máy tính cá nhân nằm sau bộ định tuyến dùng chung một địa chỉ IP công khai; máy chỉ có địa chỉ riêng (ví dụ 192.168.1.x) nên máy bên ngoài không thể chủ động gửi gói tin tới. Thiết bị NAT chỉ cho gói tin từ ngoài đi vào khi trước đó đã có gói tin từ trong đi ra tới đúng địa chỉ đó [@ford]. Ba giao thức sau phối hợp với nhau để vượt qua trở ngại này (Hình 1-2).')
ul('**STUN** (Session Traversal Utilities for NAT): máy gửi một gói tin UDP tới máy chủ STUN đặt trên Internet; máy chủ trả lời bằng chính địa chỉ IP và cổng mà nó nhìn thấy. Nhờ vậy máy biết được địa chỉ công khai mà NAT đã cấp cho mình [@rfc8489].',
   '**TURN** (Traversal Using Relays around NAT): khi NAT của hai bên quá chặt, không thể nối thẳng, hai máy gửi dữ liệu qua một máy chủ chuyển tiếp. Đây là phương án dự phòng vì dữ liệu không còn đi trực tiếp [@rfc8656].',
   '**ICE** (Interactive Connectivity Establishment): thủ tục tổng quát. Mỗi bên thu thập mọi địa chỉ có thể liên lạc được với mình, gọi là các *ứng viên* (candidate): địa chỉ trên card mạng (`host`), địa chỉ công khai tìm được nhờ STUN (`srflx`) và địa chỉ trên máy chủ TURN (`relay`). Hai bên trao đổi danh sách ứng viên, rồi thử lần lượt từng cặp bằng các gói kiểm tra trên UDP và chọn cặp tốt nhất thông được [@rfc8445].')
fig('fig/f1-2.png', 'Vượt NAT bằng STUN, TURN và ICE')
p('Thứ tự ưu tiên của ICE phản ánh đúng mong muốn của một hệ thống P2P: ưu tiên đường trực tiếp trong cùng mạng, sau đó là đường trực tiếp qua địa chỉ công khai, cuối cùng mới tới đường chuyển tiếp qua TURN.')

h2('Công nghệ WebRTC')
h3('Kiến trúc và chồng giao thức')
p('WebRTC (Web Real-Time Communication) là bộ tiêu chuẩn cho phép hai trình duyệt truyền âm thanh, hình ảnh và dữ liệu tuỳ ý trực tiếp với nhau. Phần giao diện lập trình do W3C chuẩn hoá [@w3c], phần giao thức do IETF chuẩn hoá [@rfc8825]. WebRTC không phải một giao thức đơn lẻ mà là một chồng giao thức đặt trên UDP, như ở Hình 1-3.')
fig('fig/f1-3.png', 'Chồng giao thức của WebRTC và kênh báo hiệu')
ul('**ICE, STUN, TURN** tìm đường đi giữa hai máy như đã trình bày ở mục 1.3.2.',
   '**DTLS** là phiên bản của TLS dành cho giao thức gói tin. DTLS bảo đảm tính bí mật và toàn vẹn của dữ liệu trên UDP, đồng thời tạo ra khoá dùng cho SRTP [@rfc6347].',
   '**SRTP** truyền các gói âm thanh và hình ảnh có mã hoá; mỗi gói mang số thứ tự và nhãn thời gian để bên nhận phát lại đúng nhịp và phát hiện mất gói [@rfc3711].',
   '**SCTP** chạy bên trên DTLS, cung cấp các luồng dữ liệu có thể cấu hình độ tin cậy; đây là nền của kênh dữ liệu RTCDataChannel [@rfc4960; @rfc8831].')
p('Điểm quan trọng đối với đề tài là mọi dữ liệu WebRTC đều bắt buộc được mã hoá, và toàn bộ chồng giao thức ở mặt phẳng dữ liệu đều chạy trên UDP [@loreto].')
h3('Báo hiệu theo mô hình offer/answer')
p('Trước khi nối được với nhau, hai trình duyệt phải thống nhất các thông số của phiên: loại dữ liệu sẽ truyền, bộ mã hoá, dấu vân tay chứng chỉ DTLS và các ứng viên ICE. Các thông số này được mô tả bằng SDP [@rfc8866]. Một bên tạo bản mô tả gọi là *offer*, bên kia đáp lại bằng *answer*. WebRTC cố ý không quy định cách chuyển các bản mô tả này giữa hai bên; ứng dụng tự chọn kênh báo hiệu phù hợp [@loreto]. Đề tài dùng WebSocket làm kênh báo hiệu.')
h3('Kênh dữ liệu RTCDataChannel')
p('RTCDataChannel cho phép gửi dữ liệu tuỳ ý (chuỗi hoặc nhị phân) giữa hai trình duyệt qua SCTP trên DTLS trên UDP [@rfc8831]. Kênh có thể cấu hình tin cậy và có thứ tự, hoặc chấp nhận mất gói để đổi lấy độ trễ thấp. Đề tài dùng một kênh tin cậy, có thứ tự để truyền các bản cập nhật của tài liệu code, vị trí con trỏ, tin nhắn và trạng thái thiết bị. Như vậy, dù tầng dưới là UDP, tầng SCTP phía trên vẫn bảo đảm không mất một thao tác gõ phím nào, trong khi âm thanh và hình ảnh trên SRTP vẫn giữ được đặc tính thời gian thực của UDP.')
h3('Giao thức WebSocket')
p('WebSocket cung cấp một kênh hai chiều trên một kết nối TCP duy nhất. Kết nối bắt đầu bằng một yêu cầu HTTP có phần đầu `Upgrade`; sau khi máy chủ chấp nhận, hai bên trao đổi các khung dữ liệu theo cả hai chiều mà không cần lặp lại yêu cầu HTTP [@rfc6455]. Tính chất “máy chủ chủ động đẩy dữ liệu xuống” khiến WebSocket phù hợp với kênh báo hiệu: khi một người vừa vào phòng, máy chủ cần báo ngay cho người còn lại.')

h2('Kiến trúc hướng dịch vụ (SOA)')
p('Kiến trúc hướng dịch vụ tổ chức hệ thống thành các dịch vụ, mỗi dịch vụ đảm nhận một năng lực nghiệp vụ, có giao diện được công bố rõ ràng và chỉ được truy cập thông qua giao diện đó. Các nguyên tắc cốt lõi gồm: liên kết lỏng, tự trị, che giấu cài đặt bên trong và có khả năng tái sử dụng [@erl]. Phong cách microservice kế thừa các nguyên tắc này và nhấn mạnh thêm: mỗi dịch vụ là một tiến trình triển khai độc lập, và mỗi dịch vụ sở hữu dữ liệu riêng, không dịch vụ nào đọc thẳng vào cơ sở dữ liệu của dịch vụ khác [@newman].')
p('Hai mẫu thiết kế thường đi kèm kiến trúc này và được đề tài áp dụng là *cổng giao tiếp* (API Gateway), tức một điểm vào duy nhất cho mọi yêu cầu từ bên ngoài, và *mỗi dịch vụ một cơ sở dữ liệu* (database per service) [@richardson].')

h2('Đồng bộ dữ liệu không xung đột với CRDT')
p('Khi hai người cùng gõ vào một tài liệu, các thao tác đến mỗi máy theo thứ tự khác nhau. Nếu chỉ áp dụng thao tác theo thứ tự nhận được, nội dung ở hai máy sẽ lệch nhau. Cách giải quyết truyền thống là để một máy chủ trung tâm quyết định thứ tự, nhưng điều đó đi ngược mục tiêu truyền dữ liệu trực tiếp giữa hai máy.')
p('CRDT (kiểu dữ liệu sao chép không xung đột) là lớp cấu trúc dữ liệu được thiết kế sao cho các bản sao, dù nhận các bản cập nhật theo thứ tự nào, cuối cùng cũng hội tụ về cùng một trạng thái mà không cần thành phần điều phối [@shapiro]. Tính chất này được gọi là *nhất quán cuối cùng mạnh* [@kleppmann]. Đề tài dùng thư viện Yjs, cài đặt thuật toán YATA được thiết kế riêng cho soạn thảo cộng tác ngang hàng [@nicolaescu]. Mỗi thao tác gõ sinh ra một bản cập nhật nhị phân nhỏ; áp dụng lại một bản cập nhật đã có không làm thay đổi kết quả, nên việc gửi trùng hay gửi lại đều an toàn.')

h2('Xác thực và bảo mật')
p('**JSON Web Token (JWT)** là một chuỗi gồm ba phần: phần đầu, phần nội dung chứa các thông tin về người dùng và chữ ký. Bên nào có khoá bí mật đều tự kiểm tra được chữ ký mà không cần hỏi lại nơi phát hành [@rfc7519]. Tính chất này phù hợp với kiến trúc nhiều dịch vụ: dịch vụ xác thực ký token, các dịch vụ còn lại tự kiểm tra.')
p('**bcrypt** là hàm băm mật khẩu có hệ số chi phí điều chỉnh được và tự gắn muối cho từng mật khẩu, khiến việc dò mật khẩu bằng vét cạn chậm đi nhiều lần so với các hàm băm thông thường [@provos].')
p('**OpenID Connect** là lớp định danh xây trên OAuth 2.0. Nhà cung cấp định danh (ở đây là Google) cấp cho ứng dụng một *ID token* dạng JWT có chữ ký, chứa mã định danh, địa chỉ thư và trường `aud` cho biết token được cấp cho ứng dụng nào [@oidc].')

h2('Công cụ và nền tảng sử dụng')
p('Node.js là môi trường chạy JavaScript phía máy chủ theo mô hình hướng sự kiện, vào/ra không chặn, phù hợp với các chương trình mạng phải giữ nhiều kết nối đồng thời như máy chủ báo hiệu [@tilkov]. PostgreSQL là hệ quản trị cơ sở dữ liệu quan hệ mã nguồn mở [@stonebraker]; tính năng *schema* của PostgreSQL cho phép tách dữ liệu của từng dịch vụ trong cùng một máy chủ cơ sở dữ liệu. Docker đóng gói mỗi dịch vụ cùng môi trường chạy của nó vào một container, giúp triển khai nhất quán và cô lập các tiến trình [@merkel]. Bảng 1-3 liệt kê các công nghệ chính.')
tbl('Các công nghệ sử dụng trong đề tài', [2300, 2700, 4060], [
    ['Thành phần', 'Công nghệ', 'Vai trò'],
    ['Truyền thông ngang hàng', 'WebRTC (RTCPeerConnection, RTCDataChannel)', 'Video, âm thanh và dữ liệu trực tiếp giữa hai máy trên UDP'],
    ['Báo hiệu', 'WebSocket (thư viện ws)', 'Trao đổi SDP, ICE candidate; đường dự phòng cho dữ liệu code'],
    ['Soạn thảo cộng tác', 'Yjs, Monaco Editor', 'Tài liệu CRDT và trình soạn code'],
    ['Dịch vụ phía máy chủ', 'Node.js 24, Express 5', 'Năm dịch vụ độc lập giao tiếp qua HTTP/JSON'],
    ['Cơ sở dữ liệu', 'PostgreSQL', 'Mỗi dịch vụ một schema riêng'],
    ['Xác thực', 'JWT (HS256), bcrypt, Google Identity Services', 'Đăng nhập bằng mật khẩu hoặc tài khoản Google'],
    ['Vượt NAT', 'coturn', 'Máy chủ STUN/TURN'],
    ['Giao diện', 'JavaScript thuần, Vite', 'Ứng dụng một trang, không dùng khung giao diện'],
    ['Triển khai', 'Docker Compose, Caddy', 'Đóng gói, HTTPS tự động'],
])
h2('Kết luận chương')
p('Chương 1 đã trình bày bài toán phỏng vấn lập trình trực tuyến và cơ sở lý thuyết để giải quyết bài toán đó: giao thức UDP và lý do UDP phù hợp với dữ liệu thời gian thực, mô hình P2P cùng kỹ thuật vượt NAT, chồng giao thức WebRTC, kiến trúc hướng dịch vụ và CRDT. Chương tiếp theo vận dụng các kiến thức này để phân tích và thiết kế hệ thống.')

# =====================================================================================
h1('PHÂN TÍCH THIẾT KẾ HỆ THỐNG')
h2('Xác định yêu cầu')
h3('Tác nhân của hệ thống')
ul('**Người phỏng vấn:** tạo buổi phỏng vấn, chọn đề bài, quản lý ngân hàng đề, điều hành và đánh giá buổi phỏng vấn.',
   '**Ứng viên:** vào phòng bằng mã hoặc đường liên kết do người phỏng vấn gửi, làm bài và trao đổi với người phỏng vấn.',
   '**Google Identity:** hệ thống bên ngoài, xác nhận danh tính người dùng khi họ chọn đăng nhập bằng tài khoản Google.',
   '**Máy chủ STUN/TURN:** hệ thống bên ngoài giúp hai trình duyệt tìm địa chỉ công khai và chuyển tiếp dữ liệu khi không nối thẳng được.')
h3('Yêu cầu chức năng')
tbl('Yêu cầu chức năng của hệ thống', [900, 2700, 5460], [
    ['Mã', 'Chức năng', 'Mô tả'],
    ['F01', 'Đăng ký, đăng nhập', 'Tạo tài khoản bằng thư điện tử và mật khẩu, chọn vai trò; đăng nhập để nhận phiên làm việc.'],
    ['F02', 'Đăng nhập bằng Google', 'Đăng nhập bằng tài khoản Google; lần đầu được hỏi vai trò.'],
    ['F03', 'Tạo buổi phỏng vấn', 'Người phỏng vấn đặt tên buổi, chọn đề bài (hoặc để tự do); hệ thống sinh mã phòng 8 ký tự.'],
    ['F04', 'Vào phòng', 'Ứng viên vào phòng bằng mã hoặc đường liên kết. Phòng chỉ nhận chủ phòng và một ứng viên.'],
    ['F05', 'Gọi video, âm thanh', 'Hai người nhìn và nghe thấy nhau; bật/tắt micro, camera; chia sẻ màn hình.'],
    ['F06', 'Soạn code chung', 'Hai người cùng sửa một tài liệu code, thấy con trỏ và vùng bôi đen của nhau theo thời gian thực.'],
    ['F07', 'Đánh dấu và trao đổi', 'Đánh dấu một đoạn code kèm câu hỏi; nhắn tin trong phòng.'],
    ['F08', 'Chạy thử', 'Chạy code với dữ liệu vào tự nhập; kết quả hiện cho cả hai người.'],
    ['F09', 'Nộp bài', 'Chấm code theo bộ test của đề, gồm test ví dụ và test ẩn.'],
    ['F10', 'Quản lý ngân hàng đề', 'Người phỏng vấn thêm, xem, xoá đề bài cùng bộ test.'],
    ['F11', 'Kết thúc và đánh giá', 'Người phỏng vấn kết thúc buổi, chấm điểm từ 1 đến 5 và ghi nhận xét; code cuối cùng được lưu lại.'],
    ['F12', 'Xem lại', 'Xem lại code cuối cùng và lịch sử nộp bài của buổi đã kết thúc.'],
    ['F13', 'Quan sát đường truyền', 'Hiển thị loại đường truyền, giao thức, độ trễ khứ hồi, tỉ lệ mất gói, tốc độ.'],
])
h3('Yêu cầu phi chức năng')
ul('**Độ trễ thấp:** video, âm thanh và dữ liệu soạn thảo đi trực tiếp giữa hai máy trên UDP khi mạng cho phép.',
   '**Liên tục:** khi chưa nối được trực tiếp, việc soạn code chung vẫn hoạt động qua đường dự phòng; mất kết nối tới máy chủ thì tự nối lại; tải lại trang không mất code.',
   '**An toàn:** mọi giao diện lập trình và kết nối WebSocket đều yêu cầu xác thực; test ẩn không bao giờ được gửi về trình duyệt; code của người dùng chạy trong môi trường bị giới hạn.',
   '**Dễ bảo trì:** các dịch vụ độc lập; mỗi tệp mã nguồn làm một việc và dài khoảng 100 dòng trở xuống.',
   '**Dễ triển khai:** chạy được trên máy cá nhân bằng một lệnh và triển khai lên máy chủ bằng Docker Compose.')

h2('Biểu đồ ca sử dụng tổng quát')
p('Hình 2-1 là biểu đồ ca sử dụng tổng quát của hệ thống. Hai tác nhân chính là Người phỏng vấn và Ứng viên; hai tác nhân bên ngoài là Google Identity (xác nhận danh tính khi đăng nhập bằng Google) và máy chủ STUN/TURN (tìm địa chỉ công khai và chuyển tiếp dữ liệu khi cần). Cột bên trái là bảy ca sử dụng chính; cột bên phải là các ca sử dụng được bao gồm (*include*) hoặc mở rộng (*extend*) từ chúng, thể hiện phần việc mà hệ thống tự thực hiện ở tầng mạng: báo hiệu WebSocket, đồng bộ CRDT qua RTCDataChannel, chuyển tiếp qua TURN, đường dự phòng qua WebSocket.')
fig('fig/f2-1.png', 'Biểu đồ ca sử dụng tổng quát của hệ thống', width_in=6.3)
p('Người phỏng vấn dùng được mọi ca sử dụng trong phòng như ứng viên; riêng việc tạo buổi, quản lý ngân hàng đề, kết thúc và đánh giá chỉ dành cho người phỏng vấn. Mỗi ca sử dụng chính được phân tích chi tiết ở mục 2.3.')

h2('Đặc tả ca sử dụng')
h3('Đăng nhập và đăng ký tài khoản')
fig('fig/f2-uc1.png', 'Ca sử dụng Đăng nhập và đăng ký tài khoản', width_in=5.6)
tbl('Đặc tả ca sử dụng “Đăng nhập và đăng ký tài khoản”', [2200, 6860], [
    ['Mục', 'Nội dung'],
    ['Tên ca sử dụng', 'Đăng nhập và đăng ký tài khoản'],
    ['Tác nhân', 'Người phỏng vấn, Ứng viên; Google Identity (khi đăng nhập bằng Google).'],
    ['Mục tiêu', 'Xác thực danh tính người dùng, gắn đúng vai trò và cấp phiên làm việc (JWT) để dùng cho mọi dịch vụ và kênh WebSocket.'],
    ['Điều kiện tiên quyết', 'Trình duyệt mở được trang đăng nhập; dịch vụ Auth đang chạy.'],
    ['Luồng chính', '1. Người dùng mở trang đăng nhập, nhập thư điện tử và mật khẩu.\n2. Trình duyệt gửi yêu cầu qua Gateway tới dịch vụ Auth.\n3. Auth tìm tài khoản theo thư điện tử, so sánh mật khẩu với giá trị băm bcrypt.\n4. Hợp lệ: Auth ký JWT (hạn 7 ngày) và trả về cùng thông tin người dùng.\n5. Trình duyệt lưu phiên và mở trang chính theo vai trò.'],
    ['Luồng thay thế / Ngoại lệ', 'A1. Đăng ký: người dùng nhập họ tên, thư điện tử, mật khẩu (8–72 ký tự) và chọn vai trò; Auth băm mật khẩu rồi tạo tài khoản.\nA2. Đăng nhập bằng Google: trình duyệt nhận ID token từ Google, Auth nhờ Google kiểm tra token, so khớp `aud` và yêu cầu thư điện tử đã xác minh; lần đầu được hỏi vai trò (mục 2.6.3).\nE1. Sai thư điện tử hoặc mật khẩu: trả mã 401 với thông báo chung, không tiết lộ tài khoản có tồn tại hay không.\nE2. Nhập sai 8 lần: tài khoản bị khoá tạm 10 phút.'],
    ['Hậu điều kiện', 'Trình duyệt giữ JWT hợp lệ; người dùng ở trang chính đúng vai trò.'],
])
h3('Tạo buổi phỏng vấn và quản lý đề bài')
fig('fig/f2-uc2.png', 'Ca sử dụng Tạo buổi phỏng vấn và quản lý đề bài', width_in=5.6)
tbl('Đặc tả ca sử dụng “Tạo buổi phỏng vấn và quản lý đề bài”', [2200, 6860], [
    ['Mục', 'Nội dung'],
    ['Tên ca sử dụng', 'Tạo buổi phỏng vấn và quản lý đề bài'],
    ['Tác nhân', 'Người phỏng vấn.'],
    ['Mục tiêu', 'Tạo một phòng phỏng vấn có mã riêng, gắn đề bài và ngôn ngữ; duy trì ngân hàng đề cùng bộ test.'],
    ['Điều kiện tiên quyết', 'Đã đăng nhập với vai trò người phỏng vấn.'],
    ['Luồng chính', '1. Người phỏng vấn đặt tên buổi, chọn đề bài trong ngân hàng (hoặc để tự do) và ngôn ngữ mặc định.\n2. Dịch vụ Room kiểm tra vai trò, hỏi dịch vụ Problem để xác nhận đề tồn tại.\n3. Room sinh mã phòng 8 ký tự bằng bộ sinh ngẫu nhiên an toàn, lưu phòng ở trạng thái `open`.\n4. Trình duyệt hiển thị mã và đường liên kết để gửi cho ứng viên.'],
    ['Luồng thay thế / Ngoại lệ', 'A1. Thêm đề: người phỏng vấn nhập tên, độ khó, mô tả và các test (đánh dấu test ví dụ); Problem lưu đề cùng test trong một giao dịch.\nA2. Xoá đề: chỉ người tạo đề mới xoá được; các test bị xoá theo.\nA3. Đổi đề trong phòng hoặc xoá phòng: chỉ chủ phòng; đổi đề được phát cho cả phòng bằng tin `room-updated`.\nE1. Ứng viên gọi điểm cuối tạo phòng: trả mã 403.'],
    ['Hậu điều kiện', 'Phòng mới có mã duy nhất và sẵn sàng nhận một ứng viên; ngân hàng đề được cập nhật.'],
])
h3('Vào phòng và thiết lập kết nối ngang hàng')
fig('fig/f2-uc3.png', 'Ca sử dụng Vào phòng và thiết lập kết nối ngang hàng', width_in=6.2)
tbl('Đặc tả ca sử dụng “Vào phòng và thiết lập kết nối ngang hàng”', [2200, 6860], [
    ['Mục', 'Nội dung'],
    ['Tên ca sử dụng', 'Vào phòng và thiết lập kết nối ngang hàng'],
    ['Tác nhân', 'Ứng viên (hoặc người phỏng vấn quay lại phòng); máy chủ STUN/TURN.'],
    ['Mục tiêu', 'Đưa người dùng vào phòng, đồng bộ trạng thái hiện có và dựng kết nối WebRTC trực tiếp giữa hai trình duyệt.'],
    ['Điều kiện tiên quyết', 'Đã đăng nhập; phòng tồn tại và đang mở.'],
    ['Luồng chính', '1. Người dùng mở đường liên kết phòng hoặc nhập mã phòng.\n2. Trình duyệt lấy danh sách máy chủ STUN/TURN và mở kết nối WebSocket, gửi tin `auth` mang JWT cùng mã phòng.\n3. Dịch vụ Room kiểm tra token, kiểm tra phòng, giữ chỗ ứng viên và trả tin `joined` gồm thông tin phòng, bản chụp tài liệu, danh sách người đang có mặt.\n4. Room báo `peer-joined` cho người đã có mặt; người này là bên khởi tạo, tạo RTCPeerConnection và gửi *offer*.\n5. Hai bên trao đổi SDP và ứng viên ICE qua tin `signal`; ICE kiểm tra từng cặp địa chỉ bằng gói STUN trên UDP.\n6. Kết nối trực tiếp được thiết lập, bắt tay DTLS; video, âm thanh và dữ liệu code chuyển sang đường P2P.'],
    ['Luồng thay thế / Ngoại lệ', 'E1. Token hết hạn, phòng không tồn tại, đã kết thúc hoặc đã đủ hai người: Room gửi tin `error` kèm lý do và đóng kết nối với mã 4003.\nA1. Không nối trực tiếp được: ICE chọn đường qua máy chủ TURN; trong lúc chờ, dữ liệu code đi vòng qua WebSocket.\nA2. Mất kết nối WebSocket: trình duyệt tự nối lại với thời gian chờ tăng dần.'],
    ['Hậu điều kiện', 'Hai người ở trong cùng phòng, tài liệu code ở hai máy giống nhau, có đường P2P (hoặc đường TURN) đang hoạt động.'],
])
h3('Gọi video, âm thanh và chia sẻ màn hình')
fig('fig/f2-uc4.png', 'Ca sử dụng Gọi video, âm thanh và chia sẻ màn hình', width_in=5.6)
tbl('Đặc tả ca sử dụng “Gọi video, âm thanh và chia sẻ màn hình”', [2200, 6860], [
    ['Mục', 'Nội dung'],
    ['Tên ca sử dụng', 'Gọi video, âm thanh và chia sẻ màn hình'],
    ['Tác nhân', 'Người phỏng vấn, Ứng viên.'],
    ['Mục tiêu', 'Hai người nhìn và nghe thấy nhau với độ trễ thấp; có thể chia sẻ màn hình và theo dõi chất lượng đường truyền.'],
    ['Điều kiện tiên quyết', 'Đã vào phòng; trình duyệt được cấp quyền camera, micro (trang HTTPS hoặc localhost).'],
    ['Luồng chính', '1. Bên khởi tạo mở sẵn một đường âm thanh và một đường video hai chiều ngay khi tạo kết nối.\n2. Khi người dùng bật micro hoặc camera, trình duyệt lấy luồng thiết bị và gắn vào đường đã có, không cần thương lượng lại.\n3. Luồng được mã hoá và truyền bằng SRTP trực tiếp trên UDP tới người kia.\n4. Trạng thái thiết bị (bật/tắt) được gửi qua kênh dữ liệu để bên kia hiển thị đúng.'],
    ['Luồng thay thế / Ngoại lệ', 'A1. Chia sẻ màn hình: thay nguồn video bằng luồng màn hình trên cùng đường video.\nA2. Bấm vào video của người kia: phóng lớn khung video, thu hẹp trình soạn thảo.\nA3. Xem thông số đường truyền: đọc `getStats()` để hiển thị cặp ứng viên ICE, giao thức, độ trễ, mất gói, tốc độ.\nE1. Đường truyền hỏng (đổi mạng, NAT hết hạn): bên khởi tạo yêu cầu ICE dò lại đường mà không dựng lại cuộc gọi.\nE2. Không có camera hoặc bị từ chối quyền: vẫn vào phòng, chỉ hiển thị tên thay cho video.'],
    ['Hậu điều kiện', 'Hai bên thấy video, nghe âm thanh của nhau; bảng thông số phản ánh đường truyền thực tế.'],
])
h3('Soạn code chung, đánh dấu và nhắn tin')
fig('fig/f2-uc5.png', 'Ca sử dụng Soạn code chung, đánh dấu và nhắn tin', width_in=5.6)
tbl('Đặc tả ca sử dụng “Soạn code chung, đánh dấu và nhắn tin”', [2200, 6860], [
    ['Mục', 'Nội dung'],
    ['Tên ca sử dụng', 'Soạn code chung, đánh dấu và nhắn tin'],
    ['Tác nhân', 'Người phỏng vấn, Ứng viên.'],
    ['Mục tiêu', 'Hai người cùng sửa một tài liệu code, thấy con trỏ của nhau, đặt câu hỏi vào đoạn code cụ thể và trao đổi bằng tin nhắn.'],
    ['Điều kiện tiên quyết', 'Đã vào phòng; kết nối P2P đã mở hoặc đường dự phòng qua WebSocket đang hoạt động.'],
    ['Luồng chính', '1. Mỗi thao tác gõ sinh một bản cập nhật Yjs; trình duyệt gắn thêm một byte loại tin rồi gửi qua RTCDataChannel.\n2. Bên nhận áp dụng bản cập nhật vào tài liệu của mình; CRDT bảo đảm hai bản hội tụ dù thứ tự nhận khác nhau.\n3. Vị trí con trỏ và vùng bôi đen được gửi dưới dạng cập nhật trạng thái tạm thời và hiển thị kèm tên, màu của người kia.\n4. Sau 1,5 giây ngừng gõ, trình duyệt gửi bản chụp toàn bộ tài liệu lên máy chủ để lưu.'],
    ['Luồng thay thế / Ngoại lệ', 'A1. Đánh dấu: chọn một đoạn code, nhập câu hỏi; vùng đánh dấu lưu bằng vị trí tương đối nên tự trôi theo code khi có người gõ ở phía trên.\nA2. Nhắn tin: tin nhắn nằm trong cùng tài liệu Yjs nên đi cùng đường với code.\nA3. Kênh P2P chưa mở hoặc UDP bị chặn: bản cập nhật được mã hoá base64 và gửi vòng qua WebSocket bằng tin `relay`; khi kênh P2P mở, mỗi bên gửi toàn bộ trạng thái một lần.\nA4. Tải lại trang: tài liệu được khôi phục từ bản chụp trên máy chủ.'],
    ['Hậu điều kiện', 'Tài liệu code, danh sách đánh dấu và tin nhắn ở hai máy giống nhau; máy chủ giữ bản chụp mới nhất.'],
])
h3('Chạy thử, nộp bài và chấm tự động')
fig('fig/f2-uc6.png', 'Ca sử dụng Chạy thử, nộp bài và chấm tự động', width_in=5.6)
tbl('Đặc tả ca sử dụng “Chạy thử, nộp bài và chấm tự động”', [2200, 6860], [
    ['Mục', 'Nội dung'],
    ['Tên ca sử dụng', 'Chạy thử, nộp bài và chấm tự động'],
    ['Tác nhân', 'Ứng viên, Người phỏng vấn.'],
    ['Mục tiêu', 'Chạy code với dữ liệu tự nhập hoặc chấm theo bộ test của đề (kể cả test ẩn) và hiển thị kết quả cho cả phòng.'],
    ['Điều kiện tiên quyết', 'Đang ở trong phòng đang mở; với nộp bài, phòng đã chọn đề.'],
    ['Luồng chính', '1. Người dùng bấm “Nộp bài”.\n2. Dịch vụ Room kiểm tra quyền, phòng đang mở và không có lượt chạy khác; phát tin `exec-start` cho cả phòng.\n3. Room gọi dịch vụ Judge; Judge lấy toàn bộ test từ dịch vụ Problem bằng khoá nội bộ.\n4. Judge xếp lượt vào hàng đợi, biên dịch (C++, Java) rồi chạy từng test trong tiến trình con có giới hạn thời gian và dung lượng in ra.\n5. Judge trả `{passed, total, results[]}`; Room lưu vào lịch sử nộp bài và phát `exec-result` cho cả hai người.'],
    ['Luồng thay thế / Ngoại lệ', 'A1. Chạy thử: dùng dữ liệu vào tự nhập, không lưu lịch sử; kết quả in ra hiện cho cả hai người.\nE1. Phòng đang có một lượt chạy khác: từ chối với mã 409.\nE2. Lỗi biên dịch: trả thông báo của trình biên dịch, không chạy test.\nE3. Hàng đợi của Judge đầy (2 đang chạy, 20 chờ): trả mã 503 để người dùng thử lại.\nE4. Vượt thời gian hoặc in quá 100 KB: dừng tiến trình, test nhận trạng thái tương ứng.'],
    ['Hậu điều kiện', 'Kết quả (số test đạt trên tổng số) được lưu vào lịch sử nộp bài của phòng; test ẩn không bao giờ được gửi về trình duyệt.'],
])
h3('Kết thúc, đánh giá và xem lại buổi phỏng vấn')
fig('fig/f2-uc7.png', 'Ca sử dụng Kết thúc, đánh giá và xem lại buổi phỏng vấn', width_in=5.6)
tbl('Đặc tả ca sử dụng “Kết thúc, đánh giá và xem lại buổi phỏng vấn”', [2200, 6860], [
    ['Mục', 'Nội dung'],
    ['Tên ca sử dụng', 'Kết thúc, đánh giá và xem lại buổi phỏng vấn'],
    ['Tác nhân', 'Người phỏng vấn (kết thúc, đánh giá); Ứng viên (xem lại).'],
    ['Mục tiêu', 'Đóng phòng, lưu code cuối cùng, ghi điểm và nhận xét; sau đó cả hai người xem lại được kết quả.'],
    ['Điều kiện tiên quyết', 'Phòng đang mở; người kết thúc là chủ phòng.'],
    ['Luồng chính', '1. Người phỏng vấn bấm “Kết thúc”, chọn điểm từ 1 đến 5 và ghi nhận xét.\n2. Dịch vụ Room kiểm tra chủ phòng, lưu code cuối cùng, điểm, nhận xét; đặt trạng thái `ended` và thời điểm kết thúc.\n3. Room phát tin `room-ended` cho cả phòng; các kết nối trong phòng được đóng.\n4. Trang xem lại hiển thị code cuối cùng và lịch sử nộp bài.'],
    ['Luồng thay thế / Ngoại lệ', 'A1. Ứng viên xem lại: thấy code cuối cùng và lịch sử nộp bài nhưng không thấy điểm và nhận xét.\nE1. Ứng viên gọi điểm cuối kết thúc: trả mã 403.\nE2. Phòng đã kết thúc trước đó: trả mã 409.'],
    ['Hậu điều kiện', 'Phòng ở trạng thái `ended`; dữ liệu đánh giá chỉ hiển thị cho chủ phòng.'],
])

h2('Biểu đồ lớp')
p('Biểu đồ lớp của hệ thống được chia thành hai phần. Hình 2-9 là các đối tượng nghiệp vụ phía máy chủ: `NguoiDung` (trừu tượng) với hai lớp con `NguoiPhongVan` và `UngVien`; `PhongPhongVan` là trung tâm, chứa các `LuotNop`, dùng một `DeBai` gồm nhiều `TestCase`, và được `MayCham` chấm thông qua bộ test lấy bằng khoá nội bộ. Hình 2-10 là các lớp kết nối phía trình duyệt: `RoomLink` ghép một `SignalSocket` (kênh báo hiệu WebSocket) với một `Peer` (kết nối WebRTC) và quyết định dữ liệu đi đường nào; `TaiLieuChung` giữ tài liệu Yjs và gửi mọi bản cập nhật qua `RoomLink`. Cả ba lớp kết nối đều kế thừa `Emitter` để phát sự kiện cho giao diện.')
fig('fig/f2-class-a.png', 'Biểu đồ lớp phía máy chủ (các đối tượng nghiệp vụ)', width_in=6.3)
p('Hình 2-10 là phần phía trình duyệt của biểu đồ lớp: ba lớp kết nối kế thừa `Emitter`, và `TaiLieuChung` gửi, nhận dữ liệu qua `RoomLink`.')
fig('fig/f2-class-b.png', 'Biểu đồ lớp phía trình duyệt (các lớp kết nối)', width_in=3.2)

h2('Biểu đồ hoạt động')
h3('Hoạt động đăng nhập')
p('Hình 2-11 mô tả hoạt động đăng nhập với hai làn: người dùng và hệ thống. Dù đăng nhập bằng mật khẩu hay bằng Google, kết quả cuối cùng đều là một JWT của hệ thống, nên các dịch vụ còn lại không cần biết người dùng đăng nhập bằng cách nào.')
fig('fig/f2-act1.png', 'Biểu đồ hoạt động đăng nhập', width_in=5.8)
h3('Hoạt động vào phòng và thiết lập kết nối ngang hàng')
p('Hình 2-12 mô tả hoạt động vào phòng với ba làn: trình duyệt vào trước (A), dịch vụ Room và trình duyệt vào sau (B). Dịch vụ Room chỉ làm hai việc: kiểm tra, giữ chỗ và chuyển tiếp nguyên vẹn các gói báo hiệu; việc chọn đường đi do ICE ở hai trình duyệt quyết định.')
fig('fig/f2-act2.png', 'Biểu đồ hoạt động vào phòng và thiết lập kết nối ngang hàng', width_in=5.6)
h3('Hoạt động nộp bài và chấm tự động')
p('Hình 2-13 mô tả hoạt động nộp bài đi qua bốn làn ứng với trình duyệt và ba dịch vụ. Các nhánh ngoại lệ (phòng đang có lượt chạy, hàng đợi đầy, lỗi biên dịch) đều quay về một điểm trả kết quả duy nhất để Room phát cho cả phòng.')
fig('fig/f2-act3.png', 'Biểu đồ hoạt động nộp bài và chấm tự động', width_in=5.8)

h2('Biểu đồ tuần tự')
h3('Thiết lập kết nối ngang hàng')
p('Hình 2-14 mô tả trình tự thiết lập kết nối P2P khi ứng viên vào phòng. Để tránh trường hợp cả hai bên cùng gửi lời mời, hệ thống quy ước: người có mặt trong phòng trước là bên khởi tạo và luôn là bên gửi *offer*; người vào sau chỉ trả lời. Khung *alt* ở cuối thể hiện hai khả năng của ICE: nối thẳng bằng ứng viên host hoặc srflx, hoặc đi qua máy chủ TURN.')
fig('fig/f2-seq1.png', 'Biểu đồ tuần tự thiết lập kết nối ngang hàng', width_in=6.0)
p('Bên khởi tạo mở sẵn một đường âm thanh và một đường video hai chiều ngay từ đầu, kể cả khi chưa có camera. Nhờ vậy việc bật, tắt camera hay chuyển sang chia sẻ màn hình về sau chỉ là thay nguồn phát trên đường có sẵn, không phải thương lượng lại. Khi đường truyền hỏng (đổi mạng, ánh xạ NAT hết hạn), bên khởi tạo yêu cầu ICE dò lại đường đi mà không phải dựng lại cuộc gọi.')
h3('Nộp bài và chấm tự động')
p('Hình 2-15 mô tả một lần nộp bài đi qua ba dịch vụ. Dịch vụ Room kiểm tra quyền rồi gọi Judge; Judge dùng khoá nội bộ để lấy toàn bộ bộ test (kể cả test ẩn) từ Problem, chạy code và trả kết quả; Room lưu lại và phát cho cả phòng qua WebSocket. Mỗi phòng chỉ có một lượt chạy tại một thời điểm; trường hợp còn lại được thể hiện ở nhánh dưới của khung *alt*.')
fig('fig/f2-seq2.png', 'Biểu đồ tuần tự nộp bài và chấm tự động', width_in=6.3)
p('Ở dịch vụ Judge, một hàng đợi giới hạn số lượt chấm chạy đồng thời (mặc định 2) và số lượt chờ (20); vượt quá thì trả về mã 503 thay vì để máy chủ quá tải. Kết quả của test ví dụ được trả đầy đủ (dữ liệu vào, kết quả mong đợi, kết quả thực tế) để ứng viên biết mình sai ở đâu; với test ẩn chỉ trả trạng thái và thời gian chạy.')
h3('Đăng nhập bằng Google')
p('Luồng đăng nhập bằng Google tuân theo OpenID Connect [@oidc] và được mô tả ở Hình 2-16. Trình duyệt nhận ID token trực tiếp từ Google rồi gửi cho dịch vụ Auth. Auth nhờ Google kiểm tra token, sau đó tự kiểm tra hai điều kiện: trường `aud` phải đúng mã ứng dụng của hệ thống (nếu không, token cấp cho một trang web khác cũng đăng nhập được) và địa chỉ thư phải đã được xác minh. Khung *alt* thể hiện hai trường hợp: đã có tài khoản với địa chỉ thư đó, hoặc chưa có và cần hỏi vai trò.')
fig('fig/f2-seq3.png', 'Biểu đồ tuần tự đăng nhập bằng Google', width_in=6.3)
p('Địa chỉ thư đã đăng ký bằng mật khẩu từ trước sẽ được gắn với tài khoản Google có cùng địa chỉ. Tài khoản tạo qua Google không có mật khẩu; khi có người thử đăng nhập bằng mật khẩu vào tài khoản này, hệ thống vẫn thực hiện phép so sánh với một giá trị băm giả để thời gian phản hồi không tiết lộ tài khoản có tồn tại hay không.')

h2('Thiết kế cơ sở dữ liệu')
p('Cơ sở dữ liệu gồm ba schema ứng với ba dịch vụ có dữ liệu (Hình 2-17). Trong cùng một schema, các bảng liên kết bằng khoá ngoại (nét liền). Giữa hai schema chỉ có tham chiếu lô-gic (nét đứt): bảng `room.rooms` lưu `problem_id`, `owner_id`, `guest_id` dưới dạng số nguyên thông thường, và khi cần thông tin chi tiết thì dịch vụ Room gọi sang dịch vụ tương ứng qua mạng.')
fig('fig/f2-erd.png', 'Lược đồ cơ sở dữ liệu', width_in=6.3)
tbl('Mô tả các bảng dữ liệu', [2500, 6560], [
    ['Bảng', 'Mô tả'],
    ['`auth.users`', 'Tài khoản người dùng. `password_hash` là giá trị băm bcrypt, để trống với tài khoản tạo qua Google; `google_sub` là mã định danh cố định của tài khoản Google; `role` nhận một trong hai giá trị `interviewer`, `candidate`.'],
    ['`room.rooms`', 'Phòng phỏng vấn. `code` là mã phòng 8 ký tự; `doc_state` là bản chụp nhị phân của tài liệu Yjs; `final_code`, `rating`, `feedback`, `ended_at` được ghi khi buổi phỏng vấn kết thúc; `status` là `open` hoặc `ended`.'],
    ['`room.submissions`', 'Lịch sử nộp bài của một phòng: người nộp, ngôn ngữ, số test đạt trên tổng số. Xoá phòng thì xoá theo (ON DELETE CASCADE).'],
    ['`problem.problems`', 'Đề bài: tên, độ khó (`easy`, `medium`, `hard`), mô tả. `created_by` để trống với đề mẫu của hệ thống.'],
    ['`problem.tests`', 'Bộ test của đề: thứ tự, dữ liệu vào, kết quả mong đợi; `is_sample` cho biết test có được hiển thị làm ví dụ hay không.'],
])
p('Việc thêm một đề cùng các test của nó được thực hiện trong một giao dịch, nên không bao giờ có đề được lưu mà thiếu test. Ràng buộc “phòng chỉ có một ứng viên” được bảo đảm ngay ở câu lệnh cập nhật có điều kiện `guest_id IS NULL`: nếu hai người vào cùng lúc, cơ sở dữ liệu chỉ cho đúng một người cập nhật thành công.')

h2('Thiết kế kiến trúc')
h3('Kiến trúc tổng thể')
p('Hình 2-18 thể hiện kiến trúc tổng thể. Đường đậm phía trên là mặt phẳng dữ liệu: kết nối WebRTC trực tiếp giữa hai trình duyệt. Phần phía dưới là mặt phẳng điều khiển: năm dịch vụ phía máy chủ, cơ sở dữ liệu và máy chủ STUN/TURN.')
fig('fig/f2-2.png', 'Kiến trúc tổng thể của hệ thống')
h3('Các dịch vụ')
tbl('Các dịch vụ phía máy chủ', [1500, 900, 4460, 2200], [
    ['Dịch vụ', 'Cổng', 'Trách nhiệm', 'Dữ liệu riêng'],
    ['Gateway', '8080', 'Cửa vào duy nhất: định tuyến HTTP theo tiền tố đường dẫn, chuyển tiếp WebSocket, phục vụ giao diện, tổng hợp tình trạng các dịch vụ.', 'Không có'],
    ['Auth', '4001', 'Đăng ký, đăng nhập bằng mật khẩu hoặc Google, cấp JWT.', 'Schema `auth`'],
    ['Room', '4002', 'Quản lý phòng, làm máy chủ báo hiệu WebRTC, điều phối chạy và nộp bài, cấp thông tin STUN/TURN.', 'Schema `room`'],
    ['Problem', '4003', 'Ngân hàng đề và bộ test.', 'Schema `problem`'],
    ['Judge', '4004', 'Biên dịch và chạy code có giới hạn, chấm theo bộ test.', 'Không có'],
])
h3('Các nguyên tắc thiết kế')
ul('**Mỗi dịch vụ là một tiến trình riêng** và chỉ giao tiếp với dịch vụ khác qua HTTP/JSON. Một dịch vụ ngừng hoạt động không kéo theo các dịch vụ khác; trang chính hiển thị tình trạng của từng dịch vụ.',
   '**Mỗi dịch vụ sở hữu một schema** trong PostgreSQL và không đọc bảng của dịch vụ khác [@newman]. Ví dụ, bảng phòng chỉ lưu mã định danh và tên của người tham gia tại thời điểm tạo, không có khoá ngoại sang bảng người dùng.',
   '**Xác thực phi tập trung:** dịch vụ Auth ký JWT; các dịch vụ còn lại tự kiểm tra chữ ký bằng khoá dùng chung nên không phải gọi Auth ở mỗi yêu cầu.',
   '**Lời gọi nội bộ có khoá riêng:** đường dẫn cấp test ẩn chỉ chấp nhận yêu cầu mang khoá nội bộ; Gateway xoá phần đầu này khỏi mọi yêu cầu từ bên ngoài và chặn mọi đường dẫn có chứa `/internal`.',
   '**Gateway không chứa nghiệp vụ:** Gateway chỉ định tuyến và chuyển tiếp, đúng với vai trò của mẫu API Gateway [@richardson].')

h2('Thiết kế truyền thông')
h3('Giao thức báo hiệu')
p('Kênh báo hiệu là một kết nối WebSocket tại đường dẫn `/ws`. Mọi tin nhắn đều ở dạng JSON có trường `type`. Tin đầu tiên của mỗi kết nối bắt buộc là tin xác thực và phải được gửi trong vòng 8 giây, nếu không máy chủ đóng kết nối. Bảng 2-11 liệt kê các loại tin.')
tbl('Các loại tin nhắn trên kênh báo hiệu', [1900, 1900, 5260], [
    ['Loại tin', 'Chiều', 'Ý nghĩa'],
    ['`auth`', 'Trình duyệt → máy chủ', 'Xin vào phòng: mang JWT và mã phòng.'],
    ['`joined`', 'Máy chủ → trình duyệt', 'Đã vào phòng: thông tin phòng, danh sách người đang có mặt, bản chụp tài liệu.'],
    ['`peer-joined`, `peer-left`', 'Máy chủ → trình duyệt', 'Người còn lại vừa vào hoặc vừa rời phòng.'],
    ['`signal`', 'Hai chiều (chuyển tiếp)', 'Gói báo hiệu WebRTC: bản mô tả SDP, ứng viên ICE, hoặc yêu cầu dò lại đường truyền.'],
    ['`relay`', 'Hai chiều (chuyển tiếp)', 'Dữ liệu code gửi vòng qua máy chủ khi kênh P2P chưa mở.'],
    ['`snapshot`', 'Trình duyệt → máy chủ', 'Bản chụp toàn bộ tài liệu để lưu vào cơ sở dữ liệu.'],
    ['`exec-start`, `exec-result`', 'Máy chủ → trình duyệt', 'Một lượt chạy hoặc chấm bắt đầu, kết thúc.'],
    ['`room-updated`, `room-ended`', 'Máy chủ → trình duyệt', 'Phòng đổi đề bài, có người mới, hoặc đã kết thúc.'],
    ['`error`', 'Máy chủ → trình duyệt', 'Bị từ chối kèm lý do; kết nối đóng với mã 4003.'],
])
p('Máy chủ không cần hiểu nội dung của tin `signal` và `relay`; nó chỉ chuyển nguyên vẹn cho người còn lại trong phòng. Để phát hiện kết nối chết, cứ 30 giây máy chủ gửi một khung ping; kết nối nào không trả lời trước lần ping kế tiếp sẽ bị đóng.')
h3('Đồng bộ nội dung code và đường dự phòng')
p('Nội dung code, danh sách đánh dấu, tin nhắn và ngôn ngữ đang chọn đều nằm trong một tài liệu Yjs. Mỗi thay đổi sinh ra một bản cập nhật và được gửi cho người kia theo một trong hai đường như ở Hình 2-19. Đường chính là RTCDataChannel. Khi kênh này chưa mở (đang thiết lập kết nối, hoặc mạng chặn UDP), dữ liệu được mã hoá base64 và gửi vòng qua WebSocket. Do bản cập nhật của CRDT có thể áp dụng theo thứ tự bất kỳ và áp dụng trùng không gây hại [@shapiro], việc chuyển qua lại giữa hai đường không cần cơ chế đồng bộ nào thêm: ngay khi kênh P2P mở, mỗi bên gửi toàn bộ trạng thái hiện có cho bên kia một lần.')
fig('fig/f2-7.png', 'Hai đường đi của dữ liệu soạn thảo')
p('Máy chủ không tham gia phân xử nội dung. Nó chỉ giữ một bản chụp của tài liệu, do trình duyệt gửi lên sau 1,5 giây ngừng gõ, để người vào sau hoặc tải lại trang không mất code.')
h3('Định dạng dữ liệu trên kênh ngang hàng')
tbl('Các loại gói tin trên RTCDataChannel', [2300, 2000, 4760], [
    ['Loại', 'Dạng', 'Nội dung'],
    ['Cập nhật tài liệu', 'Nhị phân, byte đầu = 0', 'Bản cập nhật Yjs: nội dung code, đánh dấu, tin nhắn, ngôn ngữ.'],
    ['Cập nhật trạng thái tạm thời', 'Nhị phân, byte đầu = 1', 'Tên, màu, vị trí con trỏ và vùng đang bôi đen của một người.'],
    ['Trạng thái thiết bị', 'Chuỗi JSON', 'Micro, camera, chia sẻ màn hình đang bật hay tắt, để bên kia hiển thị đúng.'],
])
p('Vị trí của mỗi vùng đánh dấu được lưu dưới dạng *vị trí tương đối*, tức bám vào ký tự chứ không phải số thứ tự. Khi có người gõ thêm ở phía trên, vùng đánh dấu tự trôi theo đúng đoạn code ban đầu.')

h2('Thiết kế giao diện lập trình')
p('Mọi yêu cầu từ trình duyệt đều đi qua Gateway với tiền tố `/api`. Bảng 2-13 liệt kê các điểm cuối chính.')
tbl('Các điểm cuối chính của hệ thống', [1550, 3300, 1350, 2860], [
    ['Phương thức', 'Đường dẫn', 'Dịch vụ', 'Chức năng'],
    ['POST', '`/api/auth/register`, `/api/auth/login`', 'Auth', 'Đăng ký, đăng nhập'],
    ['POST', '`/api/auth/google`', 'Auth', 'Đăng nhập bằng Google'],
    ['GET', '`/api/auth/me`', 'Auth', 'Thông tin người dùng hiện tại'],
    ['GET, POST', '`/api/problems`', 'Problem', 'Danh sách đề, thêm đề'],
    ['GET, DELETE', '`/api/problems/:id`', 'Problem', 'Chi tiết đề (không gồm test ẩn), xoá đề'],
    ['GET, POST', '`/api/rooms`', 'Room', 'Danh sách phòng của tôi, tạo phòng'],
    ['GET, PATCH, DELETE', '`/api/rooms/:code`', 'Room', 'Chi tiết phòng, đổi đề, xoá phòng'],
    ['POST', '`/api/rooms/:code/run`', 'Room → Judge', 'Chạy thử'],
    ['POST', '`/api/rooms/:code/submit`', 'Room → Judge → Problem', 'Nộp bài'],
    ['POST', '`/api/rooms/:code/end`', 'Room', 'Kết thúc và đánh giá'],
    ['GET', '`/api/ice`', 'Room', 'Danh sách máy chủ STUN/TURN kèm mật khẩu tạm'],
    ['GET', '`/api/health`', 'Gateway', 'Tình trạng của năm dịch vụ'],
    ['WebSocket', '`/ws`', 'Room', 'Kênh báo hiệu'],
])

h2('Thiết kế bảo mật')
ul('**Mật khẩu** được băm bằng bcrypt [@provos]; tài khoản bị khoá tạm 10 phút sau 8 lần nhập sai.',
   '**Phiên làm việc** dùng JWT ký bằng HS256, hết hạn sau 7 ngày [@rfc7519]. Mọi điểm cuối và kết nối WebSocket đều kiểm tra token; các thao tác quản lý phòng còn kiểm tra người gọi có phải chủ phòng hay không.',
   '**Mã phòng** gồm 8 ký tự sinh bằng bộ sinh số ngẫu nhiên an toàn trên bảng 32 ký tự (đã bỏ các ký tự dễ nhìn nhầm), tương đương 40 bit ngẫu nhiên.',
   '**Dữ liệu ngang hàng** được WebRTC mã hoá bắt buộc bằng DTLS và SRTP [@rfc6347; @rfc3711].',
   '**Mật khẩu TURN** là loại dùng tạm, hết hạn sau 6 giờ, tính bằng HMAC từ một khoá bí mật chung giữa dịch vụ Room và coturn; khoá này không bao giờ được gửi về trình duyệt.',
   '**Code của người dùng** chạy trong tiến trình con riêng, không được truyền các biến môi trường chứa khoá bí mật, bị giới hạn thời gian chạy và dung lượng in ra. Khi triển khai bằng Docker, tiến trình này còn chạy dưới tài khoản quyền thấp, trong container chỉ đọc, không ra được Internet và bị giới hạn bộ nhớ, CPU, số tiến trình.',
   '**Nội dung do người dùng nhập** luôn được chèn vào trang dưới dạng văn bản thuần, không qua `innerHTML`, nên không thể bị thực thi như mã HTML hay JavaScript.')
h2('Kết luận chương')
p('Chương 2 đã xác định yêu cầu và phân tích, thiết kế hệ thống bằng các biểu đồ UML: biểu đồ ca sử dụng tổng quát cùng đặc tả bảy ca sử dụng chính, biểu đồ lớp, ba biểu đồ hoạt động và ba biểu đồ tuần tự cho các luồng đăng nhập, thiết lập kết nối ngang hàng và chấm bài; đồng thời trình bày lược đồ cơ sở dữ liệu, kiến trúc hai mặt phẳng với năm dịch vụ, giao thức báo hiệu, cơ chế đồng bộ có đường dự phòng và các biện pháp bảo mật. Chương 3 trình bày việc cài đặt và kết quả thử nghiệm.')

# =====================================================================================
h1('CÀI ĐẶT THỬ NGHIỆM VÀ PHÁT TRIỂN HỆ THỐNG')
h2('Môi trường và công cụ')
tbl('Môi trường phát triển và thử nghiệm', [3000, 6060], [
    ['Thành phần', 'Phiên bản, cấu hình'],
    ['Hệ điều hành', 'Windows 11'],
    ['Môi trường chạy phía máy chủ', 'Node.js 24.15'],
    ['Thư viện phía máy chủ', 'Express 5, ws 8, pg 8, jsonwebtoken 9, bcryptjs 3'],
    ['Cơ sở dữ liệu', 'PostgreSQL 18 (máy cá nhân), PostgreSQL 17 (ảnh Docker)'],
    ['Thư viện phía giao diện', 'Yjs 13, y-monaco, Monaco Editor 0.52, Vite 6'],
    ['Trình biên dịch cho máy chấm', 'Node.js, Python 3, g++ (C++17), JDK'],
    ['Trình duyệt thử nghiệm', 'Google Chrome'],
])
h2('Tổ chức mã nguồn')
p('Mã nguồn chia thành hai phần. Thư mục `services` chứa phần máy chủ: mỗi thư mục con là một dịch vụ với tệp chính `index.mjs`, cùng thư mục `common` chứa phần dùng chung (đọc cấu hình, kết nối cơ sở dữ liệu, khung HTTP, kiểm tra JWT, gọi dịch vụ khác). Thư mục `web/src` chứa phần giao diện, chia theo chức năng như ở Bảng 3-2. Toàn bộ hệ thống được khởi động trên máy cá nhân bằng một lệnh `npm start`; lệnh này chạy năm dịch vụ thành năm tiến trình riêng.')
tbl('Tổ chức mã nguồn phần giao diện', [2600, 6460], [
    ['Thư mục, tệp', 'Nội dung'],
    ['`rtc/signal-socket.js`', 'Kết nối WebSocket tới máy chủ, tự nối lại khi mất kết nối.'],
    ['`rtc/peer.js`, `rtc/peer-signal.js`', 'Kết nối WebRTC tới người kia và xử lý các gói báo hiệu.'],
    ['`rtc/room-link.js`', 'Ghép hai loại kết nối trên, chọn đường gửi dữ liệu.'],
    ['`collab/`', 'Tài liệu dùng chung (Yjs) và đánh dấu vùng code.'],
    ['`editor/`', 'Trình soạn code Monaco và con trỏ của người kia.'],
    ['`pages/room/`', 'Trang phòng phỏng vấn; mỗi khu vực trên màn hình là một tệp.'],
    ['`pages/dashboard/`, `pages/auth.js`', 'Trang chính, trang đăng nhập và đăng ký.'],
])

h2('Cài đặt các thành phần chính')
h3('Gateway và chuyển tiếp WebSocket')
p('Gateway được viết trực tiếp bằng mô-đun `http` và `net` của Node.js, không dùng thư viện proxy. Với yêu cầu HTTP, Gateway tìm dịch vụ đích theo tiền tố đường dẫn rồi nối luồng dữ liệu của yêu cầu và phản hồi. Với WebSocket, Gateway mở một kết nối TCP tới dịch vụ Room, gửi lại nguyên văn yêu cầu nâng cấp của trình duyệt, rồi nối hai socket với nhau; từ đó Gateway chỉ chuyển byte qua lại mà không cần hiểu giao thức WebSocket.')
code(CODE_PROXY)
h3('Máy chủ báo hiệu')
p('Dịch vụ Room giữ trong bộ nhớ một bảng ánh xạ từ mã phòng tới các kết nối WebSocket đang mở trong phòng đó. Sau khi một kết nối đã xác thực, việc xử lý tin nhắn rất gọn: tin `signal` và `relay` được chuyển nguyên vẹn cho người còn lại, tin `snapshot` được ghi vào cơ sở dữ liệu.')
code(CODE_SIGNAL)
h3('Kết nối ngang hàng')
p('Lớp `Peer` bọc một đối tượng `RTCPeerConnection`. Đoạn mã dưới đây thể hiện những điểm chính của thiết kế ở mục 2.4.2: kênh dữ liệu được hai bên tự tạo với cùng số hiệu, bên khởi tạo mở sẵn hai đường âm thanh và video, các ứng viên ICE được gửi dần qua kênh báo hiệu, và đường truyền hỏng thì được dò lại.')
code(CODE_PEER)
p('Lớp `RoomLink` ghép kết nối WebSocket với kết nối ngang hàng và là nơi quyết định dữ liệu đi đường nào. Các phần còn lại của giao diện chỉ gọi `sendPeer` mà không cần biết dữ liệu đang đi trực tiếp hay đi vòng.')
code(CODE_LINK)
h3('Soạn code chung')
p('Tài liệu dùng chung được nối với trình soạn thảo Monaco thông qua thư viện `y-monaco`. Mỗi thay đổi tại chỗ sinh ra sự kiện `update`; bản cập nhật được gắn thêm một byte loại tin rồi gửi đi. Nhãn `REMOTE` đánh dấu những thay đổi đến từ người kia để không gửi ngược lại.')
code(CODE_COLLAB)
h3('Máy chấm')
p('Với mỗi lượt chạy, dịch vụ Judge tạo một thư mục tạm, ghi tệp nguồn, biên dịch (với C++ và Java) rồi chạy chương trình trong một tiến trình con. Tiến trình con chỉ nhận một tập biến môi trường tối thiểu, bị dừng cùng mọi tiến trình mà nó sinh ra khi quá thời gian hoặc in ra quá nhiều, và thư mục tạm luôn được xoá sau khi chạy xong. Bảng 3-3 liệt kê các giới hạn.')
tbl('Các giới hạn của máy chấm', [4200, 4860], [
    ['Giới hạn', 'Giá trị'],
    ['Thời gian chạy mỗi test', '5 giây (Java: 8 giây)'],
    ['Tổng thời gian chạy cho một lần nộp', '30 giây; các test còn lại bị bỏ qua'],
    ['Dung lượng in ra', '100 KB'],
    ['Kích thước code, dữ liệu vào', '64 KB mỗi loại'],
    ['Số lượt chấm đồng thời, số lượt chờ', '2 lượt chạy, 20 lượt chờ'],
    ['Bộ nhớ', '256 MB cho JavaScript và Java; 1 GB cho cả container khi chạy bằng Docker'],
])
p('Kết quả in ra được chuẩn hoá trước khi so sánh (bỏ ký tự về đầu dòng, khoảng trắng cuối dòng và dòng trống cuối) nên in thừa một dấu xuống dòng vẫn được tính là đúng. Mỗi test nhận một trong các trạng thái: đúng, sai kết quả, quá thời gian, lỗi khi chạy, in ra quá nhiều, hoặc bị bỏ qua.')
h3('Đăng nhập bằng Google')
p('Phía giao diện tải thư viện Google Identity Services và vẽ nút đăng nhập khi hệ thống đã được cấu hình mã ứng dụng; nếu chưa cấu hình hoặc mạng chặn Google thì trang đăng nhập chỉ còn thư điện tử và mật khẩu. Phía máy chủ, dịch vụ Auth cài đặt đúng luồng ở mục 2.6. Do Auth phải gọi ra Google để kiểm tra token, trong cấu hình Docker dịch vụ này được nối thêm vào mạng có đường ra Internet.')

h2('Kết quả giao diện')
p('Giao diện dùng tông trắng làm chủ đạo với màu nhấn xanh dương đậm. Các hình trong mục này được chụp từ hệ thống đang chạy, với hai tài khoản thử nghiệm: một người phỏng vấn và một ứng viên. Hình ảnh camera trong các ảnh chụp là luồng video giả lập của trình duyệt dùng cho kiểm thử.')
fig('shots/01-login.png', 'Trang đăng nhập', **SHOT)
fig('shots/02-register.png', 'Trang đăng ký với lựa chọn vai trò', **SHOT)
p('Sau khi đăng nhập, người phỏng vấn thấy trang chính như ở Hình 3-3: khối tạo buổi phỏng vấn, danh sách các buổi đã tạo cùng kết quả nộp bài gần nhất và điểm đánh giá, ngân hàng đề, và dòng tình trạng của năm dịch vụ ở cuối trang. Trang chính của ứng viên (Hình 3-4) chỉ có ô nhập mã phòng và danh sách các buổi đã tham gia.')
fig('shots/03-dashboard-interviewer.png', 'Trang chính của người phỏng vấn', width_in=5.6, **SHOTT)
fig('shots/04-dashboard-candidate.png', 'Trang chính của ứng viên', **SHOTT)
fig('shots/15-add-problem.png', 'Hộp thoại thêm đề bài cùng bộ test', **SHOT)
p('Hình 3-6 là phòng phỏng vấn nhìn từ phía người phỏng vấn. Cột trái là đề bài; ở giữa là trình soạn code, phía dưới là kết quả chấm; cột phải là video của hai người, các nút điều khiển thiết bị và bảng thông số đường truyền. Thanh trên cùng cho biết ai đang trực tuyến và trạng thái kết nối. Trong hình, ứng viên vừa nộp bài và đạt 5 trên 5 test; nhãn tên của ứng viên hiện ngay tại vị trí con trỏ của họ trong trình soạn thảo.')
fig('shots/07-room-submit.png', 'Phòng phỏng vấn: soạn code chung, video và kết quả chấm', **SHOT)
fig('shots/06-room-run.png', 'Chạy thử với dữ liệu vào tự nhập và danh sách đánh dấu (phía ứng viên)', **SHOT)
fig('shots/08-chat.png', 'Trao đổi bằng tin nhắn trong phòng', **SHOT)
p('Khi bấm vào video của người kia, khung video được phóng lớn và trình soạn thảo thu hẹp lại (Hình 3-9), phù hợp với lúc hai người trò chuyện hoặc khi ứng viên chia sẻ màn hình.')
fig('shots/11-wide-video.png', 'Chế độ phóng lớn video', **SHOT)
fig('shots/12-end-dialog.png', 'Hộp thoại kết thúc buổi phỏng vấn và đánh giá', **SHOT)
p('Sau khi kết thúc, cả hai người đều xem lại được code cuối cùng và lịch sử nộp bài; riêng điểm đánh giá và nhận xét chỉ hiển thị cho người phỏng vấn (Hình 3-11).')
fig('shots/13-ended-interviewer.png', 'Trang xem lại buổi phỏng vấn đã kết thúc (phía người phỏng vấn)', width_in=5.4, **SHOTT)

h2('Thử nghiệm')
h3('Kịch bản và môi trường thử nghiệm')
p('Hệ thống được thử nghiệm trên một máy tính chạy Windows 11 với đầy đủ năm dịch vụ và PostgreSQL. Hai phiên trình duyệt Google Chrome độc lập đóng vai người phỏng vấn và ứng viên, được điều khiển tự động theo một kịch bản cố định: tạo phòng, vào phòng, dán lời giải, nhắn tin, đánh dấu, chạy thử, nộp bài, kết thúc. Camera và micro dùng thiết bị giả lập của trình duyệt. Các điểm cuối được kiểm tra thêm bằng các yêu cầu HTTP gửi trực tiếp. Vì hai phiên trình duyệt nằm trên cùng một máy, các số liệu đường truyền dưới đây phản ánh điều kiện mạng lý tưởng.')
h3('Kết quả thử nghiệm chức năng')
tbl('Kết quả thử nghiệm chức năng', [800, 3500, 3560, 1200], [
    ['STT', 'Trường hợp thử', 'Kết quả quan sát', 'Đánh giá'],
    ['1', 'Đăng ký hai tài khoản với hai vai trò, đăng nhập', 'Nhận được JWT và thông tin người dùng', 'Đạt'],
    ['2', 'Người phỏng vấn tạo phòng có đề bài', 'Phòng được tạo với mã 8 ký tự, tự chuyển vào phòng', 'Đạt'],
    ['3', 'Ứng viên vào phòng bằng đường liên kết', 'Hai bên thấy nhau trực tuyến; trạng thái “Đã kết nối trực tiếp (P2P)”', 'Đạt'],
    ['4', 'Ứng viên dán lời giải vào trình soạn thảo', 'Nội dung xuất hiện ở phía người phỏng vấn, kèm con trỏ có tên ứng viên', 'Đạt'],
    ['5', 'Hai người nhắn tin cho nhau', 'Tin nhắn hiện ở cả hai phía kèm tên và giờ gửi', 'Đạt'],
    ['6', 'Người phỏng vấn đánh dấu một dòng code kèm câu hỏi', 'Dòng được tô màu ở cả hai phía; danh sách đánh dấu có thêm một mục', 'Đạt'],
    ['7', 'Chạy thử với dữ liệu vào tự nhập', 'Kết quả in ra đúng, hiện cho cả hai người', 'Đạt'],
    ['8', 'Nộp bài với lời giải đúng', 'Đạt 5/5 test, gồm 2 test ví dụ và 3 test ẩn', 'Đạt'],
    ['9', 'Nộp bài với lời giải sai', 'Đạt 2/5 test; test ẩn không lộ dữ liệu', 'Đạt'],
    ['10', 'Kết thúc buổi, chấm 4/5 và ghi nhận xét', 'Phòng đóng với cả hai người; code cuối và lịch sử nộp bài được lưu', 'Đạt'],
    ['11', 'Ứng viên xem lại buổi đã kết thúc', 'Thấy code và lịch sử nộp bài, không thấy điểm và nhận xét', 'Đạt'],
])
h3('Kết quả đo đường truyền ngang hàng')
p('Bảng thông số đường truyền trong phòng lấy số liệu từ hàm `getStats()` của `RTCPeerConnection`: cặp ứng viên ICE đang được chọn, giao thức, độ trễ khứ hồi, số gói mất và số byte đã truyền. Hình 3-12 và Bảng 3-5 ghi lại số liệu trong lần thử nghiệm.')
fig('shots/10-stats.png', 'Bảng thông số đường truyền trong phòng', width_in=2.3, **SHOT)
tbl('Số liệu đường truyền ngang hàng trong lần thử nghiệm', [3600, 5460], [
    ['Thông số', 'Giá trị đo được'],
    ['Loại đường truyền', 'Trực tiếp (P2P)'],
    ['Giao thức tầng giao vận', 'UDP'],
    ['Cặp ứng viên ICE được chọn', 'host ↔ host'],
    ['Độ trễ khứ hồi', '1 ms'],
    ['Tỉ lệ mất gói', '0,0 %'],
    ['Tốc độ gửi và nhận', 'Khoảng 510 kbps mỗi chiều'],
    ['Video nhận được', '640 × 480, 20 hình/giây'],
    ['Đường đi của dữ liệu code', 'Trực tiếp (RTCDataChannel)'],
    ['Thời gian từ lúc ứng viên mở trang đến lúc nối xong P2P', 'Khoảng 1,0 giây (hai lần đo: 1,01 và 1,05 giây)'],
])
p('Kết quả xác nhận hai điểm cốt lõi của đề tài: dữ liệu đa phương tiện và dữ liệu soạn thảo đi trực tiếp giữa hai trình duyệt, không qua máy chủ, và đường truyền dùng giao thức UDP. Cặp ứng viên `host ↔ host` là đúng với dự kiến vì hai phiên trình duyệt ở trên cùng một máy.')
h3('Kết quả thử nghiệm máy chấm')
tbl('Kết quả chấm cùng một đề với bốn ngôn ngữ', [2400, 1500, 2700, 2460], [
    ['Ngôn ngữ', 'Kết quả', 'Thời gian chạy mỗi test', 'Tổng thời gian phản hồi'],
    ['JavaScript (Node.js)', '5/5', '86 – 108 ms', 'Khoảng 0,5 giây'],
    ['Python 3', '5/5', '75 – 104 ms', '0,45 giây'],
    ['C++17 (g++)', '5/5', '29 – 33 ms (test đầu: 1,3 giây)', '8,2 giây, gồm thời gian biên dịch'],
    ['Java', '5/5', '170 – 275 ms', '2,2 giây, gồm thời gian biên dịch'],
])
p('C++ cho thời gian chạy mỗi test ngắn nhất nhưng tổng thời gian phản hồi dài nhất do phải biên dịch; test đầu tiên chậm hơn hẳn vì hệ điều hành kiểm tra tệp thực thi vừa được tạo. Bảng 3-7 ghi lại phản ứng của máy chấm với các chương trình có lỗi.')
tbl('Phản ứng của máy chấm với chương trình có lỗi', [3300, 5760], [
    ['Chương trình thử', 'Kết quả quan sát'],
    ['Vòng lặp vô hạn', 'Bị dừng sau 5,4 giây, báo quá thời gian'],
    ['In ra vô hạn', 'Bị dừng sau 0,4 giây khi vượt 100 KB, báo in ra quá nhiều'],
    ['Lỗi khi chạy (chia cho 0, Python)', 'Trả về thông báo lỗi của trình thông dịch, mã thoát khác 0'],
    ['Lỗi biên dịch (C++, Java)', 'Trả về thông báo của trình biên dịch, không chạy test'],
    ['Đọc biến môi trường chứa khoá bí mật', 'Không đọc được biến nào'],
    ['Code dài hơn 64 KB', 'Bị từ chối với mã 413'],
])
h3('Kết quả thử nghiệm an toàn')
tbl('Kết quả thử nghiệm an toàn', [4300, 3560, 1200], [
    ['Trường hợp thử', 'Kết quả quan sát', 'Đánh giá'],
    ['Gọi giao diện lập trình không kèm token hoặc kèm token sai', 'Mã 401', 'Đạt'],
    ['Ứng viên gọi điểm cuối tạo phòng', 'Mã 403', 'Đạt'],
    ['Gọi từ bên ngoài vào đường dẫn nội bộ cấp test ẩn', 'Mã 404, yêu cầu không tới được dịch vụ', 'Đạt'],
    ['Nhập sai mật khẩu 10 lần liên tiếp', '8 lần đầu trả 401, từ lần thứ 9 trả 429', 'Đạt'],
    ['Gửi token Google giả tới điểm cuối đăng nhập Google', 'Mã 401', 'Đạt'],
    ['Kết quả test ẩn trả về trình duyệt', 'Chỉ có trạng thái và thời gian, không có dữ liệu', 'Đạt'],
])
h3('Nhận xét')
p('Các chức năng chính hoạt động đúng thiết kế. Quá trình thử nghiệm cũng phát hiện một lỗi ở máy chấm: khi chương trình in ra vô hạn, lệnh dừng tiến trình bị gọi lặp lại cho mỗi khúc dữ liệu nhận thêm, làm máy chủ quá tải trong nhiều chục giây. Lỗi đã được sửa bằng cách chỉ gọi lệnh dừng một lần và đóng ngay các ống đọc dữ liệu; sau khi sửa, trường hợp này được xử lý trong 0,4 giây như ở Bảng 3-7. Đây là minh chứng cho sự cần thiết của việc thử nghiệm với các đầu vào bất thường đối với thành phần chạy code của người dùng.')

h2('Triển khai')
p('Để hai máy ở hai mạng khác nhau dùng được hệ thống, phần máy chủ cần được đặt trên một máy có địa chỉ IP công khai và phục vụ qua HTTPS, vì trình duyệt chỉ cho phép truy cập camera và micro trên trang HTTPS hoặc trên `localhost`. Đề tài đã xây dựng cấu hình triển khai bằng Docker Compose như ở Hình 3-13.')
fig('fig/f3-1.png', 'Mô hình triển khai bằng Docker Compose')
ul('**Caddy** nhận kết nối HTTPS từ bên ngoài, tự xin và gia hạn chứng chỉ, rồi chuyển tiếp vào Gateway.',
   '**Hai mạng ảo:** mạng `internal` nối các dịch vụ với cơ sở dữ liệu và không có đường ra Internet; mạng `edge` nối Caddy với Gateway. Từ bên ngoài chỉ vào được qua Caddy (cổng 80, 443) và coturn.',
   '**coturn** dùng thẳng mạng của máy chủ vì cần mở cổng 3478 và một dải cổng UDP để chuyển tiếp; cấu hình chặn việc dùng TURN để truy cập các dải địa chỉ nội bộ của máy chủ.',
   '**Container Judge** chạy với hệ thống tệp chỉ đọc, bỏ gần hết đặc quyền, giới hạn 1 GB bộ nhớ, 1,5 CPU và 256 tiến trình; code của người dùng chạy dưới một tài khoản quyền thấp.',
   '**Một Dockerfile ba tầng:** tầng dựng giao diện, tầng chung cho bốn dịch vụ và tầng riêng cho Judge có thêm trình biên dịch.')
h2('Kết luận chương')
p('Chương 3 đã trình bày môi trường, cách cài đặt các thành phần chính, giao diện của sản phẩm và kết quả thử nghiệm. Kết quả đo cho thấy dữ liệu trong phòng phỏng vấn đi trực tiếp giữa hai trình duyệt trên giao thức UDP, đúng với mục tiêu của đề tài; các chức năng và biện pháp an toàn hoạt động đúng thiết kế trong phạm vi đã thử nghiệm.')

# =====================================================================================
h1x('KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN')
hb('1. Kết quả đạt được')
p('Đề tài đã xây dựng được CodeMeet, một ứng dụng phỏng vấn lập trình trực tuyến hoàn chỉnh cho hai người, và đạt được các mục tiêu đặt ra:')
ul('**Về giao thức UDP và mô hình P2P:** video, âm thanh, nội dung code, con trỏ và tin nhắn được truyền trực tiếp giữa hai máy qua WebRTC trên UDP. Số liệu do trình duyệt cung cấp xác nhận đường truyền là trực tiếp và dùng UDP. Máy chủ chỉ làm nhiệm vụ báo hiệu và cung cấp STUN/TURN.',
   '**Về kiến trúc hướng dịch vụ:** phần máy chủ gồm năm dịch vụ chạy thành năm tiến trình độc lập, mỗi dịch vụ có schema dữ liệu riêng, giao tiếp qua HTTP/JSON. Luồng nộp bài đi qua ba dịch vụ thể hiện rõ sự phối hợp giữa chúng.',
   '**Về chức năng:** đăng ký và đăng nhập bằng mật khẩu hoặc tài khoản Google, tạo và quản lý phòng, ngân hàng đề, gọi video, chia sẻ màn hình, soạn code chung, đánh dấu, nhắn tin, chạy thử và chấm tự động với bốn ngôn ngữ, đánh giá và xem lại buổi phỏng vấn.',
   '**Về độ tin cậy:** có đường dự phòng qua WebSocket khi kênh P2P chưa mở, tự nối lại khi mất kết nối máy chủ, tự dò lại đường truyền khi kết nối ngang hàng hỏng, và lưu bản chụp để tải lại trang không mất code.',
   '**Về an toàn:** mật khẩu được băm, mọi truy cập đều qua xác thực và phân quyền, test ẩn được bảo vệ bằng khoá nội bộ, code của người dùng chạy trong môi trường bị giới hạn.',
   '**Về triển khai:** hệ thống chạy được trên máy cá nhân bằng một lệnh và có sẵn cấu hình Docker Compose kèm HTTPS và máy chủ TURN.')
p('Qua đề tài, nhóm cũng hiểu sâu hơn về sự khác nhau giữa TCP và UDP trong thực tế, về cách các giao thức ICE, STUN, TURN phối hợp để hai máy sau NAT tìm thấy nhau, và về cách tổ chức một hệ thống gồm nhiều dịch vụ.')
hb('2. Hạn chế')
ul('Mỗi phòng chỉ có hai người. Kiến trúc nối thẳng từng cặp không phù hợp cho phòng đông người vì số kết nối tăng theo bình phương số người tham gia.',
   'Thử nghiệm mới thực hiện trong điều kiện mạng lý tưởng trên một máy. Hệ thống chưa được đo kiểm trên nhiều loại mạng và nhiều loại NAT khác nhau; tỉ lệ kết nối phải đi qua TURN trong thực tế chưa được khảo sát.',
   'Chức năng đăng nhập bằng Google mới được kiểm thử ở mức luồng xử lý và việc từ chối token không hợp lệ; cần cấu hình mã ứng dụng chính thức để vận hành với tài khoản thật.',
   'Ứng dụng chạy trong trình duyệt trên máy tính, chưa được đóng gói thành chương trình cài đặt độc lập. Giao diện chưa tối ưu cho điện thoại.',
   'Mức cô lập của máy chấm đủ cho đồ án và buổi trình diễn nhưng chưa đủ để mở cho người lạ dùng tự do: chưa dùng các cơ chế cô lập ở mức nhân hệ điều hành cho từng lượt chạy.',
   'Trạng thái trực tuyến của phòng nằm trong bộ nhớ của một tiến trình Room nên dịch vụ này chưa mở rộng theo chiều ngang được.',
   'Chưa có ghi hình buổi phỏng vấn, chưa có lịch hẹn và thông báo qua thư điện tử.')
hb('3. Hướng phát triển')
ul('**Đóng gói thành ứng dụng desktop cài đặt độc lập** bằng Electron hoặc Tauri, giữ nguyên phần lõi WebRTC, bổ sung thông báo hệ thống và phím tắt toàn cục.',
   '**Mở rộng số người trong phòng** (nhiều người phỏng vấn, người quan sát) bằng cách bổ sung máy chủ chuyển tiếp chọn lọc (SFU) cho luồng đa phương tiện, vẫn giữ kênh dữ liệu ngang hàng cho soạn thảo.',
   '**Đo kiểm trên mạng thực:** triển khai lên máy chủ công khai, thử nghiệm giữa nhiều nhà mạng và loại NAT, thống kê tỉ lệ nối trực tiếp so với qua TURN, độ trễ và mất gói; bổ sung điều chỉnh chất lượng video theo băng thông.',
   '**Tăng cường cô lập máy chấm** bằng container riêng cho từng lượt chạy hoặc các công cụ sandbox chuyên dụng, bổ sung giới hạn bộ nhớ theo từng ngôn ngữ.',
   '**Mở rộng dịch vụ Room theo chiều ngang** bằng cách đưa trạng thái phòng và việc phát tin ra một hệ thống trung gian như Redis.',
   '**Bổ sung chức năng nghiệp vụ:** ghi và phát lại quá trình gõ code, lịch hẹn phỏng vấn, bộ tiêu chí đánh giá, thêm ngôn ngữ lập trình và thống kê theo ứng viên.')

h1x('TÀI LIỆU THAM KHẢO')
B.append(('refs',))

BLOCKS = B
