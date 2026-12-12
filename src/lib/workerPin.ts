import crypto from "crypto";

const PIN_PREFIX = "PIN$";
const PIN_REGEX = /^\d{4}$/;

export function isValidWorkerPin(pin: string): boolean {
  return PIN_REGEX.test(pin.trim());
}

export function hashWorkerPin(pin: string): string {
  const clean = pin.trim();
  if (!isValidWorkerPin(clean)) {
    throw new Error("PIN must be exactly 4 digits.");
  }
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(clean, salt, 32).toString("hex");
  return `${PIN_PREFIX}${salt}$${derived}`;
}

export function verifyWorkerPin(pin: string, stored: string): boolean {
  const clean = pin.trim();
  if (!isValidWorkerPin(clean) || !stored.startsWith(PIN_PREFIX)) {
    return false;
  }

  const parts = stored.split("$");
  if (parts.length !== 3) return false;
  const [, salt, hashHex] = parts;
  if (!salt || !hashHex) return false;

  try {
    const derived = crypto.scryptSync(clean, salt, 32);
    const expected = Buffer.from(hashHex, "hex");
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export const PIN_STORAGE_PREFIX = PIN_PREFIX;
export const PIN_FAIL_MARKER = "PIN_FAIL";
export const LINK_REQUEST_MARKER = "LINK_REQ";
