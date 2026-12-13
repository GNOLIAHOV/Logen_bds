import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { generateCode } from "@/lib/format";
import { notifyAdminNonBlocking } from "@/lib/notify";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { isSameOriginRequest, readJsonBodyWithLimit } from "@/lib/request-guard";
import { CACHE_TAGS, safeRevalidateTag } from "@/lib/public-cache";
import { getSiteSettings } from "@/lib/site-settings";
import { leadCreateSchema } from "@/lib/validation";

export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json(
      { error: "Yêu cầu không hợp lệ (khác nguồn gốc)." },
      { status: 403 },
    );
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit(`lead:${ip}`, 20, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Bạn gửi quá nhiều yêu cầu. Vui lòng thử lại sau ${limit.retryAfterSec} giây.` },
      { status: 429 },
    );
  }

  const bodyResult = await readJsonBodyWithLimit(req, 64 * 1024);
  if (!bodyResult.ok) return bodyResult.response;

  const parsed = leadCreateSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Vui lòng điền đầy đủ thông tin bắt buộc.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const code = generateCode("LG-LD");

  let created;
  try {
    created = await prisma.lead.create({
      data: {
        code,
        type: data.type,
        topic: data.topic,
        fullName: data.fullName,
        phone: data.phone,
        email: data.email || "",
        message: data.message,
        preferredDate: data.preferredDate,
        sourcePath: data.sourcePath,
        projectId: data.projectId || null,
        listingId: data.listingId || null,
        status: "NEW",
      },
    });
  } catch (err) {
    if ((err as { code?: string })?.code === "P2003") {
      return NextResponse.json(
        { error: "Dự án hoặc sản phẩm liên kết không tồn tại." },
        { status: 400 },
      );
    }
    throw err;
  }

  const settings = await getSiteSettings().catch(() => null);
  notifyAdminNonBlocking({
    kind: "LEAD",
    code,
    brandName: settings?.brandName,
    summary: `[${data.topic}] ${data.fullName}, SĐT: ${data.phone}`,
  });

  try {
    safeRevalidateTag(CACHE_TAGS.ADMIN_BADGES);
    revalidatePath("/admin");
    revalidatePath("/admin/khach-hang");
  } catch {
    // Ignore outside Next request store in tests
  }

  return NextResponse.json(
    {
      id: created.id,
      code: created.code,
      status: created.status,
    },
    { status: 201 },
  );
}
