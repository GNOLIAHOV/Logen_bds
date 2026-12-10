import type { Metadata } from "next";
import { ProjectsCatalogClient } from "@/components/public/ProjectsCatalogClient";
import { ProjectLegalSupportBand } from "@/components/public/projects/ProjectLegalSupportBand";
import { prisma } from "@/lib/db";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Danh mục dự án",
  description: "Danh sách dự án căn hộ, nhà phố và biệt thự đã rà soát thông tin pháp lý.",
};

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const pick = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");

  const [settings, projects] = await Promise.all([
    getSiteSettings(),
    prisma.project.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
  ]);

  return (
    <div className="py-8 sm:py-12">
      <div className="container-logen space-y-12">
        <ProjectsCatalogClient
          projects={projects}
          regions={settings.regions}
          brandName={settings.brandName}
          initialFilters={{
            q: pick("q"),
            status: pick("trang_thai") || pick("category"),
            region: pick("khu_vuc") || pick("area"),
            propertyType: pick("loai"),
            priceBucket: pick("gia"),
            sort: pick("sap_xep") || "order",
          }}
        />

        <ProjectLegalSupportBand brandName={settings.brandName} />
      </div>
    </div>
  );
}
