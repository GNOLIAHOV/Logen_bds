import type { Metadata } from "next";
import { ListingSubmissionForm } from "@/components/public/ListingSubmissionForm";
import { SubmissionHeroSection } from "@/components/public/submission/SubmissionHeroSection";
import { SubmissionPrepSection } from "@/components/public/submission/SubmissionPrepSection";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Đăng tin bất động sản",
  description:
    "Gửi thông tin và hình ảnh bất động sản để bộ phận kiểm duyệt đối chiếu pháp lý và đăng bán.",
};

export default async function SubmitListingPage() {
  const settings = await getSiteSettings();

  return (
    <div className="py-8 sm:py-12">
      <div className="container-logen space-y-14 sm:space-y-16">
        <SubmissionHeroSection brandName={settings.brandName} />

        <SubmissionPrepSection />

        <ListingSubmissionForm
          brandName={settings.brandName}
          regions={settings.regions}
          hotline={settings.hotline}
          zaloUrl={settings.zaloUrl}
        />
      </div>
    </div>
  );
}
