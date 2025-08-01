import CryptoJS from 'crypto-js';

export function decryptResponse(encrypted: string): any {
  const key = process.env.NEXT_PUBLIC_ENCRYPTION_KEY!;
  const [ivHex, encryptedText] = encrypted.split(':');

  const keyBytes = CryptoJS.enc.Utf8.parse(key);
  const iv = CryptoJS.enc.Hex.parse(ivHex);

  const decrypted = CryptoJS.AES.decrypt(encryptedText, keyBytes, {
    iv: iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });

  const plaintext = decrypted.toString(CryptoJS.enc.Utf8);
  return JSON.parse(plaintext);
}
