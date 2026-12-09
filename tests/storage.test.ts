import { describe, it, expect, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  validateImageMagicBytes,
  sanitizeStorageKey,
  LocalStorageProvider,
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
