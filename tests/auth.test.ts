import { describe, it, expect } from "vitest";
import { NextRequest } from "next/server";
import { hashPassword, verifyPassword } from "@/lib/password";
import {
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifySessionToken,
} from "@/lib/session-token";
import { middleware } from "@/middleware";

describe("password hashing", () => {
  it("hashes and verifies scrypt passwords", () => {
    const hash = hashPassword("LogenAdmin@2026");
    expect(hash.startsWith("scrypt:")).toBe(true);
    expect(verifyPassword("LogenAdmin@2026", hash)).toBe(true);
    expect(verifyPassword("WrongPassword", hash)).toBe(false);
  });
});

describe("HMAC session tokens", () => {
  const secret = "unit-test-secret-with-at-least-32-chars";

  it("signs and verifies valid tokens", async () => {
    const token = await signSessionToken(
      {
        sub: "admin-1",
        email: "admin@logen.vn",
        v: 1,
        exp: Math.floor(Date.now() / 1000) + 3600,
      },
      secret,
    );

    const verified = await verifySessionToken(token, secret);
    expect(verified).not.toBeNull();
    expect(verified?.sub).toBe("admin-1");
    expect(verified?.v).toBe(1);
  });

  it("rejects tampered and expired tokens", async () => {
    const token = await signSessionToken(
      {
        sub: "admin-1",
        email: "admin@logen.vn",
        v: 1,
        exp: Math.floor(Date.now() / 1000) + 3600,
      },
      secret,
    );

    const tampered = token.slice(0, -4) + "abcd";
    expect(await verifySessionToken(tampered, secret)).toBeNull();

    const expired = await signSessionToken(
      {
        sub: "admin-1",
        email: "admin@logen.vn",
        v: 1,
        exp: Math.floor(Date.now() / 1000) - 10,
      },
      secret,
    );
    expect(await verifySessionToken(expired, secret)).toBeNull();
  });

  it("never redirects /admin/login in middleware even if a stale HMAC cookie is present", async () => {
    const staleToken = await signSessionToken({
      sub: "old-revoked-admin-id",
      email: "admin@logen.vn",
      v: 1,
      exp: Math.floor(Date.now() / 1000) + 3600,
    });
    const req = new NextRequest("http://localhost:3055/admin/login", {
      headers: { cookie: `${SESSION_COOKIE_NAME}=${staleToken}` },
    });
    const res = await middleware(req);
    expect(res.status).toBe(200);
    expect(res.headers.get("location")).toBeNull();
  });
});
