// Đổi dữ liệu nhị phân (Uint8Array) sang chuỗi base64 và ngược lại.
// Cần vì JSON chỉ chứa được chữ: muốn gửi byte qua WebSocket dạng JSON thì phải mã hóa thành chữ.

export function toBase64(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary = binary + String.fromCharCode(bytes[i]); // mỗi byte thành một ký tự
  }
  return btoa(binary); // btoa: hàm có sẵn của trình duyệt, đổi chuỗi sang base64
}

export function fromBase64(text) {
  const binary = atob(text); // atob: đổi base64 về chuỗi
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}
