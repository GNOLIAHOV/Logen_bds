"use client";

import { useEffect, useId, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { DEFAULT_TOPICS } from "@/lib/constants";

interface LeadFormProps {
  defaultType?: "CONSULTATION" | "VIEWING" | "LEGAL";
  defaultTopic?: string;
  topics?: string[];
  projectId?: string | null;
  listingId?: string | null;
  sourcePath: string;
  sectionId?: string;
  heading?: string;
  subtitle?: string;
  messagePlaceholder?: string;
  prefillMessage?: string;
  prefillTopic?: string;
  prefillSignal?: number;
  showPreferredDate?: boolean;
  redirectToThankYou?: boolean;
}

const INPUT_CLASS =
  "mt-1 h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 text-sm text-[var(--ink-900)] outline-none transition-colors focus:border-[var(--navy-900)]";

export function LeadForm({
  defaultType = "CONSULTATION",
  defaultTopic = "Mua bất động sản",
  topics = [...DEFAULT_TOPICS],
  projectId = null,
  listingId = null,
  sourcePath,
  sectionId,
  heading = "Gửi yêu cầu tư vấn",
  subtitle = "Thông tin của bạn được lưu trực tiếp vào hệ thống để chuyên viên liên hệ xác nhận nhanh.",
  messagePlaceholder = "Ngân sách dự kiến, khu vực hoặc câu hỏi cụ thể…",
  prefillMessage,
  prefillTopic,
  prefillSignal = 0,
  showPreferredDate = true,
  redirectToThankYou = false,
}: LeadFormProps) {
  const router = useRouter();
  const baseId = useId();
  const fullNameId = `${baseId}-fullname`;
  const phoneId = `${baseId}-phone`;
  const emailId = `${baseId}-email`;
  const preferredDateId = `${baseId}-preferred-date`;
  const messageId = `${baseId}-message`;

  const [topic, setTopic] = useState(defaultTopic);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);

  useEffect(() => {
    if (prefillSignal <= 0) return;
    setMessage(prefillMessage || "");
    if (prefillTopic && topics.includes(prefillTopic)) {
      setTopic(prefillTopic);
    }
    setSubmittedCode(null);
    setErrors((prev) => {
      if (!prev.message && !prev.topic) return prev;
      const next = { ...prev };
      delete next.message;
      delete next.topic;
      return next;
    });
  }, [prefillSignal, prefillMessage, prefillTopic, topics]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!topic) nextErrors.topic = "Vui lòng chọn nhu cầu hỗ trợ.";
    if (fullName.trim().length < 2) nextErrors.fullName = "Vui lòng nhập họ tên của bạn.";
    if (!/^(0|\+84)[0-9]{8,10}$/.test(phone.replace(/[\s.-]/g, ""))) {
      nextErrors.phone = "Vui lòng nhập số điện thoại Việt Nam hợp lệ.";
    }
    const cleanEmail = email.trim();
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      nextErrors.email = "Vui lòng nhập email đúng định dạng.";
    }
    if (!consent) nextErrors.consent = "Bạn cần đồng ý để được liên hệ hỗ trợ.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: defaultType,
          topic,
          fullName,
          phone,
          email: cleanEmail,
          preferredDate,
          message,
          sourcePath,
          projectId,
          listingId,
          consent,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data?.fieldErrors && typeof data.fieldErrors === "object") {
          const serverErrors: Record<string, string> = {};
          for (const [k, msgs] of Object.entries(data.fieldErrors)) {
            if (Array.isArray(msgs) && msgs.length > 0 && typeof msgs[0] === "string") {
              serverErrors[k] = msgs[0];
            }
          }
          if (Object.keys(serverErrors).length > 0) {
            setErrors(serverErrors);
          }
        }
        toast.error(data.error || "Không thể gửi yêu cầu. Vui lòng thử lại.");
        return;
      }

      toast.success("Đã ghi nhận yêu cầu tư vấn của bạn.");
      if (redirectToThankYou) {
        router.push(`/cam-on?code=${encodeURIComponent(data.code)}&type=lead`);
        return;
      }
      setSubmittedCode(data.code);
      setFullName("");
      setPhone("");
      setEmail("");
      setPreferredDate("");
      setMessage("");
      setConsent(false);
    } catch {
      toast.error("Lỗi kết nối máy chủ. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedCode) {
    return (
      <div
        id={sectionId}
        className="scroll-mt-24 rounded-2xl border border-[var(--gold-500)]/40 bg-[var(--gold-100)]/40 p-6"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[var(--success-700)]" />
          <div>
            <h3 className="font-display text-lg font-bold text-[var(--navy-900)]">
              Đã tiếp nhận yêu cầu thành công
            </h3>
            <p className="mt-1 text-sm text-[var(--ink-700)]">
              Mã theo dõi yêu cầu của bạn:{" "}
              <strong className="text-[var(--navy-900)]">{submittedCode}</strong>
            </p>
            <p className="mt-2 text-xs text-[var(--ink-600)]">
              Chuyên viên sẽ liên hệ qua số điện thoại bạn đã đăng ký trong giờ làm việc.
            </p>
            <button
              type="button"
              onClick={() => setSubmittedCode(null)}
              className="mt-4 rounded-full border border-[var(--navy-900)] px-4 py-1.5 text-xs font-semibold text-[var(--navy-900)] hover:bg-[var(--navy-900)] hover:text-white"
            >
              Gửi yêu cầu khác
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      id={sectionId}
      onSubmit={handleSubmit}
      noValidate
      className="scroll-mt-24 space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 sm:p-6"
    >
      <div>
        <h3 className="font-display text-lg font-bold text-[var(--navy-900)]">{heading}</h3>
        <p className="mt-1 text-xs leading-relaxed text-[var(--ink-600)]">{subtitle}</p>
      </div>

      {/* Honeypot */}
      <div className="hidden" aria-hidden="true">
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {topics.length > 1 && (
        <div>
          <p className="mb-2 text-xs font-semibold text-[var(--ink-900)]">Bạn cần hỗ trợ việc gì?</p>
          <div className="flex flex-wrap gap-2">
            {topics.map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={topic === t}
                onClick={() => setTopic(t)}
                className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  topic === t
                    ? "border-[var(--navy-900)] bg-[var(--navy-900)] text-white"
                    : "border-[var(--border-subtle)] bg-[var(--surface-bg)] text-[var(--ink-700)] hover:border-[var(--navy-700)]"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          {errors.topic && <p className="mt-1 text-xs text-[var(--danger-700)]">{errors.topic}</p>}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={fullNameId} className="block text-xs font-semibold text-[var(--ink-900)]">
            Họ và tên <span className="text-[var(--danger-700)]">*</span>
          </label>
          <input
            id={fullNameId}
            type="text"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: "" }));
            }}
            placeholder="Nguyễn Văn A"
            aria-invalid={Boolean(errors.fullName)}
            className={INPUT_CLASS}
          />
          {errors.fullName && (
            <p className="mt-1 text-xs text-[var(--danger-700)]">{errors.fullName}</p>
          )}
        </div>

        <div>
          <label htmlFor={phoneId} className="block text-xs font-semibold text-[var(--ink-900)]">
            Số điện thoại <span className="text-[var(--danger-700)]">*</span>
          </label>
          <input
            id={phoneId}
            type="tel"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              if (errors.phone) setErrors((prev) => ({ ...prev, phone: "" }));
            }}
            placeholder="0912 345 678"
            aria-invalid={Boolean(errors.phone)}
            className={INPUT_CLASS}
          />
          {errors.phone && <p className="mt-1 text-xs text-[var(--danger-700)]">{errors.phone}</p>}
        </div>
      </div>

      <div className={showPreferredDate ? "grid gap-3 sm:grid-cols-2" : "grid gap-3"}>
        <div>
          <label htmlFor={emailId} className="block text-xs font-semibold text-[var(--ink-900)]">
            Email (tùy chọn)
          </label>
          <input
            id={emailId}
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((prev) => ({ ...prev, email: "" }));
            }}
            placeholder="tenban@gmail.com"
            aria-invalid={Boolean(errors.email)}
            className={INPUT_CLASS}
          />
          {errors.email && <p className="mt-1 text-xs text-[var(--danger-700)]">{errors.email}</p>}
        </div>

        {showPreferredDate && (
          <div>
            <label
              htmlFor={preferredDateId}
              className="block text-xs font-semibold text-[var(--ink-900)]"
            >
              Ngày & khung giờ muốn xem / trao đổi
            </label>
            <input
              id={preferredDateId}
              type="text"
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              placeholder="VD: Sáng thứ 7, 09:30"
              className={INPUT_CLASS}
            />
          </div>
        )}
      </div>

      <div>
        <label htmlFor={messageId} className="block text-xs font-semibold text-[var(--ink-900)]">
          Ghi chú nhu cầu (tùy chọn)
        </label>
        <textarea
          id={messageId}
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={messagePlaceholder}
          className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-2 text-sm text-[var(--ink-900)] outline-none transition-colors focus:border-[var(--navy-900)]"
        />
      </div>

      <div>
        <label className="flex items-start gap-2.5 text-xs text-[var(--ink-700)]">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => {
              setConsent(e.target.checked);
              if (errors.consent) setErrors((prev) => ({ ...prev, consent: "" }));
            }}
            className="mt-0.5 h-4 w-4 rounded accent-[var(--navy-900)]"
          />
          <span>
            Tôi đồng ý để bộ phận tư vấn liên hệ lại qua số điện thoại/Zalo nhằm hỗ trợ yêu cầu này.
          </span>
        </label>
        {errors.consent && (
          <p className="mt-1 text-xs text-[var(--danger-700)]">{errors.consent}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--navy-900)] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--navy-800)] disabled:opacity-60"
      >
        {submitting ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Send className="h-4 w-4 text-[var(--gold-400)]" aria-hidden="true" />
        )}
        <span>{submitting ? "Đang gửi yêu cầu…" : "Gửi yêu cầu ngay"}</span>
      </button>
    </form>
  );
}
