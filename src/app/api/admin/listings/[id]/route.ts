import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { sendCustomerModerationEmail } from "@/lib/customer-email";
import { prisma } from "@/lib/db";
import { safeParseJsonArray } from "@/lib/format";
import {
  buildCustomerNotificationMessage,
  buildCustomerZaloLink,
  buildTrackingPath,
  signSubmissionToken,
} from "@/lib/moderation";
import { readJsonBodyWithLimit } from "@/lib/request-guard";
import { CACHE_TAGS, safeRevalidateTag } from "@/lib/public-cache";
import { getSiteSettings } from "@/lib/site-settings";
import { adminListingPatchSchema } from "@/lib/validation";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const { id } = await context.params;
  const item = await prisma.listing.findUnique({
    where: { id },
    include: { project: { select: { id: true, name: true, slug: true } } },
  });
  if (!item) {
    return NextResponse.json({ error: "Không tìm thấy tin đăng." }, { status: 404 });
  }
  return NextResponse.json({ item }, { status: 200 });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const { id } = await context.params;
  const existing = await prisma.listing.findUnique({
    where: { id },
    include: { project: { select: { slug: true } } },
  });
  if (!existing) {
    return NextResponse.json({ error: "Không tìm thấy tin đăng." }, { status: 404 });
  }

  const bodyResult = await readJsonBodyWithLimit(req, 256 * 1024);
  if (!bodyResult.ok) return bodyResult.response;

  const parsed = adminListingPatchSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Dữ liệu cập nhật chưa hợp lệ.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const nextPublishedAt =
    d.status === "PUBLISHED" && !existing.publishedAt ? new Date() : existing.publishedAt;

  let notificationPayload: {
    emailResult: Awaited<ReturnType<typeof sendCustomerModerationEmail>>;
    trackingPath: string;
    trackingUrl: string;
    zaloLink: string;
    message: string;
  } | null = null;

  let customerNotifiedAtUpdate: Date | undefined;
  let customerNotifyChannelUpdate: string | undefined;

  if (
    existing.source === "OWNER_SUBMISSION" &&
    d.status &&
    (d.status === "NEEDS_INFO" || d.status === "REJECTED" || d.status === "PUBLISHED")
  ) {
    const settings = await getSiteSettings();
    let reqOrigin = "http://localhost:3001";
    try {
      reqOrigin = new URL(req.url).origin;
    } catch {
      // Fallback for unit test mocks
    }
    const origin = process.env.NEXT_PUBLIC_SITE_URL?.trim() || reqOrigin;
    const submissionCode = existing.submissionCode || existing.code;
    const trackingToken =
      existing.submissionCode && existing.ownerPhone
        ? signSubmissionToken(existing.submissionCode, existing.ownerPhone)
        : "";
    const trackingPath =
      existing.submissionCode && trackingToken
        ? buildTrackingPath(existing.submissionCode, trackingToken)
        : "/tra-cuu-tin";
    const trackingUrl = `${origin}${trackingPath}`;
    const publicUrl = `${origin}/san-pham/${existing.slug}`;
    const issueIds =
      d.status === "PUBLISHED"
        ? []
        : d.moderationIssues ?? safeParseJsonArray<string>(existing.moderationIssuesJson);
    const note = d.moderationNote ?? existing.moderationNote;

    const message = buildCustomerNotificationMessage({
      brandName: settings.brandName,
      ownerName: existing.ownerName,
      submissionCode,
      title: d.title ?? existing.title,
      status: d.status,
      issueIds,
      moderationNote: note,
      trackingUrl,
      publicUrl,
      hotline: settings.hotline,
    });

    const subject =
      d.status === "PUBLISHED"
        ? `[${settings.brandName}] Tin đăng ${submissionCode} đã được duyệt`
        : d.status === "REJECTED"
          ? `[${settings.brandName}] Phản hồi hồ sơ ${submissionCode}`
          : `[${settings.brandName}] Hồ sơ ${submissionCode} cần bổ sung thông tin`;

    const emailResult = await sendCustomerModerationEmail({
      to: existing.ownerEmail,
      brandName: settings.brandName,
      subject,
      text: message,
      trackingUrl,
      submissionCode,
      status: d.status,
    });

    customerNotifiedAtUpdate = new Date();
    customerNotifyChannelUpdate = emailResult.channel;
    notificationPayload = {
      emailResult,
      trackingPath,
      trackingUrl,
      zaloLink: buildCustomerZaloLink(existing.ownerPhone),
      message,
    };
  }

  const updated = await prisma.listing.update({
    where: { id },
    data: {
      ...(d.title !== undefined ? { title: d.title } : {}),
      ...(d.transactionType !== undefined ? { transactionType: d.transactionType } : {}),
      ...(d.propertyType !== undefined ? { propertyType: d.propertyType } : {}),
      ...(d.region !== undefined ? { region: d.region } : {}),
      ...(d.district !== undefined ? { district: d.district } : {}),
      ...(d.address !== undefined ? { address: d.address } : {}),
      ...(d.priceMillion !== undefined ? { priceMillion: d.priceMillion } : {}),
      ...(d.areaSqm !== undefined ? { areaSqm: d.areaSqm } : {}),
      ...(d.bedrooms !== undefined ? { bedrooms: d.bedrooms } : {}),
      ...(d.bathrooms !== undefined ? { bathrooms: d.bathrooms } : {}),
      ...(d.orientation !== undefined ? { orientation: d.orientation } : {}),
      ...(d.legalStatus !== undefined ? { legalStatus: d.legalStatus } : {}),
      ...(d.description !== undefined ? { description: d.description } : {}),
      ...(d.images !== undefined ? { imagesJson: JSON.stringify(d.images) } : {}),
      ...(d.privateDocImages !== undefined
        ? { privateDocImagesJson: JSON.stringify(d.privateDocImages) }
        : {}),
      ...(d.status !== undefined ? { status: d.status } : {}),
      ...(d.ownerName !== undefined ? { ownerName: d.ownerName } : {}),
      ...(d.ownerPhone !== undefined ? { ownerPhone: d.ownerPhone } : {}),
      ...(d.ownerEmail !== undefined ? { ownerEmail: d.ownerEmail } : {}),
      ...(d.moderationNote !== undefined ? { moderationNote: d.moderationNote } : {}),
      ...(d.status === "PUBLISHED"
        ? { moderationIssuesJson: "[]" }
        : d.moderationIssues !== undefined
          ? { moderationIssuesJson: JSON.stringify(d.moderationIssues) }
          : {}),
      ...(customerNotifiedAtUpdate !== undefined
        ? { customerNotifiedAt: customerNotifiedAtUpdate }
        : {}),
      ...(customerNotifyChannelUpdate !== undefined
        ? { customerNotifyChannel: customerNotifyChannelUpdate }
        : {}),
      ...(d.featured !== undefined ? { featured: d.featured } : {}),
      ...(d.projectId !== undefined ? { projectId: d.projectId || null } : {}),
      publishedAt: nextPublishedAt,
    },
    include: {
      project: { select: { slug: true } },
    },
  });

  try {
    safeRevalidateTag(CACHE_TAGS.LISTINGS);
    safeRevalidateTag(CACHE_TAGS.ADMIN_BADGES);
    revalidatePath("/");
    revalidatePath("/san-pham");
    revalidatePath(`/san-pham/${updated.slug}`);
    revalidatePath("/du-an");
    if (existing.project?.slug) {
      revalidatePath(`/du-an/${existing.project.slug}`);
    }
    if (updated.project?.slug && updated.project.slug !== existing.project?.slug) {
      revalidatePath(`/du-an/${updated.project.slug}`);
    }
    revalidatePath("/sitemap.xml");
    revalidatePath("/admin");
    revalidatePath("/admin/duyet-tin");
    revalidatePath("/admin/san-pham");
  } catch {
    // No-op in unit tests
  }

  return NextResponse.json(
    {
      item: updated,
      ...(notificationPayload ? { notification: notificationPayload } : {}),
    },
    { status: 200 },
  );
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const { id } = await context.params;
  const existing = await prisma.listing.findUnique({
    where: { id },
    include: { project: { select: { slug: true } } },
  });
  if (!existing) {
    return NextResponse.json({ error: "Không tìm thấy tin đăng." }, { status: 404 });
  }

  await prisma.listing.delete({ where: { id } });
  try {
    safeRevalidateTag(CACHE_TAGS.LISTINGS);
    safeRevalidateTag(CACHE_TAGS.ADMIN_BADGES);
    revalidatePath("/");
    revalidatePath("/san-pham");
    revalidatePath(`/san-pham/${existing.slug}`);
    revalidatePath("/du-an");
    if (existing.project?.slug) {
      revalidatePath(`/du-an/${existing.project.slug}`);
    }
    revalidatePath("/sitemap.xml");
    revalidatePath("/admin");
    revalidatePath("/admin/duyet-tin");
    revalidatePath("/admin/san-pham");
  } catch {
    // No-op
  }

  return NextResponse.json({ ok: true }, { status: 200 });
}
