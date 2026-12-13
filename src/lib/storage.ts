import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export interface MagicByteResult {
  valid: boolean;
  ext?: "jpg" | "png" | "webp";
  mime?: "image/jpeg" | "image/png" | "image/webp";
}

export function validateImageMagicBytes(buffer: Buffer): MagicByteResult {
  if (!buffer || buffer.length < 12 && !(buffer.length >= 6 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) && !(buffer.length >= 8 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47)) {
    return { valid: false };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { valid: true, ext: "png", mime: "image/png" };
  }

  // JPEG: FF D8 FF
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return { valid: true, ext: "jpg", mime: "image/jpeg" };
  }

  // WebP: RIFF....WEBP
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { valid: true, ext: "webp", mime: "image/webp" };
  }

  return { valid: false };
}

export function sanitizeStorageKey(key: string): string | null {
  if (!key || typeof key !== "string") return null;
  if (key.includes("\0") || key.includes("\\") || key.startsWith("/")) {
    return null;
  }
  const segments = key.split("/");
  if (segments.some((s) => !s || s === "." || s === ".." || !/^[a-zA-Z0-9._-]+$/.test(s))) {
    return null;
  }
  return segments.join("/");
}

function safeImageMimeFromExtension(key: string): "image/jpeg" | "image/png" | "image/webp" | null {
  const lower = key.toLowerCase();
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  return null;
}

export interface StoredFileResult {
  key: string;
  url?: string;
  mime: string;
  size: number;
}

export interface StorageProvider {
  savePublicFile(buffer: Buffer, originalName?: string): Promise<StoredFileResult>;
  savePrivateFile(buffer: Buffer, originalName?: string): Promise<StoredFileResult>;
  readPublicFile(key: string): Promise<{ buffer: Buffer; mime: string } | null>;
  readPrivateFile(key: string): Promise<{ buffer: Buffer; mime: string } | null>;
  deleteFile(scope: "public" | "private", key: string): Promise<void>;
}

export class LocalStorageProvider implements StorageProvider {
  private readonly baseDir: string;

  constructor(baseDir = process.env.STORAGE_DIR?.trim() || path.join(process.cwd(), "storage")) {
    this.baseDir = path.resolve(baseDir);
  }

  private async saveScoped(
    scopeDir: "uploads" | "private",
    buffer: Buffer,
  ): Promise<{ key: string; mime: string; size: number }> {
    if (buffer.length > MAX_IMAGE_BYTES) {
      throw new Error("Kích thước ảnh vượt quá giới hạn 5 MB.");
    }
    const magic = validateImageMagicBytes(buffer);
    if (!magic.valid || !magic.ext || !magic.mime) {
      throw new Error("Định dạng ảnh không hợp lệ. Chỉ chấp nhận JPEG, PNG hoặc WebP.");
    }

    const now = new Date();
    const yyyy = String(now.getFullYear());
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const filename = `${randomUUID()}.${magic.ext}`;
    const key = `${yyyy}/${mm}/${filename}`;
    const fullPath = path.join(this.baseDir, scopeDir, yyyy, mm, filename);

    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, buffer);

    return { key, mime: magic.mime, size: buffer.length };
  }

  private async readScoped(
    scopeDir: "uploads" | "private",
    rawKey: string,
  ): Promise<{ buffer: Buffer; mime: string } | null> {
    const key = sanitizeStorageKey(rawKey);
    if (!key) return null;
    const safeMime = safeImageMimeFromExtension(key);
    if (!safeMime) return null;
    const scopeRoot = path.resolve(this.baseDir, scopeDir);
    const targetPath = path.resolve(scopeRoot, key);
    if (!targetPath.startsWith(scopeRoot + path.sep)) {
      return null;
    }
    try {
      const buffer = await fs.readFile(targetPath);
      return { buffer, mime: safeMime };
    } catch {
      return null;
    }
  }

  async savePublicFile(buffer: Buffer, _originalName?: string): Promise<StoredFileResult> {
    const saved = await this.saveScoped("uploads", buffer);
    return {
      ...saved,
      url: `/api/uploads/${saved.key}`,
    };
  }

  async savePrivateFile(buffer: Buffer, _originalName?: string): Promise<StoredFileResult> {
    return this.saveScoped("private", buffer);
  }

  async readPublicFile(key: string) {
    return this.readScoped("uploads", key);
  }

  async readPrivateFile(key: string) {
    return this.readScoped("private", key);
  }

  async deleteFile(scope: "public" | "private", rawKey: string): Promise<void> {
    const key = sanitizeStorageKey(rawKey);
    if (!key) return;
    const scopeDir = scope === "public" ? "uploads" : "private";
    const scopeRoot = path.resolve(this.baseDir, scopeDir);
    const targetPath = path.resolve(scopeRoot, key);
    if (!targetPath.startsWith(scopeRoot + path.sep)) return;
    await fs.rm(targetPath, { force: true });
  }
}

export interface SupabaseStorageConfig {
  url: string;
  serviceRoleKey: string;
  publicBucket?: string;
  privateBucket?: string;
  seedFallbackDir?: string;
}

/**
 * Storage provider backed by Supabase Storage buckets via REST API.
 */
export class SupabaseStorageProvider implements StorageProvider {
  private readonly url: string;
  private readonly serviceRoleKey: string;
  private readonly publicBucket: string;
  private readonly privateBucket: string;
  private readonly seedFallbackDir: string;

  constructor(config: SupabaseStorageConfig) {
    this.url = config.url.replace(/\/+$/, "");
    this.serviceRoleKey = config.serviceRoleKey.trim();
    this.publicBucket = config.publicBucket?.trim() || "logen-public";
    this.privateBucket = config.privateBucket?.trim() || "logen-private";
    this.seedFallbackDir = path.resolve(
      config.seedFallbackDir || path.join(process.cwd(), "storage", "private"),
    );
  }

  private authHeaders(extra?: Record<string, string>): Record<string, string> {
    if (this.serviceRoleKey.startsWith("sb_secret_")) {
      return {
        apikey: this.serviceRoleKey,
        ...extra,
      };
    }
    return {
      Authorization: `Bearer ${this.serviceRoleKey}`,
      apikey: this.serviceRoleKey,
      ...extra,
    };
  }

  private async uploadToBucket(
    bucket: string,
    buffer: Buffer,
  ): Promise<{ key: string; mime: string; size: number }> {
    if (buffer.length > MAX_IMAGE_BYTES) {
      throw new Error("Kích thước ảnh vượt quá giới hạn 5 MB.");
    }
    const magic = validateImageMagicBytes(buffer);
    if (!magic.valid || !magic.ext || !magic.mime) {
      throw new Error("Định dạng ảnh không hợp lệ. Chỉ chấp nhận JPEG, PNG hoặc WebP.");
    }

    const now = new Date();
    const yyyy = String(now.getFullYear());
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const key = `${yyyy}/${mm}/${randomUUID()}.${magic.ext}`;

    const res = await fetch(`${this.url}/storage/v1/object/${bucket}/${key}`, {
      method: "POST",
      headers: this.authHeaders({
        "Content-Type": magic.mime,
        "x-upsert": "false",
      }),
      body: new Uint8Array(buffer),
    });

    if (!res.ok) {
      throw new Error(`Không thể lưu ảnh lên Supabase Storage (${res.status}).`);
    }

    return { key, mime: magic.mime, size: buffer.length };
  }

  private async readFromBucket(
    bucket: string,
    rawKey: string,
  ): Promise<{ buffer: Buffer; mime: string } | null> {
    const key = sanitizeStorageKey(rawKey);
    if (!key) return null;
    const safeMime = safeImageMimeFromExtension(key);
    if (!safeMime) return null;

    try {
      const res = await fetch(`${this.url}/storage/v1/object/${bucket}/${key}`, {
        method: "GET",
        headers: this.authHeaders(),
      });
      if (!res.ok) return null;
      const arr = await res.arrayBuffer();
      const buffer = Buffer.from(arr);
      return {
        buffer,
        mime: safeMime,
      };
    } catch {
      return null;
    }
  }

  async savePublicFile(buffer: Buffer, _originalName?: string): Promise<StoredFileResult> {
    const saved = await this.uploadToBucket(this.publicBucket, buffer);
    return {
      ...saved,
      url: `/api/uploads/${saved.key}`,
    };
  }

  async savePrivateFile(buffer: Buffer, _originalName?: string): Promise<StoredFileResult> {
    return this.uploadToBucket(this.privateBucket, buffer);
  }

  async readPublicFile(key: string) {
    return this.readFromBucket(this.publicBucket, key);
  }

  async readPrivateFile(key: string) {
    const sanitized = sanitizeStorageKey(key);
    if (!sanitized) return null;

    const remote = await this.readFromBucket(this.privateBucket, sanitized);
    if (remote) return remote;

    if (sanitized.startsWith("seed/")) {
      const targetPath = path.resolve(this.seedFallbackDir, sanitized);
      if (!targetPath.startsWith(this.seedFallbackDir + path.sep)) {
        return null;
      }
      const safeMime = safeImageMimeFromExtension(sanitized);
      if (!safeMime) return null;
      try {
        const buffer = await fs.readFile(targetPath);
        return { buffer, mime: safeMime };
      } catch {
        return null;
      }
    }

    return null;
  }

  async deleteFile(scope: "public" | "private", rawKey: string): Promise<void> {
    const key = sanitizeStorageKey(rawKey);
    if (!key) return;
    const bucket = scope === "public" ? this.publicBucket : this.privateBucket;
    await fetch(`${this.url}/storage/v1/object/${bucket}/${key}`, {
      method: "DELETE",
      headers: this.authHeaders(),
    }).catch(() => {});
  }
}

export function createStorageProvider(): StorageProvider {
  const supabaseUrl = process.env.SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (supabaseUrl && serviceRoleKey) {
    return new SupabaseStorageProvider({
      url: supabaseUrl,
      serviceRoleKey,
      publicBucket: process.env.SUPABASE_PUBLIC_BUCKET?.trim() || "logen-public",
      privateBucket: process.env.SUPABASE_PRIVATE_BUCKET?.trim() || "logen-private",
    });
  }
  return new LocalStorageProvider();
}

export const storageProvider = createStorageProvider();
