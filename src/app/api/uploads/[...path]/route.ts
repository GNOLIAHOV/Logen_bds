import { NextResponse } from "next/server";
import { sanitizeStorageKey, storageProvider } from "@/lib/storage";

export async function GET(
  _req: Request,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path: segments } = await context.params;
  const rawKey = (segments || []).join("/");
  const safeKey = sanitizeStorageKey(rawKey);
  if (!safeKey) {
    return NextResponse.json({ error: "Đường dẫn tệp không hợp lệ." }, { status: 400 });
  }

  const file = await storageProvider.readPublicFile(safeKey);
  if (!file) {
    return NextResponse.json({ error: "Không tìm thấy ảnh." }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(file.buffer), {
    status: 200,
    headers: {
      "Content-Type": file.mime,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
