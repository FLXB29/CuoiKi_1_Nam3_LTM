// Tạo chứng chỉ để Gateway chạy HTTPS trên máy cá nhân hoặc trong mạng nội bộ.
// Chạy:  npm run cert     (npm start cũng tự chạy file này ở lần đầu)
//
// Kết quả nằm trong thư mục certs/ ở gốc dự án:
//   ca.key, ca.crt          "tổ chức chứng thực" (CA) của riêng dự án: khóa bí mật và chứng chỉ tự ký
//   server.key, server.crt  khóa bí mật và chứng chỉ của máy chủ, do CA ở trên ký
//
// Trình duyệt tin một trang HTTPS khi chứng chỉ của trang được ký bởi một CA mà máy đã tin.
// CA của dự án chưa được máy nào tin, nên trình duyệt sẽ cảnh báo cho tới khi cài ca.crt vào máy (xem README).
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import forge from 'node-forge'; // thư viện tạo chứng chỉ X.509 (Node có sẵn phần đọc, chưa có phần tạo)
import { ROOT } from '../common/config.mjs';

const pki = forge.pki;
const DIR = path.join(ROOT, 'certs');
const DAY = 24 * 60 * 60 * 1000;

// Tạo một cặp khóa RSA 2048 bit: khóa bí mật (giữ kín) và khóa công khai (đưa vào chứng chỉ).
function newKeyPair() {
  const pair = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  });
  return { privatePem: pair.privateKey, privateKey: pki.privateKeyFromPem(pair.privateKey), publicKey: pki.publicKeyFromPem(pair.publicKey) };
}

// Tạo một chứng chỉ: gắn "tên chủ thể" với khóa công khai, rồi ký bằng khóa bí mật của bên cấp.
function makeCert(subjectName, issuerName, publicKey, signingKey, days, extensions) {
  const cert = pki.createCertificate();
  cert.publicKey = publicKey;
  cert.serialNumber = '01' + crypto.randomBytes(8).toString('hex'); // số sê-ri ngẫu nhiên
  cert.validity.notBefore = new Date(Date.now() - DAY); // lùi 1 ngày phòng đồng hồ các máy lệch nhau
  cert.validity.notAfter = new Date(Date.now() + days * DAY);
  cert.setSubject([{ name: 'commonName', value: subjectName }, { name: 'organizationName', value: 'CodeMeet' }]);
  cert.setIssuer([{ name: 'commonName', value: issuerName }, { name: 'organizationName', value: 'CodeMeet' }]);
  cert.setExtensions(extensions);
  cert.sign(signingKey, forge.md.sha256.create()); // chữ ký: băm SHA-256 rồi ký bằng RSA
  return cert;
}

// Các tên và địa chỉ mà chứng chỉ máy chủ có hiệu lực. Trình duyệt so địa chỉ trên thanh địa chỉ với danh sách này.
function serverNames() {
  const names = [{ type: 2, value: 'localhost' }, { type: 7, ip: '127.0.0.1' }, { type: 7, ip: '::1' }]; // 2 = tên miền, 7 = địa chỉ IP
  // Thêm các địa chỉ IPv4 trong mạng nội bộ của máy này, để máy khác trong mạng mở được https://192.168.x.x:8443
  for (const list of Object.values(os.networkInterfaces())) {
    for (const item of list || []) {
      if (item.family === 'IPv4' && !item.internal) names.push({ type: 7, ip: item.address });
    }
  }
  return names;
}

const CA_NAME = 'CodeMeet Local CA';
fs.mkdirSync(DIR, { recursive: true });

// 1. CA: đã có thì dùng lại (để chứng chỉ CA đã cài vào máy vẫn còn hiệu lực), chưa có thì tạo mới.
let caKey;
if (fs.existsSync(path.join(DIR, 'ca.key')) && fs.existsSync(path.join(DIR, 'ca.crt'))) {
  caKey = pki.privateKeyFromPem(fs.readFileSync(path.join(DIR, 'ca.key'), 'utf8'));
} else {
  const ca = newKeyPair();
  caKey = ca.privateKey;
  // Chứng chỉ CA tự ký cho chính nó (chủ thể = bên cấp). basicConstraints cA=true: được phép ký chứng chỉ khác.
  const caCert = makeCert(CA_NAME, CA_NAME, ca.publicKey, ca.privateKey, 3650, [
    { name: 'basicConstraints', cA: true, critical: true },
    { name: 'keyUsage', keyCertSign: true, cRLSign: true, critical: true },
  ]);
  fs.writeFileSync(path.join(DIR, 'ca.key'), ca.privatePem);
  fs.writeFileSync(path.join(DIR, 'ca.crt'), pki.certificateToPem(caCert));
  console.log('Đã tạo CA mới: certs/ca.crt');
}

// 2. Chứng chỉ máy chủ: luôn tạo mới, do CA ký. Hạn 1 năm.
const names = serverNames();
const server = newKeyPair();
const serverCert = makeCert('localhost', CA_NAME, server.publicKey, caKey, 365, [
  { name: 'basicConstraints', cA: false },
  { name: 'keyUsage', digitalSignature: true, keyEncipherment: true },
  { name: 'extKeyUsage', serverAuth: true }, // chỉ dùng để xác thực máy chủ
  { name: 'subjectAltName', altNames: names },
]);
fs.writeFileSync(path.join(DIR, 'server.key'), server.privatePem);
fs.writeFileSync(path.join(DIR, 'server.crt'), pki.certificateToPem(serverCert));

const shown = names.map((n) => n.value || n.ip).join(', ');
console.log('Đã tạo chứng chỉ máy chủ: certs/server.crt, dùng được cho: ' + shown);
