import { customAlphabet } from "nanoid";

export const CODE_REGEX = /^[A-Za-z0-9]{6,8}$/;

const alphabet =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
const nano6 = customAlphabet(alphabet, 6);

export function generateRandomCode() {
  return nano6();
}

export function isValidUrl(url) {
  try {
    const u = new URL(url);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}
