import { describe, it, expect, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  validateImageMagicBytes,
  sanitizeStorageKey,
  LocalStorageProvider,
  SupabaseStorageProvider,
} from "@/lib/storage";

const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "logen-storage-test-"));

afterAll(() => {
  fs.rmSync(tempRoot, { recursive: true, force: true });
});

describe("validateImageMagicBytes", () => {
  it("accepts valid PNG, JPEG, and WebP headers", () => {
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
    const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
    const webp = Buffer.from("RIFF1234WEBPdata", "ascii");

    expect(validateImageMagicBytes(png)).toEqual({
      valid: true,
      ext: "png",
      mime: "image/png",
    });
    expect(validateImageMagicBytes(jpg)).toEqual({
      valid: true,
      ext: "jpg",
      mime: "image/jpeg",
    });
    expect(validateImageMagicBytes(webp)).toEqual({
      valid: true,
      ext: "webp",
      mime: "image/webp",
    });
  });

  it("rejects disguised SVG/HTML payloads", () => {
    const fakeSvg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
    const fakeHtml = Buffer.from("<html><body>bad</body></html>");
    expect(validateImageMagicBytes(fakeSvg).valid).toBe(false);
    expect(validateImageMagicBytes(fakeHtml).valid).toBe(false);
  });
});

describe("sanitizeStorageKey", () => {
  it("rejects path traversal and null bytes", () => {
    expect(sanitizeStorageKey("../../.env")).toBeNull();
    expect(sanitizeStorageKey("2026/12/../secret.png")).toBeNull();
    expect(sanitizeStorageKey("2026\\12\\file.png")).toBeNull();
    expect(sanitizeStorageKey("/leading/slash.png")).toBeNull();
    expect(sanitizeStorageKey("2026/12/valid-file_1.png")).toBe("2026/12/valid-file_1.png");
  });
});

describe("LocalStorageProvider", () => {
  it("saves and reads public and private files, and rejects >5MB uploads", async () => {
    const provider = new LocalStorageProvider(tempRoot);
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x01, 0x02]);

    const pub = await provider.savePublicFile(png, "photo.png");
    expect(pub.url).toMatch(/^\/api\/uploads\/\d{4}\/\d{2}\/.+\.png$/);
    const readPub = await provider.readPublicFile(pub.key);
    expect(readPub?.buffer.equals(png)).toBe(true);

    const priv = await provider.savePrivateFile(png, "doc.png");
    expect(priv.key).toMatch(/^\d{4}\/\d{2}\/.+\.png$/);
    const readPriv = await provider.readPrivateFile(priv.key);
    expect(readPriv?.buffer.equals(png)).toBe(true);

    const oversize = Buffer.alloc(5 * 1024 * 1024 + 10);
    png.copy(oversize, 0);
    await expect(provider.savePublicFile(oversize, "big.png")).rejects.toThrow();
  });
});

describe("SupabaseStorageProvider", () => {
  it("validates magic bytes/size, uploads to Supabase buckets, rejects traversal, and falls back for seed docs", async () => {
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x01, 0x02]);
    const seedDir = path.join(tempRoot, "seed-fallback");
    fs.mkdirSync(path.join(seedDir, "seed"), { recursive: true });
    fs.writeFileSync(path.join(seedDir, "seed", "sample-redacted-doc.png"), png);

    const calls: { url: string; method: string; headers?: Record<string, string> }[] = [];
    const origFetch = globalThis.fetch;
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method || "GET";
      calls.push({
        url,
        method,
        headers: (init?.headers as Record<string, string> | undefined) || {},
      });

      if (method === "POST") {
        return new Response(JSON.stringify({ Key: "ok" }), { status: 200 });
      }
      if (url.includes("/logen-public/") && !url.includes("missing")) {
        return new Response(png, {
          status: 200,
          headers: { "Content-Type": "image/png" },
        });
      }
      return new Response("Not Found", { status: 404 });
    }) as typeof fetch;

    try {
      const provider = new SupabaseStorageProvider({
        url: "https://demo.supabase.co/",
        serviceRoleKey: "srv_test_key",
        publicBucket: "logen-public",
        privateBucket: "logen-private",
        seedFallbackDir: seedDir,
      });

      // Invalid payload & >5MB rejected locally before calling fetch
      await expect(
        provider.savePublicFile(Buffer.from("<html>bad</html>"), "x.html"),
      ).rejects.toThrow();
      const oversize = Buffer.alloc(5 * 1024 * 1024 + 10);
      png.copy(oversize, 0);
      await expect(provider.savePrivateFile(oversize, "big.png")).rejects.toThrow();
      expect(calls.length).toBe(0);

      // Upload public & private files
      const pub = await provider.savePublicFile(png, "photo.png");
      expect(pub.url).toMatch(/^\/api\/uploads\/\d{4}\/\d{2}\/.+\.png$/);
      expect(calls[0].url).toContain("https://demo.supabase.co/storage/v1/object/logen-public/");
      expect(calls[0].headers?.Authorization).toBe("Bearer srv_test_key");

      const priv = await provider.savePrivateFile(png, "doc.png");
      expect(priv.key).toMatch(/^\d{4}\/\d{2}\/.+\.png$/);
      expect(calls[1].url).toContain("https://demo.supabase.co/storage/v1/object/logen-private/");

      // Read public & reject path traversal without hitting fetch
      const prevCount = calls.length;
      expect(await provider.readPublicFile("../secret.png")).toBeNull();
      expect(await provider.readPrivateFile("2026\\12\\secret.png")).toBeNull();
      expect(calls.length).toBe(prevCount);

      const loadedPub = await provider.readPublicFile(pub.key);
      expect(loadedPub?.buffer.equals(png)).toBe(true);
      expect(loadedPub?.mime).toBe("image/png");

      // Fallback to bundled seed/ file on 404
      const fallbackSeed = await provider.readPrivateFile("seed/sample-redacted-doc.png");
      expect(fallbackSeed?.buffer.equals(png)).toBe(true);
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  it("sends only apikey header (without Authorization Bearer) when using sb_secret_ key", async () => {
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x01, 0x02]);
    const calls: { headers?: Record<string, string> }[] = [];
    const origFetch = globalThis.fetch;
    globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
      calls.push({
        headers: (init?.headers as Record<string, string> | undefined) || {},
      });
      return new Response(JSON.stringify({ Key: "ok" }), { status: 200 });
    }) as typeof fetch;

    try {
      const provider = new SupabaseStorageProvider({
        url: "https://demo.supabase.co/",
        serviceRoleKey: "sb_secret_test_123456",
        publicBucket: "logen-public",
        privateBucket: "logen-private",
      });

      await provider.savePublicFile(png, "photo.png");
      expect(calls[0].headers?.apikey).toBe("sb_secret_test_123456");
      expect(calls[0].headers?.Authorization).toBeUndefined();
    } finally {
      globalThis.fetch = origFetch;
    }
  });
});
