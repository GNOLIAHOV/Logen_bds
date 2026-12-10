import type { ReactNode } from "react";

export const ADMIN_CARD =
  "rounded-3xl bg-[var(--surface-card)] p-5 shadow-sm sm:p-6";

export const ADMIN_SURFACE =
  "rounded-3xl bg-[var(--surface-card)] shadow-sm";

export const ADMIN_INPUT =
  "mt-1.5 h-10 w-full rounded-xl bg-[var(--surface-bg)] px-3.5 text-sm text-[var(--ink-900)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold-500)]";

export const ADMIN_INPUT_INLINE =
  "h-10 w-full rounded-xl bg-[var(--surface-bg)] px-3.5 text-sm text-[var(--ink-900)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold-500)]";

export const ADMIN_SELECT =
  "h-10 rounded-xl bg-[var(--surface-bg)] px-3.5 py-0 text-sm leading-none text-[var(--ink-900)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold-500)]";

export const ADMIN_SELECT_SM =
  "h-9 rounded-xl bg-[var(--surface-bg)] px-3 py-0 text-xs font-semibold leading-none text-[var(--ink-900)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold-500)]";

export const ADMIN_TEXTAREA =
  "mt-1.5 w-full rounded-xl bg-[var(--surface-bg)] p-3.5 text-sm text-[var(--ink-900)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold-500)]";

export const ADMIN_BTN_PRIMARY =
  "inline-flex whitespace-nowrap items-center justify-center gap-2 rounded-full bg-[var(--navy-900)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--navy-800)] disabled:opacity-60";

export const ADMIN_BTN_PRIMARY_SM =
  "inline-flex whitespace-nowrap items-center justify-center gap-1.5 rounded-full bg-[var(--navy-900)] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--navy-800)] disabled:opacity-60";

export const ADMIN_BTN_GOLD =
  "inline-flex whitespace-nowrap items-center justify-center gap-2 rounded-full bg-[var(--gold-500)] px-5 py-2.5 text-sm font-bold text-[var(--navy-950)] transition-colors hover:bg-[var(--gold-400)] disabled:opacity-60";

export const ADMIN_BTN_SECONDARY =
  "inline-flex whitespace-nowrap items-center justify-center gap-2 rounded-full bg-[var(--surface-bg)] px-4 py-2.5 text-sm font-semibold text-[var(--navy-900)] transition-colors hover:bg-[var(--gold-100)] disabled:opacity-60";

export const ADMIN_BTN_SECONDARY_SM =
  "inline-flex whitespace-nowrap items-center justify-center gap-1.5 rounded-full bg-[var(--surface-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--navy-900)] transition-colors hover:bg-[var(--gold-100)] disabled:opacity-60";

export const ADMIN_BTN_DANGER =
  "inline-flex whitespace-nowrap items-center justify-center gap-1.5 rounded-full bg-[var(--danger-700)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:opacity-90 disabled:opacity-60";

interface AdminPageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}

/**
 * Shared editorial page header used across all protected /admin screens.
 */
export function AdminPageHeader({ title, subtitle, actions }: AdminPageHeaderProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-[-0.03em] text-[var(--navy-900)] sm:text-3xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-sm text-[var(--ink-600)]">{subtitle}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}
