export const SESSION_COOKIE_NAME = "logen_admin_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionPayload {
  sub: string;
  email: string;
  v: number;
  exp: number;
}

const DEFAULT_DEV_SECRET = "logen-local-dev-secret-change-me-32chars-min";

function getSecret(override?: string): string {
  if (override) return override;
  const envSecret = process.env.SESSION_SECRET?.trim() || "";
  if (process.env.NODE_ENV === "production") {
    if (
      !envSecret ||
      envSecret.length < 32 ||
      envSecret === DEFAULT_DEV_SECRET ||
      envSecret.startsWith("replace-with-")
    ) {
      throw new Error(
        "SESSION_SECRET must be configured with a random string (>= 32 chars) in production.",
      );
    }
    return envSecret;
  }
  return envSecret || DEFAULT_DEV_SECRET;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(str: string): Uint8Array | null {
  try {
    const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
    const binary = atob(padded);
    const out = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      out[i] = binary.charCodeAt(i);
    }
    return out;
  } catch {
    return null;
  }
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  const enc = new TextEncoder().encode(secret);
  return crypto.subtle.importKey(
    "raw",
    enc,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

export async function signSessionToken(
  payload: SessionPayload,
  secretOverride?: string,
): Promise<string> {
  const json = JSON.stringify(payload);
  const body = toBase64Url(new TextEncoder().encode(json));
  const key = await importHmacKey(getSecret(secretOverride));
  const sigBuffer = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(body),
  );
  const sig = toBase64Url(new Uint8Array(sigBuffer));
  return `${body}.${sig}`;
}

export async function verifySessionToken(
  token: string,
  secretOverride?: string,
): Promise<SessionPayload | null> {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  if (!body || !sig) return null;

  const sigBytes = fromBase64Url(sig);
  if (!sigBytes) return null;

  try {
    const key = await importHmacKey(getSecret(secretOverride));
    const sigCopy = new Uint8Array(sigBytes.length);
    sigCopy.set(sigBytes);
    const ok = await crypto.subtle.verify(
      "HMAC",
      key,
      sigCopy.buffer,
      new TextEncoder().encode(body),
    );
    if (!ok) return null;

    const payloadBytes = fromBase64Url(body);
    if (!payloadBytes) return null;
    const parsed = JSON.parse(new TextDecoder().decode(payloadBytes)) as SessionPayload;
    if (
      !parsed ||
      typeof parsed.sub !== "string" ||
      typeof parsed.email !== "string" ||
      typeof parsed.v !== "number" ||
      typeof parsed.exp !== "number"
    ) {
      return null;
    }

    const nowSec = Math.floor(Date.now() / 1000);
    if (parsed.exp <= nowSec) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}
