// Usa só Web Crypto (sem node:crypto) pra funcionar tanto no runtime Node quanto no Edge do proxy.ts.

export const SESSION_COOKIE_NAME = "session";

async function hmacHex(secret: string, value: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(value));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function createSessionCookieValue(): Promise<string> {
  const payload = "ok";
  return `${payload}.${await hmacHex(process.env.SESSION_SECRET!, payload)}`;
}

export async function isValidSessionCookie(
  value: string | undefined | null,
): Promise<boolean> {
  if (!value) return false;
  const [payload, sig] = value.split(".");
  if (!payload || !sig) return false;

  const expected = await hmacHex(process.env.SESSION_SECRET!, payload);
  if (sig.length !== expected.length) return false;

  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= sig.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return diff === 0;
}
