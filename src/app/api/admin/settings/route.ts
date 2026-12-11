import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { readJsonBodyWithLimit } from "@/lib/request-guard";
import { CACHE_TAGS, safeRevalidateTag } from "@/lib/public-cache";
import { getSiteSettings } from "@/lib/site-settings";
import { siteSettingsSchema } from "@/lib/validation";

export async function GET(req: Request) {
  const auth = await requireAdminApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const settings = await getSiteSettings();
  return NextResponse.json({ settings }, { status: 200 });
}

export async function PATCH(req: Request) {
  const auth = await requireAdminApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const bodyResult = await readJsonBodyWithLimit(req, 64 * 1024);
  if (!bodyResult.ok) return bodyResult.response;

  const parsed = siteSettingsSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Thông tin cài đặt chưa hợp lệ.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const d = parsed.data;
  await prisma.siteSetting.upsert({
    where: { id: "default" },
    update: {
      brandName: d.brandName,
      tagline: d.tagline,
      hotline: d.hotline,
      zaloPhone: d.zaloPhone,
      zaloUrl: d.zaloUrl,
      contactEmail: d.contactEmail,
      officeAddress: d.officeAddress,
      workingHours: d.workingHours,
      regionsJson: JSON.stringify(d.regions),
      heroHeadline: d.heroHeadline,
      heroSubtitle: d.heroSubtitle,
    },
    create: {
      id: "default",
      brandName: d.brandName,
      tagline: d.tagline,
      hotline: d.hotline,
      zaloPhone: d.zaloPhone,
      zaloUrl: d.zaloUrl,
      contactEmail: d.contactEmail,
      officeAddress: d.officeAddress,
      workingHours: d.workingHours,
      regionsJson: JSON.stringify(d.regions),
      heroHeadline: d.heroHeadline,
      heroSubtitle: d.heroSubtitle,
    },
  });

  try {
    safeRevalidateTag(CACHE_TAGS.SETTINGS);
    revalidatePath("/", "layout");
  } catch {
    // Ignore revalidatePath when running outside Next request store in unit tests
  }

  const settings = await getSiteSettings();
  return NextResponse.json({ settings }, { status: 200 });
}
