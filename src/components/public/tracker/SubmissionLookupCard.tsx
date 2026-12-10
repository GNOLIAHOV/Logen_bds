"use client";

import { CheckCircle2, Loader2, MessageCircle, Phone, Search } from "lucide-react";

interface SubmissionLookupCardProps {
  lookupCode: string;
  lookupPhone: string;
  lookingUp: boolean;
  lookupError: string;
  hotline: string;
  zaloUrl: string;
  onCodeChange: (value: string) => void;
  onPhoneChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

const INPUT_CLASS =
  "mt-1.5 h-11 w-full rounded-xl bg-[var(--surface-bg)] px-3.5 text-sm text-[var(--ink-900)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold-500)]";

const TRACK_GUIDE_STEPS = [
  "Nhập mã hồ sơ và số điện thoại đã đăng ký.",
  "Xem trạng thái duyệt và các mục bộ phận kiểm duyệt ghi nhận.",
  "Chỉnh sửa thông tin, bổ sung ảnh rồi gửi duyệt lại.",
];

/**
 * Editorial 2-column lookup card and instructions on /tra-cuu-tin.
 */
export function SubmissionLookupCard({
  lookupCode,
  lookupPhone,
  lookingUp,
  lookupError,
  hotline,
  zaloUrl,
  onCodeChange,
  onPhoneChange,
  onSubmit,
}: SubmissionLookupCardProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
      <div className="rounded-3xl bg-[var(--surface-card)] p-6 shadow-md sm:p-8">
        <h2 className="font-display text-xl font-bold text-[var(--navy-900)]">
          Nhập thông tin tra cứu hồ sơ
        </h2>
        <p className="mt-1.5 text-sm text-[var(--ink-600)]">
          Dùng đúng mã hồ sơ nhận khi gửi tin và số điện thoại chủ nhà để mở lại hồ sơ.
        </p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="track-code" className="block text-xs font-semibold text-[var(--navy-900)]">
              Mã hồ sơ
            </label>
            <input
              id="track-code"
              type="text"
              value={lookupCode}
              onChange={(e) => onCodeChange(e.target.value)}
              placeholder="VD: LG-SUB-261209-B202"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="track-phone" className="block text-xs font-semibold text-[var(--navy-900)]">
              Số điện thoại đã đăng ký
            </label>
            <input
              id="track-phone"
              type="tel"
              value={lookupPhone}
              onChange={(e) => onPhoneChange(e.target.value)}
              placeholder="Số điện thoại đã gửi trong hồ sơ"
              className={INPUT_CLASS}
            />
          </div>

          {lookupError && (
            <p className="rounded-xl bg-[var(--danger-100)] px-3.5 py-2.5 text-xs font-medium text-[var(--danger-700)]">
              {lookupError}
            </p>
          )}

          <button
            type="submit"
            disabled={lookingUp}
            className="inline-flex w-full whitespace-nowrap items-center justify-center gap-2 rounded-full bg-[var(--navy-900)] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[var(--navy-800)] disabled:opacity-60"
          >
            {lookingUp ? (
              <Loader2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Search className="h-4 w-4 text-[var(--gold-400)]" aria-hidden="true" />
            )}
            <span>{lookingUp ? "Đang tra cứu…" : "Tra cứu hồ sơ"}</span>
          </button>
        </form>
      </div>

      <aside className="space-y-5 rounded-3xl bg-[var(--navy-950)] p-6 text-white shadow-md sm:p-7">
        <div>
          <p className="text-xs font-semibold text-[var(--gold-400)]">Cách kiểm tra hồ sơ</p>
          <ul className="mt-4 space-y-3 text-sm text-white/85">
            {TRACK_GUIDE_STEPS.map((step, index) => (
              <li key={step} className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-400)]"
                  aria-hidden="true"
                />
                <span>
                  <strong className="text-white">{index + 1}.</strong> {step}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2.5 border-t border-white/10 pt-5">
          <p className="text-xs text-white/70">Quên mã hồ sơ? Liên hệ trực tiếp bộ phận duyệt tin:</p>
          <div className="flex flex-wrap gap-2">
            <a
              href={`tel:${hotline.replace(/\s+/g, "")}`}
              className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-full bg-[var(--gold-500)] px-4 py-2 text-xs font-bold text-[var(--navy-950)] transition-colors hover:bg-[var(--gold-400)]"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Gọi {hotline}</span>
            </a>
            <a
              href={zaloUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/25"
            >
              <MessageCircle className="h-3.5 w-3.5 text-[var(--gold-400)]" aria-hidden="true" />
              <span>Nhắn Zalo</span>
            </a>
          </div>
        </div>
      </aside>
    </div>
  );
}
