import type { Metadata } from "next";
import { ServicesExperience } from "@/components/public/ServicesExperience";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dịch vụ pháp lý & Hồ sơ giao dịch",
  description:
    "Tư vấn pháp lý, hỗ trợ công chứng và thủ tục giấy tờ bất động sản theo quy trình 5 bước rõ ràng.",
};

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [sp, settings] = await Promise.all([searchParams, getSiteSettings()]);
  const initialScenarioId =
    typeof sp.tinh_huong === "string" ? sp.tinh_huong : undefined;

  return (
    <div className="py-10 sm:py-14">
      <div className="container-logen">
        <ServicesExperience
          initialScenarioId={initialScenarioId}
          brandName={settings.brandName}
          hotline={settings.hotline}
          zaloUrl={settings.zaloUrl}
          workingHours={settings.workingHours}
        />
      </div>
    </div>
  );
}
