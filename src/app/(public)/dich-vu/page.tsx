import { Suspense } from "react";
import type { Metadata } from "next";
import { ServicesExperience } from "@/components/public/ServicesExperience";
import { getSiteSettings } from "@/lib/site-settings";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Dịch vụ pháp lý & Hồ sơ giao dịch",
  description:
    "Tư vấn pháp lý, hỗ trợ công chứng và thủ tục giấy tờ bất động sản theo quy trình 5 bước rõ ràng.",
};

export default async function ServicesPage() {
  const settings = await getSiteSettings();

  return (
    <div className="py-10 sm:py-14">
      <div className="container-logen">
        <Suspense fallback={null}>
          <ServicesExperience
            brandName={settings.brandName}
            hotline={settings.hotline}
            zaloUrl={settings.zaloUrl}
            workingHours={settings.workingHours}
          />
        </Suspense>
      </div>
    </div>
  );
}
