import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { generateCode } from "@/lib/format";
import { notifyAdminNonBlocking } from "@/lib/notify";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { leadCreateSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`lead:${ip}`, 20, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Bạn gửi quá nhiều yêu cầu. Vui lòng thử lại sau ${limit.retryAfterSec} giây.` },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  const parsed = leadCreateSchema.safeParse(body);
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

  const created = await prisma.lead.create({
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

  notifyAdminNonBlocking({
    kind: "LEAD",
    code,
    summary: `[${data.topic}] ${data.fullName} — ${data.phone}`,
  });

  return NextResponse.json(
    {
      id: created.id,
      code: created.code,
      status: created.status,
    },
    { status: 201 },
  );
}
