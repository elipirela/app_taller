import { randomBytes } from "node:crypto";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateTrackingId(): string {
  const suffix = Array.from(randomBytes(12), (byte) => ALPHABET[byte & 31]).join("");
  const year = new Date().getFullYear().toString().slice(-2);
  return `TL-${year}-${suffix}`;
}
