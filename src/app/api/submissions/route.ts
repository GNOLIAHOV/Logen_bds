import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { formatPriceMillion, generateCode, slugifyVi } from "@/lib/format";
import { buildTrackingPath, signSubmissionToken } from "@/lib/moderation";
import { notifyAdminNonBlocking } from "@/lib/notify";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { isSameOriginRequest, readJsonBodyWithLimit } from "@/lib/request-guard";
import { CACHE_TAGS, safeRevalidateTag } from "@/lib/public-cache";
import { getSiteSettings } from "@/lib/site-settings";
import { ownerSubmissionSchema } from "@/lib/validation";

export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json(
      { error: "Yêu cầu không hợp lệ (khác nguồn gốc)." },
      { status: 403 },
    );
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit(`submission:${ip}`, 15, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Bạn gửi quá nhiều yêu cầu. Vui lòng thử lại sau ${limit.retryAfterSec} giây.` },
      { status: 429 },
    );
  }

  const bodyResult = await readJsonBodyWithLimit(req, 64 * 1024);
  if (!bodyResult.ok) return bodyResult.response;

  const parsed = ownerSubmissionSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Vui lòng kiểm tra lại thông tin hồ sơ.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const actionVerb = data.transactionType === "BUY" ? "Bán" : "Cho thuê";
  const autoTitle =
    data.title.trim() ||
    `${actionVerb} ${data.propertyType} ${Math.round(data.areaSqm)}m² tại ${data.district}, ${data.region}`;

  const submissionCode = generateCode("LG-SUB");
  const code = generateCode(data.transactionType === "BUY" ? "LG-MB" : "LG-CT");
  const slugBase = slugifyVi(autoTitle) || "bat-dong-san";
  const slug = `${slugBase}-${submissionCode.toLowerCase().slice(-4)}-${Date.now().toString(36).slice(-4)}`;

  const created = await prisma.listing.create({
    data: {
      slug,
      code,
      title: autoTitle,
      transactionType: data.transactionType,
      propertyType: data.propertyType,
      region: data.region,
      district: data.district,
      address: data.address,
      priceMillion: data.priceMillion ?? null,
      areaSqm: data.areaSqm,
      bedrooms: data.bedrooms ?? null,
      bathrooms: data.bathrooms ?? null,
      orientation: data.orientation,
      legalStatus: data.legalStatus,
      description: data.description,
      imagesJson: JSON.stringify(data.images),
      privateDocImagesJson: JSON.stringify(data.privateDocImages),
      status: "PENDING",
      source: "OWNER_SUBMISSION",
      ownerName: data.ownerName,
      ownerPhone: data.ownerPhone,
      ownerEmail: data.ownerEmail || "",
      submissionCode,
    },
  });

  const settings = await getSiteSettings().catch(() => null);
  notifyAdminNonBlocking({
    kind: "SUBMISSION",
    code: submissionCode,
    brandName: settings?.brandName,
    summary: `${autoTitle} (${formatPriceMillion(data.priceMillion ?? null, data.transactionType)}, ${data.ownerName})`,
  });

  try {
    safeRevalidateTag(CACHE_TAGS.ADMIN_BADGES);
    revalidatePath("/admin");
    revalidatePath("/admin/duyet-tin");
  } catch {
    // Ignore outside Next request store in tests
  }

  const trackingToken = signSubmissionToken(submissionCode, data.ownerPhone);
  const trackingPath = buildTrackingPath(submissionCode, trackingToken);

  return NextResponse.json(
    {
      id: created.id,
      submissionCode,
      code: created.code,
      title: created.title,
      status: created.status,
      trackingToken,
      trackingPath,
    },
    { status: 201 },
  );
}
