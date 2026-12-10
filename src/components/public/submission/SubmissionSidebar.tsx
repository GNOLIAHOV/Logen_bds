import { Camera, CheckCircle2, CircleDashed, MapPin, ShieldCheck } from "lucide-react";
import { formatPriceMillion } from "@/lib/format";
import type { SubmissionChecklistRow } from "@/lib/submission-data";

interface SubmissionSidebarProps {
  transactionType: "BUY" | "RENT";
  propertyType: string;
  region: string;
  district: string;
  areaSqm: string;
  legalStatus: string;
  previewTitle: string;
  priceMillion: number | null;
  coverImage?: string;
  checklistRows: SubmissionChecklistRow[];
}

/**
 * Sticky right sidebar on /dang-tin showing live card preview and 3-section dossier status.
 */
export function SubmissionSidebar({
  transactionType,
  propertyType,
  region,
  district,
  areaSqm,
  legalStatus,
  previewTitle,
  priceMillion,
  coverImage,
  checklistRows,
}: SubmissionSidebarProps) {
  return (
    <aside className="h-fit space-y-5 lg:sticky lg:top-24">
      {/* Live Listing Card Preview */}
      <div className="rounded-3xl bg-[var(--surface-card)] p-4 shadow-md">
        <div className="mb-3 flex items-center justify-between gap-2 px-1">
          <h3 className="font-display text-sm font-bold text-[var(--navy-900)]">
            Xem trước, chưa đăng
          </h3>
          <span className="rounded-full bg-[var(--gold-100)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--navy-900)]">
            Chờ kiểm duyệt
          </span>
        </div>

        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[var(--surface-muted)]">
          {coverImage ? (
            <img
              src={coverImage}
              alt="Ảnh xem trước tin đăng"
              decoding="async"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center text-[var(--ink-600)]">
              <Camera className="h-6 w-6 text-[var(--ink-400)]" aria-hidden="true" />
              <span className="text-xs">Ảnh tải lên sẽ hiện tại đây</span>
            </div>
          )}

          <div className="absolute bottom-3 left-3 flex flex-wrap gap-1.5">
            <span className="rounded-full bg-[var(--surface-card)] px-2.5 py-1 text-[11px] font-semibold text-[var(--navy-900)] shadow-sm">
              {propertyType}
            </span>
            <span className="rounded-full bg-[var(--navy-900)] px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm">
              {transactionType === "BUY" ? "Mua bán" : "Cho thuê"}
            </span>
          </div>
        </div>

        <div className="space-y-2.5 px-1.5 pt-4 pb-1">
          <p className="font-display text-base font-bold leading-snug text-[var(--navy-900)]">
            {previewTitle}
          </p>
          <p className="flex items-center gap-1.5 text-xs text-[var(--ink-600)]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--gold-600)]" aria-hidden="true" />
            <span>
              {district.trim() || "Quận/Huyện"}, {region}
            </span>
          </p>
          <p className="flex items-center gap-1.5 text-xs text-[var(--ink-700)]">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[var(--gold-600)]" aria-hidden="true" />
            <span>{legalStatus}</span>
          </p>
          <div className="flex items-baseline justify-between border-t border-[var(--border-subtle)] pt-3">
            <span className="font-display text-lg font-bold text-[var(--gold-600)]">
              {formatPriceMillion(priceMillion, transactionType)}
            </span>
            <span className="text-xs text-[var(--ink-600)]">
              {areaSqm || "Chưa rõ"} m²
            </span>
          </div>
        </div>
      </div>

      {/* Live Phiếu hồ sơ Status */}
      <div className="rounded-3xl bg-[var(--surface-card)] p-5 shadow-md">
        <p className="text-xs font-semibold text-[var(--gold-600)]">Phiếu hồ sơ</p>
        <ul className="mt-3 divide-y divide-[var(--border-subtle)]">
          {checklistRows.map((row) => (
            <li key={row.id} className="flex items-start gap-2.5 py-3 first:pt-0 last:pb-0">
              {row.ready ? (
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success-700)]"
                  aria-hidden="true"
                />
              ) : (
                <CircleDashed
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-600)]"
                  aria-hidden="true"
                />
              )}
              <div>
                <a
                  href={`#${row.id}`}
                  className="whitespace-nowrap text-xs font-bold text-[var(--navy-900)] hover:text-[var(--gold-600)]"
                >
                  {row.title}
                </a>
                <p className="mt-0.5 text-xs text-[var(--ink-600)]">{row.summary}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
