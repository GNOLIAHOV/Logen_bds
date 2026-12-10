import type { Metadata } from "next";
import { ContactDirectBand } from "@/components/public/contact/ContactDirectBand";
import { ContactIntakeSection } from "@/components/public/contact/ContactIntakeSection";
import { ContactProcessSection } from "@/components/public/contact/ContactProcessSection";
import { resolveContactNeed } from "@/lib/contact-data";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Liên hệ & Nhận tư vấn",
  description: "Gửi yêu cầu tư vấn mua bán, cho thuê, kiểm tra pháp lý hoặc đặt lịch xem nhà.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [sp, settings] = await Promise.all([searchParams, getSiteSettings()]);
  const pick = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");

  const matchedNeed = resolveContactNeed(pick("need") || pick("nhu_cau"));
  const initialInterest = pick("interest") || pick("quan_tam");

  return (
    <div className="py-10 sm:py-14">
      <div className="container-logen space-y-16 sm:space-y-20">
        <ContactIntakeSection
          brandName={settings.brandName}
          initialNeedId={matchedNeed?.id || ""}
          initialInterest={initialInterest}
        />

        <ContactProcessSection brandName={settings.brandName} />

        <ContactDirectBand settings={settings} />
      </div>
    </div>
  );
}
