import { cache } from "react";
import { prisma } from "@/lib/db";
import { safeParseJsonArray } from "@/lib/format";
import { CACHE_TAGS, runCached } from "@/lib/public-cache";

export interface SiteSettingDTO {
  brandName: string;
  tagline: string;
  hotline: string;
  zaloPhone: string;
  zaloUrl: string;
  contactEmail: string;
  officeAddress: string;
  workingHours: string;
  regions: string[];
  heroHeadline: string;
  heroSubtitle: string;
}

const DEFAULT_SITE_SETTINGS: SiteSettingDTO = {
  brandName: "LOGEN",
  tagline: "Nền tảng dự án, mua bán & pháp lý bất động sản minh bạch",
  hotline: "0901 234 567",
  zaloPhone: "0901234567",
  zaloUrl: "https://zalo.me/0901234567",
  contactEmail: "lienhe@logen.vn",
  officeAddress: "240 Nguyễn Văn Hưởng, Thảo Điền, TP. Thủ Đức, TP.HCM",
  workingHours: "Thứ 2 đến Chủ nhật: 08:30 - 19:00",
  regions: ["TP.HCM", "Đồng Nai"],
  heroHeadline: "Danh mục dự án & tài sản minh bạch pháp lý",
  heroSubtitle:
    "Dự án, căn hộ và nhà phố đã rà soát hồ sơ tại TP.HCM và Đồng Nai.",
};

export const getSiteSettings = cache(async (): Promise<SiteSettingDTO> => {
  return runCached(
    ["site-settings-default"],
    [CACHE_TAGS.SETTINGS],
    async () => {
      try {
        const row = await prisma.siteSetting.findUnique({ where: { id: "default" } });
        if (!row) return DEFAULT_SITE_SETTINGS;
        const regions = safeParseJsonArray<string>(row.regionsJson, ["TP.HCM", "Đồng Nai"]);
        return {
          brandName: row.brandName,
          tagline: row.tagline,
          hotline: row.hotline,
          zaloPhone: row.zaloPhone,
          zaloUrl: row.zaloUrl,
          contactEmail: row.contactEmail,
          officeAddress: row.officeAddress,
          workingHours: row.workingHours,
          regions: regions.length > 0 ? regions : ["TP.HCM", "Đồng Nai"],
          heroHeadline: row.heroHeadline,
          heroSubtitle: row.heroSubtitle,
        };
      } catch {
        return DEFAULT_SITE_SETTINGS;
      }
    },
    60,
  );
});
