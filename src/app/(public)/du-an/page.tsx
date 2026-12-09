import type { Metadata } from "next";
import { ProjectsCatalogClient } from "@/components/public/ProjectsCatalogClient";
import { prisma } from "@/lib/db";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Danh mục dự án",
  description: "Khám phá các dự án căn hộ, nhà phố và biệt thự đã rà soát thông tin pháp lý.",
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
    <div className="py-10 sm:py-14">
      <div className="container-logen">
        <div className="mb-8 max-w-2xl">
          <p className="text-xs font-semibold text-[var(--gold-600)]">Danh mục dự án</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-[var(--navy-900)] sm:text-4xl">
            Các dự án tại {settings.regions.join(" & ")}
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-600)] sm:text-base">
            Lọc theo trạng thái mở bán, khu vực, loại hình và xem đầy đủ thông số pháp lý, mặt bằng và tiến độ thực tế.
          </p>
        </div>

        <ProjectsCatalogClient
          projects={projects}
          regions={settings.regions}
          initialFilters={{
            q: pick("q"),
            status: pick("trang_thai") || pick("category"),
            region: pick("khu_vuc") || pick("area"),
            propertyType: pick("loai"),
            priceBucket: pick("gia"),
            sort: pick("sap_xep") || "order",
          }}
        />
      </div>
    </div>
  );
}
