import { Suspense } from "react";
import type { Metadata } from "next";
import { ProjectsCatalogClient } from "@/components/public/ProjectsCatalogClient";
import { ProjectLegalSupportBand } from "@/components/public/projects/ProjectLegalSupportBand";
import { getCachedPublicProjects } from "@/lib/public-cache";
import { getSiteSettings } from "@/lib/site-settings";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Danh mục dự án",
  description: "Danh sách dự án căn hộ, nhà phố và biệt thự đã rà soát thông tin pháp lý.",
};

export default async function ProjectsPage() {
  const [settings, projects] = await Promise.all([
    getSiteSettings(),
    getCachedPublicProjects(),
  ]);

  return (
    <div className="py-8 sm:py-12">
      <div className="container-logen space-y-12">
        <Suspense fallback={null}>
          <ProjectsCatalogClient
            projects={projects}
            regions={settings.regions}
            brandName={settings.brandName}
          />
        </Suspense>

        <ProjectLegalSupportBand brandName={settings.brandName} />
      </div>
    </div>
  );
}
