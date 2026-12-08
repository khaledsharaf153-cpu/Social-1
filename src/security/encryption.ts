import CryptoJS from "crypto-js";
import { ENCRYPT_KEY } from "../config/config.js";

export function encryptValue(value: string, key: string = ENCRYPT_KEY): string {
  return CryptoJS.AES.encrypt(value, key).toString();
}

export function decryptValue(cipherValue: string, key: string = ENCRYPT_KEY) {
  return CryptoJS.AES.decrypt(cipherValue, key).toString(CryptoJS.enc.Utf8);
}
