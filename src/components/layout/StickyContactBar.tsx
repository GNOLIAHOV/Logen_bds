"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarCheck, MessageCircle, Phone } from "lucide-react";
import type { SiteSettingDTO } from "@/lib/site-settings";

interface StickyContactBarProps {
  settings: SiteSettingDTO;
}

export function StickyContactBar({ settings }: StickyContactBarProps) {
  const [visibleDesktop, setVisibleDesktop] = useState(false);
  const telHref = `tel:${settings.hotline.replace(/\s+/g, "")}`;

  useEffect(() => {
    const onScroll = () => {
      setVisibleDesktop(window.scrollY > 280);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* Desktop compact floating action dock (appears after scrolling past hero) */}
      <div
        className={`fixed bottom-4 right-4 z-30 hidden items-center gap-1.5 rounded-full border border-white/15 bg-[var(--navy-950)]/92 p-1.5 shadow-xl backdrop-blur-md transition-opacity duration-200 md:flex ${
          visibleDesktop ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <a
          href={telHref}
          className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20"
        >
          <Phone className="h-3.5 w-3.5 text-[var(--gold-400)]" aria-hidden="true" />
          <span>{settings.hotline}</span>
        </a>
        <a
          href={settings.zaloUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-card)] px-3.5 py-2 text-xs font-semibold text-[var(--navy-900)] transition-colors hover:bg-[var(--gold-100)]"
        >
          <MessageCircle className="h-3.5 w-3.5 text-[var(--navy-800)]" aria-hidden="true" />
          <span>Zalo</span>
        </a>
        <Link
          href="/lien-he"
          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--gold-500)] px-3.5 py-2 text-xs font-bold text-[var(--navy-950)] transition-colors hover:bg-[var(--gold-400)]"
        >
          <CalendarCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Tư vấn</span>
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
