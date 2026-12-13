"use client";

import Link from "next/link";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import type { SiteSettingDTO } from "@/lib/site-settings";

interface SiteFooterProps {
  settings: SiteSettingDTO;
}

export function SiteFooter({ settings }: SiteFooterProps) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  return (
    <footer className="bg-[var(--navy-950)] text-white">
      <div className="container-logen py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1.15fr_1.25fr]">
          <div className="space-y-4">
            <Link href="/" className="inline-flex whitespace-nowrap">
              <BrandLogo brandName={settings.brandName} tone="dark" size="lg" />
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-white/70">{settings.tagline}</p>
            <div className="pt-1">
              <Link
                href="/lien-he"
                className="inline-flex whitespace-nowrap items-center gap-2 rounded-full bg-[var(--gold-500)] px-6 py-3 text-sm font-bold text-[var(--navy-950)] transition-colors hover:bg-[var(--gold-400)]"
              >
                <span>Kết nối với {settings.brandName}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div>
            <h2 className="font-display text-sm font-semibold text-white">Danh mục</h2>
            <ul className="mt-5 space-y-3 text-sm text-white/75">
              <li>
                <Link href="/gioi-thieu" className="hover:text-white">
                  Về {settings.brandName}
                </Link>
              </li>
              <li>
                <Link href="/du-an" className="hover:text-white">
                  Dự án nổi bật
                </Link>
              </li>
              <li>
                <Link href="/san-pham" className="hover:text-white">
                  Sản phẩm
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
            <h2 className="font-display text-sm font-semibold text-white">Dịch vụ</h2>
            <ul className="mt-5 space-y-3 text-sm text-white/75">
              <li>
                <Link href="/dich-vu#nhom-tu-van-phap-ly" className="hover:text-white">
                  Tư vấn pháp lý
                </Link>
              </li>
              <li>
                <Link href="/dich-vu#nhom-cong-chung" className="hover:text-white">
                  Hỗ trợ công chứng
                </Link>
              </li>
              <li>
                <Link href="/dich-vu#nhom-thu-tuc-giay-to" className="hover:text-white">
                  Hồ sơ chuyển nhượng
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-display text-sm font-semibold text-white">Hỗ trợ khách hàng</h2>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/75">
              Trao đổi cùng {settings.brandName} về nhu cầu bất động sản của bạn.
            </p>
            <Link
              href="/lien-he"
              className="mt-5 inline-flex whitespace-nowrap items-center gap-1.5 text-sm font-semibold text-[var(--gold-400)] transition-colors hover:text-white"
            >
              <span>Liên hệ tư vấn</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/55 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <p>
              © {new Date().getFullYear()} {settings.brandName}. Bảo lưu mọi quyền.
            </p>
            <Link href="/chinh-sach-bao-mat" className="text-white/70 hover:text-white">
              Chính sách bảo mật
            </Link>
          </div>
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
