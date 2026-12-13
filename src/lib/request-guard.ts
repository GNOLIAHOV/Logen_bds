import { NextResponse } from "next/server";

export type JsonBodyResult =
  | { ok: true; data: unknown }
  | { ok: false; response: NextResponse };

export async function readJsonBodyWithLimit(
  req: Request,
  maxBytes = 64 * 1024,
): Promise<JsonBodyResult> {
  const contentLengthHeader = req.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredLength = Number(contentLengthHeader);
    if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
      return {
        ok: false,
        response: NextResponse.json(
          { error: "Dữ liệu gửi lên vượt quá kích thước cho phép." },
          { status: 413 },
        ),
      };
    }
  }

  let rawText: string;
  try {
    if (req.body) {
      const reader = req.body.getReader();
      const chunks: Uint8Array[] = [];
      let totalBytes = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          totalBytes += value.byteLength;
          if (totalBytes > maxBytes) {
            await reader.cancel().catch(() => {});
            return {
              ok: false,
              response: NextResponse.json(
                { error: "Dữ liệu gửi lên vượt quá kích thước cho phép." },
                { status: 413 },
              ),
            };
          }
          chunks.push(value);
        }
      }
      const combined = new Uint8Array(totalBytes);
      let offset = 0;
      for (const chunk of chunks) {
        combined.set(chunk, offset);
        offset += chunk.byteLength;
      }
      rawText = new TextDecoder().decode(combined);
    } else {
      rawText = await req.text();
    }
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 }),
    };
  }

  if (Buffer.byteLength(rawText, "utf8") > maxBytes) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Dữ liệu gửi lên vượt quá kích thước cho phép." },
        { status: 413 },
      ),
    };
  }

  try {
    const parsed: unknown = JSON.parse(rawText);
    return { ok: true, data: parsed };
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 }),
    };
  }
}

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

function getExpectedHost(req: Request): string {
  if (process.env.TRUST_PROXY === "true") {
    const forwardedHost = req.headers.get("x-forwarded-host")?.split(",")[0]?.trim().toLowerCase();
    if (forwardedHost) return forwardedHost;
  }
  const hostHeader = req.headers.get("host")?.trim().toLowerCase();
  if (hostHeader) return hostHeader;
  try {
    return new URL(req.url).host.toLowerCase();
  } catch {
    return "";
  }
}

function isMatchingOriginUrl(rawUrl: string, expectedHost: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.host.toLowerCase() !== expectedHost) return false;
    if (process.env.NODE_ENV === "production" && parsed.protocol !== "https:") {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function isSameOriginRequest(req: Request): boolean {
  if (!MUTATING_METHODS.has(req.method.toUpperCase())) {
    return true;
  }

  const expectedHost = getExpectedHost(req);
  if (!expectedHost) {
    return false;
  }

  const originHeader = req.headers.get("origin")?.trim();
  if (originHeader) {
    return isMatchingOriginUrl(originHeader, expectedHost);
  }

  const secFetchSite = req.headers.get("sec-fetch-site")?.trim().toLowerCase();
  if (secFetchSite === "cross-site") {
    return false;
  }

  const refererHeader = req.headers.get("referer")?.trim();
  if (refererHeader) {
    return isMatchingOriginUrl(refererHeader, expectedHost);
  }

  if (secFetchSite === "same-origin") {
    return true;
  }

  return process.env.NODE_ENV !== "production";
}
