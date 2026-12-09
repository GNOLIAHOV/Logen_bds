import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { LeadForm } from "@/components/public/LeadForm";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Liên hệ & Nhận tư vấn",
  description: "Gửi yêu cầu tư vấn mua bán, cho thuê, kiểm tra pháp lý hoặc đặt lịch xem nhà.",
};

const AFTER_STEPS = [
  {
    step: "1",
    title: "Gọi lại xác nhận nhu cầu",
    desc: "Trong giờ làm việc, chuyên viên sẽ gọi lại qua số điện thoại bạn để lại để hiểu rõ ngân sách, vị trí hoặc vấn đề giấy tờ.",
  },
  {
    step: "2",
    title: "Gửi phương án hoặc hẹn xem thực tế",
    desc: "Gửi danh sách căn phù hợp, mặt bằng hoặc sắp xếp lịch xem nhà/kiểm tra bản chụp hồ sơ.",
  },
  {
    step: "3",
    title: "Thống nhất bước tiếp theo",
    desc: "Chốt phương án đàm phán, đặt cọc hoặc lộ trình công chứng sang tên an toàn.",
  },
];

export default async function ContactPage() {
  const settings = await getSiteSettings();

  return (
    <div className="py-10 sm:py-14">
      <div className="container-logen space-y-12">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-[var(--gold-600)]">Liên hệ trực tiếp</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-[var(--navy-900)] sm:text-4xl">
            Nhận tư vấn & đặt lịch xem nhà
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-600)] sm:text-base">
            Yêu cầu của bạn được lưu thẳng vào hệ thống quản lý để phản hồi nhanh — không cần gửi email thủ công.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <LeadForm
            defaultType="CONSULTATION"
            defaultTopic="Mua bất động sản"
            sourcePath="/lien-he"
            heading="Phiếu yêu cầu hỗ trợ"
            subtitle="Chọn đúng nhóm nhu cầu để được phân công xử lý nhanh nhất."
            redirectToThankYou={true}
          />

          <aside className="space-y-6">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--navy-950)] p-6 text-white">
              <h2 className="font-display text-lg font-bold text-[var(--gold-400)]">
                Kênh liên hệ nhanh của {settings.brandName}
              </h2>
              <ul className="mt-4 space-y-3.5 text-sm text-white/85">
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
                  <span>{settings.contactEmail}</span>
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

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6">
              <p className="text-xs font-bold text-[var(--gold-600)]">SAU KHI GỬI YÊU CẦU</p>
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
