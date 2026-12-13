import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { isSameOriginRequest } from "@/lib/request-guard";
import { MAX_IMAGE_BYTES, storageProvider } from "@/lib/storage";

export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json(
      { error: "Yêu cầu không hợp lệ (khác nguồn gốc)." },
      { status: 403 },
    );
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit(`upload-public:${ip}`, 15, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Bạn thao tác quá nhanh. Vui lòng thử lại sau ${limit.retryAfterSec} giây.` },
      { status: 429 },
    );
  }

  const declaredLength = Number(req.headers.get("content-length") || "");
  if (Number.isFinite(declaredLength) && declaredLength > MAX_IMAGE_BYTES + 128 * 1024) {
    return NextResponse.json(
      { error: "Ảnh vượt quá dung lượng tối đa 5 MB." },
      { status: 413 },
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Không tìm thấy tệp ảnh tải lên." }, { status: 400 });
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return NextResponse.json({ error: "Ảnh vượt quá dung lượng tối đa 5 MB." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const saved = await storageProvider.savePublicFile(buffer);
    return NextResponse.json({ url: saved.url, key: saved.key, mime: saved.mime }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Tải ảnh thất bại.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
