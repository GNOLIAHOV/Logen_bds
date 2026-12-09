"use client";

import Link from "next/link";
import { ArrowUp, Building2, Clock, Mail, MapPin, Phone } from "lucide-react";
import type { SiteSettingDTO } from "@/lib/site-settings";

interface SiteFooterProps {
  settings: SiteSettingDTO;
}

export function SiteFooter({ settings }: SiteFooterProps) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="border-t border-white/10 bg-[var(--navy-950)] text-white">
      <div className="container-logen py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5 font-display text-xl font-bold">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--gold-500)] text-[var(--navy-950)]">
                <Building2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>{settings.brandName}</span>
            </Link>
            <p className="text-sm leading-relaxed text-white/75">{settings.tagline}</p>
            <p className="text-xs text-white/60">
              Khu vực trọng tâm: {settings.regions.join(", ")}
            </p>
          </div>

          <div>
            <h2 className="font-display text-sm font-semibold text-[var(--gold-400)]">
              Danh mục chính
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li>
                <Link href="/du-an" className="hover:text-white">
                  Dự án bất động sản
                </Link>
              </li>
              <li>
                <Link href="/san-pham?nhu_cau=BUY" className="hover:text-white">
                  Mua bán căn hộ & nhà đất
                </Link>
              </li>
              <li>
                <Link href="/san-pham?nhu_cau=RENT" className="hover:text-white">
                  Cho thuê căn hộ & nhà phố
                </Link>
              </li>
              <li>
                <Link href="/so-sanh" className="hover:text-white">
                  Tin đã lưu & So sánh
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-display text-sm font-semibold text-[var(--gold-400)]">
              Dịch vụ & Hướng dẫn
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li>
                <Link href="/dang-tin" className="hover:text-white">
                  Gửi tin đăng kiểm duyệt
                </Link>
              </li>
              <li>
                <Link href="/tra-cuu-tin" className="hover:text-white">
                  Tra cứu & bổ sung tin đăng
                </Link>
              </li>
              <li>
                <Link href="/dich-vu" className="hover:text-white">
                  Bàn hồ sơ giao dịch & Pháp lý
                </Link>
              </li>
              <li>
                <Link href="/tin-tuc" className="hover:text-white">
                  Tin tức & Kinh nghiệm mua thuê
                </Link>
              </li>
              <li>
                <Link href="/gioi-thieu" className="hover:text-white">
                  Về {settings.brandName}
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
                <a href={`mailto:${settings.contactEmail}`} className="hover:text-white">
                  {settings.contactEmail}
                </a>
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
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/60 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {settings.brandName}. Nền tảng giao dịch & pháp lý bất động sản.</p>
          <div className="flex items-center gap-4">
            <Link href="/admin" className="hover:text-white/90">
              Quản trị
            </Link>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5 text-white/85 transition-colors hover:bg-white/10"
            >
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Về đầu trang</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
