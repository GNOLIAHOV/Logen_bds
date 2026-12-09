import { describe, it, expect } from "vitest";
import { checkRateLimit } from "@/lib/rate-limit";

describe("checkRateLimit", () => {
  it("allows requests within window and blocks above limit", () => {
    const key = "test-ip-" + Date.now();
    expect(checkRateLimit(key, 3, 10_000).allowed).toBe(true);
    expect(checkRateLimit(key, 3, 10_000).allowed).toBe(true);
    expect(checkRateLimit(key, 3, 10_000).allowed).toBe(true);
    const blocked = checkRateLimit(key, 3, 10_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSec).toBeGreaterThanOrEqual(1);
  });
});
