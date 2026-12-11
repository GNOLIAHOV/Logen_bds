import { Suspense } from "react";
import type { Metadata } from "next";
import { ContactDirectBand } from "@/components/public/contact/ContactDirectBand";
import { ContactIntakeSection } from "@/components/public/contact/ContactIntakeSection";
import { ContactProcessSection } from "@/components/public/contact/ContactProcessSection";
import { getSiteSettings } from "@/lib/site-settings";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Liên hệ & Nhận tư vấn",
  description: "Gửi yêu cầu tư vấn mua bán, cho thuê, kiểm tra pháp lý hoặc đặt lịch xem nhà.",
};

export default async function ContactPage() {
  const settings = await getSiteSettings();

  return (
    <div className="py-10 sm:py-14">
      <div className="container-logen space-y-16 sm:space-y-20">
        <Suspense fallback={null}>
          <ContactIntakeSection
            brandName={settings.brandName}
            initialNeedId=""
            initialInterest=""
          />
        </Suspense>

        <ContactProcessSection brandName={settings.brandName} />

        <ContactDirectBand settings={settings} />
      </div>
    </div>
  );
}
