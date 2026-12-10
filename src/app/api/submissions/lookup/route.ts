import { timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { safeParseJsonArray } from "@/lib/format";
import {
  normalizeVnPhone,
  signSubmissionToken,
  verifySubmissionToken,
} from "@/lib/moderation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { isSameOriginRequest, readJsonBodyWithLimit } from "@/lib/request-guard";
import { submissionLookupSchema } from "@/lib/validation";

function phonesMatchConstantTime(aRaw: string, bRaw: string): boolean {
  const aStr = normalizeVnPhone(aRaw);
  const bStr = normalizeVnPhone(bRaw);
  if (!aStr || !bStr) return false;
  const aBuf = Buffer.from(aStr, "utf8");
  const bBuf = Buffer.from(bStr, "utf8");
  if (aBuf.length !== bBuf.length) return false;
  return timingSafeEqual(aBuf, bBuf);
}

export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json(
      { error: "Yêu cầu không hợp lệ (khác nguồn gốc)." },
      { status: 403 },
    );
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit(`submission-lookup:${ip}`, 20, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Bạn tra cứu quá nhanh. Vui lòng thử lại sau ${limit.retryAfterSec} giây.` },
      { status: 429 },
    );
  }

  const bodyResult = await readJsonBodyWithLimit(req, 64 * 1024);
  if (!bodyResult.ok) return bodyResult.response;

  const parsed = submissionLookupSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Vui lòng nhập đầy đủ mã hồ sơ và số điện thoại.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const normalizedCode = parsed.data.submissionCode.trim().toUpperCase();
  const listing = await prisma.listing.findUnique({
    where: { submissionCode: normalizedCode },
  });

  if (!listing || listing.source !== "OWNER_SUBMISSION" || !listing.submissionCode) {
    return NextResponse.json(
      { error: "Không tìm thấy hồ sơ khớp với mã hồ sơ và số điện thoại đã nhập." },
      { status: 404 },
    );
  }

  const authorized = parsed.data.token.trim()
    ? verifySubmissionToken(normalizedCode, listing.ownerPhone, parsed.data.token)
    : phonesMatchConstantTime(parsed.data.ownerPhone, listing.ownerPhone);

  if (!authorized) {
    return NextResponse.json(
      { error: "Không tìm thấy hồ sơ khớp với mã hồ sơ và số điện thoại đã nhập." },
      { status: 404 },
    );
  }

  const editToken = signSubmissionToken(normalizedCode, listing.ownerPhone);
  const canEdit = listing.status === "NEEDS_INFO" || listing.status === "PENDING";

  return NextResponse.json(
    {
      item: {
        submissionCode: listing.submissionCode,
        code: listing.code,
        slug: listing.slug,
        title: listing.title,
        transactionType: listing.transactionType,
        propertyType: listing.propertyType,
        region: listing.region,
        district: listing.district,
        address: listing.address,
        priceMillion: listing.priceMillion,
        areaSqm: listing.areaSqm,
        bedrooms: listing.bedrooms,
        bathrooms: listing.bathrooms,
        orientation: listing.orientation,
        legalStatus: listing.legalStatus,
        description: listing.description,
        images: safeParseJsonArray<string>(listing.imagesJson),
        privateDocImages: safeParseJsonArray<string>(listing.privateDocImagesJson),
        status: listing.status,
        ownerName: listing.ownerName,
        ownerPhone: listing.ownerPhone,
        ownerEmail: listing.ownerEmail,
        moderationIssues: safeParseJsonArray<string>(listing.moderationIssuesJson),
        moderationNote: listing.moderationNote,
        customerNotifiedAt: listing.customerNotifiedAt
          ? listing.customerNotifiedAt.toISOString()
          : null,
        updatedAt: listing.updatedAt.toISOString(),
        canEdit,
        editToken,
        publicPath: listing.status === "PUBLISHED" ? `/san-pham/${listing.slug}` : null,
      },
    },
    { status: 200 },
  );
}
