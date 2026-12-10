import Link from "next/link";
import { ChevronRight, Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { EmailActionLink } from "@/components/ui/EmailActionLink";
import type { SiteSettingDTO } from "@/lib/site-settings";

interface ContactDirectBandProps {
  settings: SiteSettingDTO;
}

const REGION_DESCRIPTIONS: Record<string, { summary: string; image: string }> = {
  "TP.HCM": {
    summary: "Căn hộ, nhà phố và biệt thự đã rà soát sổ tại các quận và TP. Thủ Đức.",
    image: "/images/seed/project-river-city.webp",
  },
  "Đồng Nai": {
    summary: "Đất nền và nhà thấp tầng quanh các trục kết nối hạ tầng về thành phố.",
    image: "/images/seed/listing-land-plot.webp",
  },
};

/**
 * Band 3 of /lien-he: Dark navy office contact details (live Admin settings)
 * paired with staggered regional listing cards.
 */
export function ContactDirectBand({ settings }: ContactDirectBandProps) {
  const activeRegions =
    settings.regions.length > 0 ? settings.regions.slice(0, 2) : ["TP.HCM", "Đồng Nai"];

  return (
    <section className="relative overflow-hidden rounded-3xl bg-[var(--navy-950)] p-6 text-white shadow-lg sm:p-10">
      <img
        src="/images/seed/hero-tower.webp"
        alt={`Văn phòng và kênh liên hệ ${settings.brandName}`}
        decoding="async"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[var(--navy-950)] via-[var(--navy-950)]/90 to-[var(--navy-950)]/75"
        aria-hidden="true"
      />

      <div className="relative z-10 grid items-center gap-8 lg:grid-cols-[1fr_1.05fr] lg:gap-12">
        <div className="space-y-6">
          <div>
            <h2 className="font-display text-2xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-3xl">
              Văn phòng và kênh liên hệ
            </h2>
            <p className="mt-2 text-sm text-white/75">
              {settings.brandName} hỗ trợ trực tiếp tại {settings.regions.join(" và ")}.
            </p>
          </div>

          <ul className="space-y-3 rounded-2xl bg-[var(--navy-900)]/90 p-5 text-sm text-white/90 shadow-sm">
            <li className="flex items-start gap-3">
              <Phone
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-400)]"
                aria-hidden="true"
              />
              <a
                href={`tel:${settings.hotline.replace(/\s+/g, "")}`}
                className="font-semibold hover:text-[var(--gold-400)]"
              >
                Hotline: {settings.hotline}
              </a>
            </li>
            <li className="flex items-start gap-3">
              <MessageCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-400)]"
                aria-hidden="true"
              />
              <a
                href={settings.zaloUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--gold-400)]"
              >
                Nhắn Zalo trực tiếp ({settings.zaloPhone})
              </a>
            </li>
            <li className="flex items-start gap-3">
              <Mail
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-400)]"
                aria-hidden="true"
              />
              <EmailActionLink
                email={settings.contactEmail}
                className="hover:text-[var(--gold-400)]"
              />
            </li>
            <li className="flex items-start gap-3">
              <MapPin
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-400)]"
                aria-hidden="true"
              />
              <span>{settings.officeAddress}</span>
            </li>
            <li className="flex items-start gap-3">
              <Clock
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-400)]"
                aria-hidden="true"
              />
              <span>{settings.workingHours}</span>
            </li>
          </ul>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <p className="text-sm text-white/80">Bạn muốn bán hoặc cho thuê tài sản?</p>
            <Link
              href="/dang-tin"
              className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-full bg-[var(--gold-500)] px-5 py-2.5 text-sm font-bold text-[var(--navy-950)] transition-colors hover:bg-[var(--gold-400)]"
            >
              <span>Đăng tin</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 sm:items-start">
          {activeRegions.map((region, idx) => {
            const meta = REGION_DESCRIPTIONS[region] || {
              summary: `Sản phẩm căn hộ, nhà phố và đất nền đang mở tại ${region}.`,
              image: "/images/seed/listing-townhouse.webp",
            };
            return (
              <article
                key={region}
                className={`relative flex min-h-[280px] flex-col justify-end overflow-hidden rounded-3xl bg-[var(--navy-900)] p-4 shadow-md sm:min-h-[320px] ${
                  idx === 1 ? "sm:mt-8" : ""
                }`}
              >
                <img
                  src={meta.image}
                  alt={`Bất động sản tại ${region}`}
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{ background: "var(--card-news-scrim)" }}
                  aria-hidden="true"
                />

                <div className="relative z-10 space-y-2 rounded-2xl bg-[var(--navy-950)]/90 p-4">
                  <h3 className="font-display text-lg font-bold text-white">{region}</h3>
                  <p className="text-xs leading-relaxed text-white/80">{meta.summary}</p>
                  <Link
                    href={`/san-pham?khu_vuc=${encodeURIComponent(region)}#danh-sach-san-pham`}
                    className="inline-flex whitespace-nowrap items-center gap-1.5 pt-1 text-xs font-bold text-[var(--gold-400)] hover:text-white"
                  >
                    <span>Xem tin tại {region}</span>
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
