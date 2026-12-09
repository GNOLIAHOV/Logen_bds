import type { Metadata } from "next";
import { ProjectsCatalogClient } from "@/components/public/ProjectsCatalogClient";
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
      <div className="container-logen space-y-8">
        {/* Framed Editorial Opening Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-[var(--navy-950)]">
          <img
            src="/images/seed/project-garden-villas.webp"
            alt={`Danh mục dự án bất động sản tại ${settings.regions.join(" và ")}`}
            className="absolute inset-0 h-full w-full object-cover opacity-40"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[var(--navy-950)] via-[var(--navy-950)]/85 to-[var(--navy-950)]/45"
            aria-hidden="true"
          />
          <div className="relative z-10 max-w-2xl px-6 py-10 sm:px-10 sm:py-14">
            <h1 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
              Dự án chọn lọc{" "}
              <span className="text-[var(--gold-400)]">
                tại {settings.regions.join(" và ")}
              </span>
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-white/80 sm:text-base">
              Đầy đủ thông số pháp lý, mặt bằng từng loại căn và tiến độ thực tế.
            </p>
          </div>
        </section>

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
