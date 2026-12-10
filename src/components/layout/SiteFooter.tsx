"use client";

import Link from "next/link";
import { ArrowUp, ArrowUpRight, Building2, Clock, Mail, MapPin, Phone } from "lucide-react";
import { EmailActionLink } from "@/components/ui/EmailActionLink";
import type { SiteSettingDTO } from "@/lib/site-settings";

interface SiteFooterProps {
  settings: SiteSettingDTO;
}

export function SiteFooter({ settings }: SiteFooterProps) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  return (
    <footer className="border-t border-white/10 bg-[var(--navy-950)] text-white">
      <div className="container-logen py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.35fr_0.85fr_1fr_1.3fr]">
          <div className="space-y-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 font-display text-xl font-bold whitespace-nowrap"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--gold-500)] text-[var(--navy-950)]">
                <Building2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>{settings.brandName}</span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-white/75">{settings.tagline}</p>
            <div className="pt-1">
              <Link
                href="/lien-he"
                className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-full bg-[var(--gold-500)] px-5 py-2.5 text-sm font-bold text-[var(--navy-950)] transition-colors hover:bg-[var(--gold-400)]"
              >
                <span>Kết nối với {settings.brandName}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div>
            <h2 className="font-display text-sm font-semibold text-[var(--gold-400)]">
              Danh mục
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li>
                <Link href="/gioi-thieu" className="hover:text-white">
                  Giới thiệu
                </Link>
              </li>
              <li>
                <Link href="/du-an" className="hover:text-white">
                  Dự án
                </Link>
              </li>
              <li>
                <Link href="/san-pham?nhom=CAN_HO#danh-sach-san-pham" className="hover:text-white">
                  Căn hộ
                </Link>
              </li>
              <li>
                <Link href="/san-pham?nhom=NHA_DAT#danh-sach-san-pham" className="hover:text-white">
                  Nhà đất
                </Link>
              </li>
              <li>
                <Link href="/so-sanh" className="hover:text-white">
                  Tin đã lưu & so sánh
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-display text-sm font-semibold text-[var(--gold-400)]">
              Dịch vụ
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li>
                <Link href="/dang-tin" className="hover:text-white">
                  Đăng tin bất động sản
                </Link>
              </li>
              <li>
                <Link href="/tra-cuu-tin" className="hover:text-white">
                  Tra cứu hồ sơ
                </Link>
              </li>
              <li>
                <Link href="/dich-vu" className="hover:text-white">
                  Dịch vụ pháp lý
                </Link>
              </li>
              <li>
                <Link href="/tin-tuc" className="hover:text-white">
                  Tin tức
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-display text-sm font-semibold text-[var(--gold-400)]">
              Liên hệ trực tiếp
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-white/80">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-400)]" aria-hidden="true" />
                <a href={`tel:${settings.hotline.replace(/\s+/g, "")}`} className="hover:text-white">
                  Hotline: {settings.hotline}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-400)]" aria-hidden="true" />
                <EmailActionLink email={settings.contactEmail} className="hover:text-white" />
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-400)]" aria-hidden="true" />
                <span>{settings.officeAddress}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-400)]" aria-hidden="true" />
                <span>{settings.workingHours}</span>
              </li>
            </ul>
            <div className="mt-4">
              <Link
                href="/lien-he"
                className="inline-flex whitespace-nowrap items-center gap-1.5 text-sm font-semibold text-[var(--gold-400)] transition-colors hover:text-white"
              >
                <span>Liên hệ tư vấn</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/60 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {settings.brandName}. Công ty bất động sản & hỗ trợ pháp lý.
          </p>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex whitespace-nowrap items-center gap-1.5 text-xs font-medium text-white/75 transition-colors hover:text-[var(--gold-400)]"
          >
            <span>Về đầu trang</span>
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
