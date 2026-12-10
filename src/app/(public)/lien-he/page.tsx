import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { LeadForm } from "@/components/public/LeadForm";
import { EmailActionLink } from "@/components/ui/EmailActionLink";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Liên hệ & Nhận tư vấn",
  description: "Gửi yêu cầu tư vấn mua bán, cho thuê, kiểm tra pháp lý hoặc đặt lịch xem nhà.",
};

const AFTER_STEPS = [
  {
    step: "1",
    title: "Gọi xác nhận nhu cầu",
    desc: "Chuyên viên gọi lại trong giờ làm việc để nắm ngân sách, vị trí hoặc giấy tờ cần kiểm.",
  },
  {
    step: "2",
    title: "Gửi phương án hoặc hẹn xem",
    desc: "Gửi danh sách căn phù hợp, mặt bằng hoặc sắp xếp lịch xem nhà thực tế.",
  },
  {
    step: "3",
    title: "Chốt bước tiếp theo",
    desc: "Thống nhất phương án đặt cọc, công chứng và sang tên an toàn.",
  },
];

export default async function ContactPage() {
  const settings = await getSiteSettings();

  return (
    <div className="py-10 sm:py-14">
      <div className="container-logen space-y-10">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-extrabold text-[var(--navy-900)] sm:text-4xl">
            Gửi yêu cầu tư vấn{" "}
            <span className="text-[var(--gold-600)]">và hẹn xem nhà</span>
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-600)] sm:text-base">
            Chọn đúng nhu cầu, chuyên viên sẽ liên hệ xác nhận nhanh theo khung giờ bạn muốn.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:items-start">
          <LeadForm
            defaultType="CONSULTATION"
            defaultTopic="Mua bất động sản"
            sourcePath="/lien-he"
            heading="Phiếu yêu cầu hỗ trợ"
            subtitle="Chọn đúng nhóm nhu cầu để được phân công xử lý nhanh nhất."
            redirectToThankYou={true}
          />

          <aside className="space-y-6">
            <div className="overflow-hidden rounded-2xl bg-[var(--surface-muted)]">
              <img
                src="/images/services/workbench-consult.webp"
                alt={`Trao đổi hồ sơ trực tiếp tại ${settings.brandName}`}
                className="aspect-[16/10] w-full object-cover"
              />
            </div>

            <div className="rounded-2xl bg-[var(--navy-950)] p-6 text-white">
              <h2 className="font-display text-lg font-bold text-[var(--gold-400)]">
                Kênh liên hệ nhanh của {settings.brandName}
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-white/85">
                <li className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-400)]" aria-hidden="true" />
                  <a href={`tel:${settings.hotline.replace(/\s+/g, "")}`} className="font-semibold hover:text-white">
                    Hotline: {settings.hotline}
                  </a>
                </li>
                <li className="flex items-start gap-3">
                  <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-400)]" aria-hidden="true" />
                  <a href={settings.zaloUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                    Nhắn Zalo trực tiếp ({settings.zaloPhone})
                  </a>
                </li>
                <li className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-400)]" aria-hidden="true" />
                  <EmailActionLink email={settings.contactEmail} className="hover:text-white" />
                </li>
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-400)]" aria-hidden="true" />
                  <span>{settings.officeAddress}</span>
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-400)]" aria-hidden="true" />
                  <span>{settings.workingHours}</span>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6">
              <h2 className="font-display text-base font-bold text-[var(--navy-900)]">
                Sau khi gửi yêu cầu
              </h2>
              <div className="mt-4 space-y-4">
                {AFTER_STEPS.map((item) => (
                  <div key={item.step} className="flex items-start gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--navy-900)] text-xs font-bold text-[var(--gold-400)]">
                      {item.step}
                    </span>
                    <div>
                      <h3 className="font-display text-sm font-bold text-[var(--navy-900)]">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-xs leading-relaxed text-[var(--ink-600)]">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
