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
    rawText = await req.text();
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
    try {
      return new URL(originHeader).host.toLowerCase() === expectedHost;
    } catch {
      return false;
    }
  }

  const secFetchSite = req.headers.get("sec-fetch-site")?.trim().toLowerCase();
  if (secFetchSite === "cross-site") {
    return false;
  }

  const refererHeader = req.headers.get("referer")?.trim();
  if (refererHeader) {
    try {
      return new URL(refererHeader).host.toLowerCase() === expectedHost;
    } catch {
      return false;
    }
  }

  if (secFetchSite === "same-origin") {
    return true;
  }

  return process.env.NODE_ENV !== "production";
}
