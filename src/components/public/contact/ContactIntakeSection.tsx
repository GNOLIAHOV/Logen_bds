"use client";

import { useEffect, useId, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Building2,
  Check,
  ChevronRight,
  FileText,
  Home,
  KeyRound,
  Layers,
  Loader2,
  MapPin,
  MessageSquare,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import {
  composeContactLeadMessage,
  CONTACT_NEEDS,
  DEFAULT_CONTACT_PREP,
  resolveContactNeed,
} from "@/lib/contact-data";
import { VN_PHONE_REGEX } from "@/lib/validation";

interface ContactIntakeSectionProps {
  brandName: string;
  initialNeedId: string;
  initialInterest: string;
}

const NEED_ICONS = {
  mua: Home,
  thue: KeyRound,
  "du-an": Building2,
  "tu-van-phap-ly": ShieldCheck,
  "ho-tro-cong-chung": FileText,
  "thu-tuc-giay-to": Layers,
} as const;

const PREP_ICONS = [MessageSquare, MapPin, FileText] as const;

const FIELD_CLASS =
  "mt-1.5 h-11 w-full rounded-xl bg-[var(--surface-bg)] px-3.5 text-sm text-[var(--ink-900)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold-500)]";

/**
 * Band 1 of /lien-he: 5:7 split intake section with 6 consultation topic tiles,
 * dynamic topic-aware preparation checklist, and real /api/leads submission.
 */
export function ContactIntakeSection({
  brandName,
  initialNeedId,
  initialInterest,
}: ContactIntakeSectionProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const resolvedNeedId =
    resolveContactNeed(searchParams.get("need") || searchParams.get("nhu_cau") || "")?.id ||
    initialNeedId;
  const resolvedInterest =
    searchParams.get("interest") || searchParams.get("quan_tam") || initialInterest;
  const baseId = useId();
  const nameId = `${baseId}-name`;
  const phoneId = `${baseId}-phone`;
  const emailId = `${baseId}-email`;
  const interestId = `${baseId}-interest`;
  const messageId = `${baseId}-message`;

  const [selectedNeedId, setSelectedNeedId] = useState(resolvedNeedId);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [interest, setInterest] = useState(resolvedInterest);
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setSelectedNeedId(resolvedNeedId);
  }, [resolvedNeedId]);

  useEffect(() => {
    setInterest(resolvedInterest);
  }, [resolvedInterest]);

  const activeNeed = CONTACT_NEEDS.find((n) => n.id === selectedNeedId) || null;
  const prepHeading = activeNeed ? activeNeed.prepHeading : DEFAULT_CONTACT_PREP.heading;
  const prepItems = activeNeed ? activeNeed.prepItems : DEFAULT_CONTACT_PREP.items;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (!activeNeed) {
      nextErrors.topic = "Vui lòng chọn nhu cầu bạn đang cần tư vấn.";
    }
    if (fullName.trim().length < 2) {
      nextErrors.fullName = "Vui lòng nhập họ tên của bạn.";
    }
    if (!VN_PHONE_REGEX.test(phone.replace(/[\s.-]/g, ""))) {
      nextErrors.phone = "Vui lòng nhập số điện thoại Việt Nam hợp lệ.";
    }
    const cleanEmail = email.trim();
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      nextErrors.email = "Vui lòng nhập email đúng định dạng.";
    }
    if (!consent) {
      nextErrors.consent = `Bạn cần đồng ý để ${brandName} được phép liên hệ hỗ trợ.`;
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || !activeNeed) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: activeNeed.leadType,
          topic: activeNeed.label,
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: cleanEmail,
          message: composeContactLeadMessage(interest, message),
          sourcePath: "/lien-he",
          consent: true,
          website,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Chưa gửi được yêu cầu. Vui lòng kiểm tra lại thông tin.");
        return;
      }

      toast.success(`Đã tiếp nhận yêu cầu (${data.code}).`);
      router.push(`/cam-on?type=lead&code=${encodeURIComponent(data.code)}`);
    } catch {
      toast.error("Kết nối tạm gián đoạn. Vui lòng thử lại sau ít phút.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="phieu-tiep-nhan"
      className="scroll-mt-24 grid items-start gap-8 lg:grid-cols-[5fr_7fr] lg:gap-12"
    >
      {/* Left Intro & Dynamic Preparation Checklist Photo Card */}
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-semibold leading-[1.15] tracking-[-0.03em] text-[var(--navy-900)] sm:text-5xl">
            Gửi yêu cầu tư vấn
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-600)] sm:text-base">
            Chọn việc cần làm, {brandName} gọi lại xác nhận nhanh.
          </p>
        </div>

        <div className="relative overflow-hidden rounded-3xl bg-[var(--navy-950)] shadow-md">
          <img
            src="/images/services/legal-review.webp"
            alt={`Trao đổi hồ sơ và chuẩn bị thông tin cùng ${brandName}`}
            fetchPriority="high"
            decoding="async"
            className="aspect-[3/2] w-full object-cover"
          />
          <div
            className="pointer-events-none absolute inset-0 hidden lg:block"
            style={{ background: "var(--card-news-scrim)" }}
            aria-hidden="true"
          />

          <div className="hidden lg:block lg:p-6 lg:pt-0">
            <div className="relative z-10 -mt-20 rounded-2xl bg-[var(--navy-950)]/90 p-5 text-white">
              <p className="font-display text-sm font-bold text-[var(--gold-400)]">
                {prepHeading}
              </p>
              <ul className="mt-3 divide-y divide-white/10 text-xs leading-relaxed text-white/90">
                {prepItems.map((item, idx) => {
                  const Icon = PREP_ICONS[idx % PREP_ICONS.length];
                  return (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 py-2.5 first:pt-0 last:pb-0"
                    >
                      <Icon
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-400)]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Right Consultation Intake Form Card */}
      <form
        noValidate
        onSubmit={handleSubmit}
        className="space-y-5 rounded-3xl bg-[var(--surface-card)] p-5 shadow-md sm:p-8"
      >
        <fieldset className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <legend className="font-display text-base font-bold text-[var(--navy-900)]">
              Bạn cần tư vấn về *
            </legend>
            {initialNeedId && activeNeed?.id === initialNeedId && (
              <span className="text-xs font-medium text-[var(--gold-600)]">
                Đã chọn sẵn theo mục bạn vừa xem
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {CONTACT_NEEDS.map((need) => {
              const selected = selectedNeedId === need.id;
              const Icon = NEED_ICONS[need.id as keyof typeof NEED_ICONS] || FileText;
              return (
                <label
                  key={need.id}
                  className={`relative flex min-h-[62px] cursor-pointer items-center gap-2.5 rounded-2xl p-3 text-left text-xs font-semibold leading-snug transition-colors ${
                    selected
                      ? "bg-[var(--navy-900)] text-white shadow-sm"
                      : "bg-[var(--surface-bg)] text-[var(--navy-900)] hover:bg-[var(--gold-100)]"
                  }`}
                >
                  <input
                    type="radio"
                    name="contact_need"
                    value={need.id}
                    checked={selected}
                    onChange={() => {
                      setSelectedNeedId(need.id);
                      if (errors.topic) {
                        setErrors((prev) => {
                          const next = { ...prev };
                          delete next.topic;
                          return next;
                        });
                      }
                    }}
                    className="sr-only"
                  />
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                      selected
                        ? "bg-[var(--gold-500)] text-[var(--navy-950)]"
                        : "bg-[var(--gold-100)] text-[var(--navy-900)]"
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1 pr-2">{need.label}</span>
                  {selected && (
                    <Check
                      className="h-3.5 w-3.5 shrink-0 text-[var(--gold-400)]"
                      aria-hidden="true"
                    />
                  )}
                </label>
              );
            })}
          </div>
          {errors.topic && (
            <p className="text-xs font-medium text-[var(--danger-700)]">{errors.topic}</p>
          )}
        </fieldset>

        {/* Mobile Inline Dynamic Preparation Checklist */}
        <div className="rounded-2xl bg-[var(--surface-slate)] p-4 lg:hidden">
          <p className="font-display text-sm font-bold text-[var(--navy-900)]">
            {prepHeading}
          </p>
          <ul className="mt-2.5 divide-y divide-[var(--border-subtle)] text-xs text-[var(--ink-700)]">
            {prepItems.map((item, idx) => {
              const Icon = PREP_ICONS[idx % PREP_ICONS.length];
              return (
                <li
                  key={`mobile-${item}`}
                  className="flex items-start gap-2.5 py-2 first:pt-0 last:pb-0"
                >
                  <Icon
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--gold-600)]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={nameId} className="block text-xs font-semibold text-[var(--navy-900)]">
              Họ và tên *
            </label>
            <input
              id={nameId}
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Tên của bạn"
              aria-invalid={Boolean(errors.fullName)}
              className={FIELD_CLASS}
            />
            {errors.fullName && (
              <p className="mt-1 text-xs text-[var(--danger-700)]">{errors.fullName}</p>
            )}
          </div>

          <div>
            <label htmlFor={phoneId} className="block text-xs font-semibold text-[var(--navy-900)]">
              Số điện thoại *
            </label>
            <input
              id={phoneId}
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={`Số để ${brandName} gọi lại`}
              aria-invalid={Boolean(errors.phone)}
              className={FIELD_CLASS}
            />
            {errors.phone && (
              <p className="mt-1 text-xs text-[var(--danger-700)]">{errors.phone}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor={emailId} className="block text-xs font-semibold text-[var(--navy-900)]">
            Email (không bắt buộc)
          </label>
          <input
            id={emailId}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email nhận tài liệu"
            aria-invalid={Boolean(errors.email)}
            className={FIELD_CLASS}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-[var(--danger-700)]">{errors.email}</p>
          )}
        </div>

        <div>
          <label htmlFor={interestId} className="block text-xs font-semibold text-[var(--navy-900)]">
            Dự án hoặc tin đang quan tâm (không bắt buộc)
          </label>
          <input
            id={interestId}
            type="text"
            value={interest}
            onChange={(e) => setInterest(e.target.value)}
            placeholder="Tên dự án hoặc mã tin bất động sản"
            className={FIELD_CLASS}
          />
        </div>

        <div>
          <label htmlFor={messageId} className="block text-xs font-semibold text-[var(--navy-900)]">
            Nội dung (không bắt buộc)
          </label>
          <textarea
            id={messageId}
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tình huống của bạn, khu vực, ngân sách hoặc hồ sơ đang vướng"
            className="mt-1.5 w-full rounded-xl bg-[var(--surface-bg)] p-3.5 text-sm text-[var(--ink-900)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold-500)]"
          />
        </div>

        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          className="hidden"
        />

        <div>
          <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-[var(--ink-600)]">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              aria-invalid={Boolean(errors.consent)}
              className="mt-0.5 h-4 w-4 rounded accent-[var(--navy-900)]"
            />
            <span>Tôi đồng ý để {brandName} dùng thông tin này để liên hệ tư vấn.</span>
          </label>
          {errors.consent && (
            <p className="mt-1 text-xs text-[var(--danger-700)]">{errors.consent}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full whitespace-nowrap items-center justify-center gap-2 rounded-full bg-[var(--gold-500)] px-6 py-3.5 text-sm font-bold text-[var(--navy-950)] transition-colors hover:bg-[var(--gold-400)] disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-4 w-4" aria-hidden="true" />}
          <span>{submitting ? "Đang gửi yêu cầu…" : "Gửi yêu cầu tư vấn"}</span>
          {!submitting && <ChevronRight className="h-4 w-4" aria-hidden="true" />}
        </button>
      </form>
    </section>
  );
}
