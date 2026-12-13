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
  const limit = checkRateLimit(`upload-private:${ip}`, 12, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Bạn thao tác quá nhanh. Vui lòng thử lại sau ${limit.retryAfterSec} giây.` },
      { status: 429 },
    );
  }

  const declaredLength = Number(req.headers.get("content-length") || "");
  if (Number.isFinite(declaredLength) && declaredLength > MAX_IMAGE_BYTES + 128 * 1024) {
    return NextResponse.json(
      { error: "Ảnh giấy tờ vượt quá 5 MB." },
      { status: 413 },
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Không tìm thấy tệp giấy tờ." }, { status: 400 });
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return NextResponse.json({ error: "Ảnh giấy tờ vượt quá 5 MB." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const saved = await storageProvider.savePrivateFile(buffer);
    return NextResponse.json({ key: saved.key, mime: saved.mime }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Tải ảnh giấy tờ thất bại.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
