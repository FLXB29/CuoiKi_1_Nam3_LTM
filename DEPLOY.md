# Đưa CodeMeet lên máy chủ để demo qua Internet

Mục tiêu: hai máy ở hai mạng khác nhau mở cùng một đường link HTTPS và phỏng vấn được với nhau.

## Cần chuẩn bị

- Một máy chủ Linux (Ubuntu 22.04 hoặc 24.04) có **IP công khai**, tối thiểu 2 GB RAM.
- Một tên miền trỏ về IP đó. Không có tên miền thì dùng `sslip.io`: với IP `203.0.113.10`, tên miền là `203-0-113-10.sslip.io` (không phải đăng ký gì, vẫn xin được chứng chỉ HTTPS).

HTTPS là bắt buộc: trình duyệt chỉ cho mở camera và micro trên trang HTTPS.

## Bước 1. Mở cổng trên tường lửa của nhà cung cấp máy chủ

| Cổng | Giao thức | Dùng cho |
|---|---|---|
| 80, 443 | TCP | Trang web và xin chứng chỉ HTTPS |
| 3478 | UDP và TCP | STUN/TURN |
| 49160-49200 | UDP | Dải cổng chuyển tiếp của TURN |

Nếu máy chủ bật `ufw`:

```bash
sudo ufw allow 80,443,3478/tcp
sudo ufw allow 3478/udp
sudo ufw allow 49160:49200/udp
```

## Bước 2. Cài Docker

```bash
curl -fsSL https://get.docker.com | sudo sh
```

## Bước 3. Chép mã nguồn lên máy chủ

Từ máy Windows (PowerShell), đứng ở thư mục chứa `interview-platform`:

```powershell
scp -r interview-platform root@IP_MAY_CHU:/opt/codemeet
```

Không cần chép `node_modules` và `web/dist` (Docker tự build). Có thể xóa hai thư mục đó trước khi chép cho nhanh.

## Bước 4. Tạo file `.env` trên máy chủ

```bash
cd /opt/codemeet
cat > .env <<EOF
JWT_SECRET=$(openssl rand -hex 32)
INTERNAL_KEY=$(openssl rand -hex 32)
TURN_SECRET=$(openssl rand -hex 32)
PGPASSWORD=$(openssl rand -hex 16)
DOMAIN=203-0-113-10.sslip.io
PUBLIC_IP=203.0.113.10
EOF
```

Sửa `DOMAIN` và `PUBLIC_IP` thành giá trị thật của bạn. Muốn có nút đăng nhập Google thì thêm dòng `GOOGLE_CLIENT_ID=...` và khai báo `https://TEN_MIEN` trong Google Cloud Console (xem README.md). Đừng dùng lại file `.env` trên máy cá nhân: máy chủ cần bộ khóa riêng.

## Bước 5. Chạy

```bash
docker compose up -d --build
docker compose ps
docker compose logs -f --tail=50
```

Lần build đầu mất vài phút. Khi xong, mở `https://TEN_MIEN_CUA_BAN`.

## Kiểm tra trước buổi demo

1. Trang chính, phần "Tình trạng dịch vụ" ở cuối: cả 5 mục màu xanh.
2. Hai máy khác mạng (ví dụ một máy dùng Wi-Fi, một máy phát 4G từ điện thoại) cùng vào một phòng.
3. Trong phòng, mục "Thông số đường truyền":
   - `Trực tiếp (P2P)` với giao thức `UDP`: hai máy nối thẳng với nhau.
   - `Qua máy chủ TURN`: mạng của một bên không cho nối thẳng, dữ liệu đi vòng qua máy chủ. Cuộc gọi vẫn chạy, và đây là tình huống đáng nêu trong báo cáo.
4. Mở thêm `chrome://webrtc-internals` (Brave: `brave://webrtc-internals`) để xem chi tiết các ICE candidate và cặp đang dùng.

## Lệnh hay dùng

```bash
docker compose logs judge --tail=100     # xem log một service
docker compose restart room              # khởi động lại một service
docker compose up -d --build             # cập nhật sau khi sửa mã nguồn
docker compose down                      # dừng (dữ liệu vẫn còn)
docker compose down -v                   # dừng và xóa sạch dữ liệu
```

## Giới hạn cần biết

- Code của người dùng chạy trong container riêng: không ra được Internet, bị giới hạn RAM, CPU, số tiến trình, thời gian, chạy dưới tài khoản quyền thấp. Mức này đủ cho đồ án và buổi demo, **chưa đủ** để mở cho người lạ dùng tự do.
- Phòng chỉ có 2 người. Kiến trúc nối thẳng từng cặp không phù hợp cho phòng đông người.
