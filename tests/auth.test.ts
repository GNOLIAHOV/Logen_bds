import { describe, it, expect } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/password";
import { signSessionToken, verifySessionToken } from "@/lib/session-token";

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
});
