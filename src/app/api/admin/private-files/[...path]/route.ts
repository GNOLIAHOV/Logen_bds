import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { sanitizeStorageKey, storageProvider } from "@/lib/storage";

export async function GET(
  req: Request,
  context: { params: Promise<{ path: string[] }> },
) {
  const auth = await requireAdminApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const { path: segments } = await context.params;
  const rawKey = (segments || []).join("/");
  const safeKey = sanitizeStorageKey(rawKey);
  if (!safeKey) {
    return NextResponse.json({ error: "Đường dẫn tệp không hợp lệ." }, { status: 400 });
  }

  const file = await storageProvider.readPrivateFile(safeKey);
  if (!file) {
    return NextResponse.json({ error: "Không tìm thấy hồ sơ giấy tờ." }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(file.buffer), {
    status: 200,
    headers: {
      "Content-Type": file.mime,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store, max-age=0",
    },
  });
}
