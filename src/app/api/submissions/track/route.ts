import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { safeParseJsonArray } from "@/lib/format";
import { verifySubmissionToken } from "@/lib/moderation";
import { notifyAdminNonBlocking } from "@/lib/notify";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { isSameOriginRequest, readJsonBodyWithLimit } from "@/lib/request-guard";
import { CACHE_TAGS, safeRevalidateTag } from "@/lib/public-cache";
import { getSiteSettings } from "@/lib/site-settings";
import { ownerResubmitSchema } from "@/lib/validation";

export async function PATCH(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json(
      { error: "Yêu cầu không hợp lệ (khác nguồn gốc)." },
      { status: 403 },
    );
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit(`submission-resubmit:${ip}`, 15, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Bạn thao tác quá nhanh. Vui lòng thử lại sau ${limit.retryAfterSec} giây.` },
      { status: 429 },
    );
  }

  const bodyResult = await readJsonBodyWithLimit(req, 64 * 1024);
  if (!bodyResult.ok) return bodyResult.response;

  const parsed = ownerResubmitSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Vui lòng kiểm tra lại các thông tin vừa nhập.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const normalizedCode = data.submissionCode.trim().toUpperCase();
  const existing = await prisma.listing.findUnique({
    where: { submissionCode: normalizedCode },
  });

  if (
    !existing ||
    existing.source !== "OWNER_SUBMISSION" ||
    !existing.submissionCode ||
    !verifySubmissionToken(existing.submissionCode, existing.ownerPhone, data.token)
  ) {
    return NextResponse.json(
      { error: "Phiên xác thực hồ sơ không hợp lệ hoặc đã hết hạn." },
      { status: 403 },
    );
  }

  if (existing.status !== "NEEDS_INFO" && existing.status !== "PENDING") {
    return NextResponse.json(
      { error: "Hồ sơ này không còn ở trạng thái cho phép chỉnh sửa." },
      { status: 409 },
    );
  }

  const actionVerb = data.transactionType === "BUY" ? "Bán" : "Cho thuê";
  const nextTitle =
    data.title.trim() ||
    `${actionVerb} ${data.propertyType} ${Math.round(data.areaSqm)}m² tại ${data.district}, ${data.region}`;

  const updated = await prisma.listing.update({
    where: { id: existing.id },
    data: {
      title: nextTitle,
      transactionType: data.transactionType,
      propertyType: data.propertyType,
      region: data.region,
      district: data.district,
      address: data.address,
      areaSqm: data.areaSqm,
      bedrooms: data.propertyType === "Đất nền" ? null : data.bedrooms ?? null,
      bathrooms: data.propertyType === "Đất nền" ? null : data.bathrooms ?? null,
      orientation: data.orientation,
      priceMillion: data.priceMillion ?? null,
      legalStatus: data.legalStatus,
      description: data.description,
      imagesJson: JSON.stringify(data.images),
      privateDocImagesJson: JSON.stringify(data.privateDocImages),
      ownerName: data.ownerName,
      ownerEmail: data.ownerEmail || "",
      status: "PENDING",
      moderationIssuesJson: "[]",
    },
  });

  const settings = await getSiteSettings().catch(() => null);
  notifyAdminNonBlocking({
    kind: "SUBMISSION",
    code: existing.submissionCode,
    brandName: settings?.brandName,
    summary: `[Khách bổ sung] ${nextTitle} (${data.ownerName})`,
  });

  try {
    safeRevalidateTag(CACHE_TAGS.ADMIN_BADGES);
    revalidatePath("/admin");
    revalidatePath("/admin/duyet-tin");
    revalidatePath("/admin/san-pham");
  } catch {
    // Ignore outside Next request store in unit tests
  }

  return NextResponse.json(
    {
      ok: true,
      item: {
        submissionCode: updated.submissionCode,
        code: updated.code,
        slug: updated.slug,
        title: updated.title,
        transactionType: updated.transactionType,
        propertyType: updated.propertyType,
        region: updated.region,
        district: updated.district,
        address: updated.address,
        priceMillion: updated.priceMillion,
        areaSqm: updated.areaSqm,
        bedrooms: updated.bedrooms,
        bathrooms: updated.bathrooms,
        orientation: updated.orientation,
        legalStatus: updated.legalStatus,
        description: updated.description,
        images: safeParseJsonArray<string>(updated.imagesJson),
        privateDocImages: safeParseJsonArray<string>(updated.privateDocImagesJson),
        status: updated.status,
        ownerName: updated.ownerName,
        ownerPhone: updated.ownerPhone,
        ownerEmail: updated.ownerEmail,
        moderationIssues: [] as string[],
        moderationNote: updated.moderationNote,
        customerNotifiedAt: updated.customerNotifiedAt
          ? updated.customerNotifiedAt.toISOString()
          : null,
        updatedAt: updated.updatedAt.toISOString(),
        canEdit: true,
        editToken: data.token,
        publicPath: null,
      },
    },
    { status: 200 },
  );
}
