import Link from "next/link";
import { CalendarCheck, MessageCircle, Phone } from "lucide-react";
import type { SiteSettingDTO } from "@/lib/site-settings";

interface StickyContactBarProps {
  settings: SiteSettingDTO;
}

export function StickyContactBar({ settings }: StickyContactBarProps) {
  const telHref = `tel:${settings.hotline.replace(/\s+/g, "")}`;

  return (
    <>
      {/* Desktop floating action bar */}
      <div className="fixed bottom-5 right-5 z-30 hidden flex-col gap-2 md:flex">
        <a
          href={telHref}
          className="inline-flex items-center gap-2 rounded-full border border-[var(--navy-800)] bg-[var(--navy-900)] px-4 py-2.5 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-[var(--navy-800)]"
        >
          <Phone className="h-4 w-4 text-[var(--gold-400)]" aria-hidden="true" />
          <span>{settings.hotline}</span>
        </a>
        <a
          href={settings.zaloUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--navy-900)] shadow-lg transition-colors hover:bg-[var(--gold-100)]"
        >
          <MessageCircle className="h-4 w-4 text-[var(--navy-800)]" aria-hidden="true" />
          <span>Nhắn Zalo</span>
        </a>
        <Link
          href="/lien-he"
          className="inline-flex items-center gap-2 rounded-full bg-[var(--gold-500)] px-4 py-2.5 text-sm font-semibold text-[var(--navy-950)] shadow-lg transition-colors hover:bg-[var(--gold-400)]"
        >
          <CalendarCheck className="h-4 w-4" aria-hidden="true" />
          <span>Đặt lịch / Tư vấn</span>
        </Link>
      </div>

      {/* Mobile bottom bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-subtle)] bg-white/95 px-3 py-2 backdrop-blur-md md:hidden">
        <div className="grid grid-cols-3 gap-2">
          <a
            href={telHref}
            className="flex items-center justify-center gap-1.5 rounded-full bg-[var(--navy-900)] py-2 text-xs font-semibold text-white"
          >
            <Phone className="h-3.5 w-3.5 text-[var(--gold-400)]" aria-hidden="true" />
            <span>Gọi ngay</span>
          </a>
          <a
            href={settings.zaloUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-bg)] py-2 text-xs font-semibold text-[var(--navy-900)]"
          >
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Zalo</span>
          </a>
          <Link
            href="/lien-he"
            className="flex items-center justify-center gap-1.5 rounded-full bg-[var(--gold-500)] py-2 text-xs font-semibold text-[var(--navy-950)]"
          >
            <CalendarCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Tư vấn</span>
          </Link>
        </div>
      </div>
    </>
  );
}
