// Đọc khóa và chứng chỉ trong thư mục certs/ để Gateway mở máy chủ HTTPS.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from '../common/config.mjs';

const DIR = path.join(ROOT, 'certs');

// Trả về các tùy chọn cho https.createServer().
export function loadTlsOptions() {
  const keyFile = path.join(DIR, 'server.key');
  const certFile = path.join(DIR, 'server.crt');
  if (!fs.existsSync(keyFile) || !fs.existsSync(certFile)) {
    console.error('Chưa có chứng chỉ HTTPS. Hãy chạy "npm run cert" để tạo.');
    process.exit(1);
  }
  const serverCert = fs.readFileSync(certFile, 'utf8');
  const caCert = fs.readFileSync(path.join(DIR, 'ca.crt'), 'utf8');
  return {
    key: fs.readFileSync(keyFile, 'utf8'), // khóa bí mật của máy chủ, không bao giờ gửi đi
    // Máy chủ gửi cho trình duyệt cả "chuỗi chứng chỉ": chứng chỉ của mình, rồi chứng chỉ của CA đã ký nó.
    cert: serverCert + caCert,
    minVersion: 'TLSv1.2', // từ chối TLS 1.0 và 1.1 vì đã lỗi thời, không còn an toàn
  };
}

// Thông tin dễ đọc về chứng chỉ máy chủ, để hiển thị cho người dùng (xem /api/tls-info).
export function describeServerCert() {
  // X509Certificate: lớp có sẵn của Node để đọc các trường trong một chứng chỉ.
  const cert = new crypto.X509Certificate(fs.readFileSync(path.join(DIR, 'server.crt')));
  return {
    subject: cert.subject.replace(/\n/g, ', '), // chứng chỉ cấp cho ai
    issuer: cert.issuer.replace(/\n/g, ', '), // ai ký (CA)
    validFrom: cert.validFrom,
    validTo: cert.validTo,
    names: cert.subjectAltName, // các tên miền và địa chỉ IP mà chứng chỉ có hiệu lực
    fingerprint256: cert.fingerprint256, // "dấu vân tay": mã băm SHA-256 của cả chứng chỉ
  };
}
