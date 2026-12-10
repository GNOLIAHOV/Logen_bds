"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  MessageCircle,
  Phone,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { SubmissionEditForm, type SubmissionEditValues } from "@/components/public/tracker/SubmissionEditForm";
import { SubmissionLookupCard } from "@/components/public/tracker/SubmissionLookupCard";
import { LISTING_STATUS_LABELS } from "@/lib/format";
import { MODERATION_ISSUE_LABELS } from "@/lib/moderation";

export interface TrackedSubmission {
  submissionCode: string;
  code: string;
  slug: string;
  title: string;
  transactionType: "BUY" | "RENT";
  propertyType: string;
  region: string;
  district: string;
  address: string;
  priceMillion: number | null;
  areaSqm: number;
  bedrooms: number | null;
  bathrooms: number | null;
  orientation: string;
  legalStatus: string;
  description: string;
  images: string[];
  privateDocImages: string[];
  status: string;
  ownerName: string;
  ownerPhone: string;
  ownerEmail: string;
  moderationIssues: string[];
  moderationNote: string;
  customerNotifiedAt: string | null;
  updatedAt: string;
  canEdit: boolean;
  editToken: string;
  publicPath: string | null;
}

interface SubmissionTrackerClientProps {
  initialCode?: string;
  initialToken?: string;
  regions: string[];
  brandName: string;
  hotline: string;
  zaloUrl: string;
}

function buildEditValuesFromRecord(item: TrackedSubmission): SubmissionEditValues {
  const unit: "TY" | "TRIEU" = item.transactionType === "RENT" ? "TRIEU" : "TY";
  const negotiable = item.priceMillion === null || item.priceMillion <= 0;
  const priceValue = negotiable || !item.priceMillion
    ? ""
    : unit === "TY"
      ? String(Math.round((item.priceMillion / 1000) * 1000) / 1000)
      : String(item.priceMillion);

  return {
    transactionType: item.transactionType,
    propertyType: item.propertyType,
    region: item.region,
    district: item.district,
    address: item.address,
    areaSqm: String(item.areaSqm),
    bedrooms: item.bedrooms !== null ? String(item.bedrooms) : "",
    bathrooms: item.bathrooms !== null ? String(item.bathrooms) : "",
    orientation: item.orientation || "",
    priceUnit: unit,
    priceValue,
    negotiable,
    title: item.title,
    legalStatus: item.legalStatus,
    description: item.description || "",
    images: item.images,
    privateDocImages: item.privateDocImages,
    ownerName: item.ownerName,
    ownerEmail: item.ownerEmail || "",
  };
}

export function SubmissionTrackerClient({
  initialCode = "",
  initialToken = "",
  regions,
  brandName,
  hotline,
  zaloUrl,
}: SubmissionTrackerClientProps) {
  const [lookupCode, setLookupCode] = useState(initialCode);
  const [lookupPhone, setLookupPhone] = useState("");
  const [lookingUp, setLookingUp] = useState(false);
  const [lookupError, setLookupError] = useState("");
  const [record, setRecord] = useState<TrackedSubmission | null>(null);
  const [resubmitDone, setResubmitDone] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formValues, setFormValues] = useState<SubmissionEditValues>({
    transactionType: "BUY",
    propertyType: "Căn hộ",
    region: regions[0] || "TP.HCM",
    district: "",
    address: "",
    areaSqm: "",
    bedrooms: "",
    bathrooms: "",
    orientation: "",
    priceUnit: "TY",
    priceValue: "",
    negotiable: false,
    title: "",
    legalStatus: "Sổ hồng riêng",
    description: "",
    images: [],
    privateDocImages: [],
    ownerName: "",
    ownerEmail: "",
  });

  const hydrateFromRecord = (item: TrackedSubmission) => {
    setRecord(item);
    setFormValues(buildEditValuesFromRecord(item));
  };

  const runLookup = async (code: string, phone: string, token: string) => {
    setLookingUp(true);
    setLookupError("");
    setResubmitDone(false);
    try {
      const res = await fetch("/api/submissions/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionCode: code.trim(),
          ownerPhone: phone.trim(),
          token: token.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLookupError(data.error || "Không tìm thấy hồ sơ phù hợp.");
        return;
      }
      hydrateFromRecord(data.item);
    } catch {
      setLookupError("Lỗi kết nối máy chủ. Vui lòng thử lại.");
    } finally {
      setLookingUp(false);
    }
  };

  useEffect(() => {
    if (initialCode.trim() && initialToken.trim()) {
      void runLookup(initialCode, "", initialToken);
    }
    // Only auto-run on initial signed-link mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupCode.trim() || !lookupPhone.trim()) {
      setLookupError("Vui lòng nhập đầy đủ mã hồ sơ và số điện thoại đã đăng ký.");
      return;
    }
    void runLookup(lookupCode, lookupPhone, "");
  };

  const handleFieldChange = <K extends keyof SubmissionEditValues>(
    key: K,
    value: SubmissionEditValues[K],
  ) => {
    setFormValues((prev) => ({ ...prev, [key]: value }));
  };

  const handlePropertyTypeChange = (nextType: string) => {
    setFormValues((prev) => ({
      ...prev,
      propertyType: nextType,
      bedrooms: nextType === "Đất nền" ? "" : prev.bedrooms,
      bathrooms: nextType === "Đất nền" ? "" : prev.bathrooms,
    }));
  };

  const handleTransactionChange = (nextTx: "BUY" | "RENT") => {
    setFormValues((prev) => ({
      ...prev,
      transactionType: nextTx,
      priceUnit: nextTx === "RENT" ? "TRIEU" : "TY",
    }));
  };

  const handleResubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!record) return;
    setSaving(true);
    const computedPriceMillion = (() => {
      if (formValues.negotiable || !formValues.priceValue.trim()) return null;
      const n = Number(formValues.priceValue);
      if (!Number.isFinite(n) || n <= 0) return null;
      return formValues.priceUnit === "TY" ? n * 1000 : n;
    })();

    try {
      const res = await fetch("/api/submissions/track", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionCode: record.submissionCode,
          token: record.editToken,
          transactionType: formValues.transactionType,
          propertyType: formValues.propertyType,
          region: formValues.region,
          district: formValues.district,
          address: formValues.address,
          areaSqm: Number(formValues.areaSqm),
          bedrooms:
            formValues.propertyType === "Đất nền"
              ? null
              : formValues.bedrooms.trim()
                ? Number(formValues.bedrooms)
                : null,
          bathrooms:
            formValues.propertyType === "Đất nền"
              ? null
              : formValues.bathrooms.trim()
                ? Number(formValues.bathrooms)
                : null,
          orientation: formValues.orientation,
          priceMillion: computedPriceMillion,
          title: formValues.title,
          legalStatus: formValues.legalStatus,
          description: formValues.description,
          images: formValues.images,
          privateDocImages: formValues.privateDocImages,
          ownerName: formValues.ownerName,
          ownerEmail: formValues.ownerEmail,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Không thể lưu cập nhật. Vui lòng kiểm tra lại thông tin.");
        return;
      }
      hydrateFromRecord(data.item);
      setResubmitDone(true);
      toast.success("Đã gửi bổ sung thành công! Hồ sơ đang chờ duyệt lại.");
    } catch {
      toast.error("Lỗi kết nối máy chủ khi gửi bổ sung.");
    } finally {
      setSaving(false);
    }
  };

  if (!record) {
    return (
      <SubmissionLookupCard
        lookupCode={lookupCode}
        lookupPhone={lookupPhone}
        lookingUp={lookingUp}
        lookupError={lookupError}
        hotline={hotline}
        zaloUrl={zaloUrl}
        onCodeChange={setLookupCode}
        onPhoneChange={setLookupPhone}
        onSubmit={handleLookupSubmit}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[var(--surface-card)] p-5 shadow-md sm:p-6">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-[var(--gold-100)] px-2.5 py-1 text-xs font-bold text-[var(--navy-900)]">
              {record.submissionCode}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                record.status === "PUBLISHED"
                  ? "bg-[var(--success-100)] text-[var(--success-700)]"
                  : record.status === "NEEDS_INFO"
                    ? "bg-[var(--warning-100)] text-[var(--warning-700)]"
                    : record.status === "REJECTED"
                      ? "bg-[var(--danger-100)] text-[var(--danger-700)]"
                      : "bg-[var(--surface-muted)] text-[var(--navy-900)]"
              }`}
            >
              {record.status === "PUBLISHED" ? (
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : record.status === "NEEDS_INFO" ? (
                <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
              ) : record.status === "REJECTED" ? (
                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{LISTING_STATUS_LABELS[record.status] || record.status}</span>
            </span>
          </div>
          <h2 className="font-display text-lg font-bold text-[var(--navy-900)]">
            {record.title}
          </h2>
          <p className="text-xs text-[var(--ink-600)]">
            Chủ sở hữu / người gửi: <strong>{record.ownerName}</strong> · SĐT: {record.ownerPhone}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setRecord(null);
            setResubmitDone(false);
          }}
          className="whitespace-nowrap rounded-full bg-[var(--surface-bg)] px-4 py-2 text-xs font-semibold text-[var(--navy-900)] transition-colors hover:bg-[var(--gold-100)]"
        >
          Tra cứu hồ sơ khác
        </button>
      </div>

      {resubmitDone && (
        <div className="flex items-start gap-3 rounded-3xl bg-[var(--success-100)] p-5 text-sm text-[var(--success-700)] shadow-sm">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-bold">Đã gửi bổ sung thành công</p>
            <p className="mt-0.5 text-xs">
              Hồ sơ của bạn đã chuyển lại trạng thái Chờ duyệt để bộ phận kiểm duyệt của {brandName} xem xét lại.
            </p>
          </div>
        </div>
      )}

      {(record.status === "NEEDS_INFO" || record.status === "REJECTED") && (
        <section
          className={`rounded-3xl p-5 shadow-sm sm:p-6 ${
            record.status === "NEEDS_INFO"
              ? "bg-[var(--warning-100)]/65"
              : "bg-[var(--danger-100)]/65"
          }`}
        >
          <h3 className="font-display text-base font-bold text-[var(--navy-900)]">
            {record.status === "NEEDS_INFO"
              ? "Các mục bộ phận kiểm duyệt đề nghị bổ sung"
              : "Lý do hồ sơ chưa được duyệt"}
          </h3>

          {record.moderationIssues.length > 0 && (
            <ul className="mt-3 space-y-2">
              {record.moderationIssues.map((issueId) => (
                <li
                  key={issueId}
                  className="flex items-start gap-2 text-sm text-[var(--ink-900)]"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--warning-700)]"
                    aria-hidden="true"
                  />
                  <span>{MODERATION_ISSUE_LABELS[issueId] || issueId}</span>
                </li>
              ))}
            </ul>
          )}

          {record.moderationNote.trim() && (
            <p className="mt-3 rounded-2xl bg-[var(--surface-card)] p-4 text-sm text-[var(--ink-700)]">
              <strong>Lời nhắn từ bộ phận kiểm duyệt:</strong> {record.moderationNote}
            </p>
          )}
        </section>
      )}

      {record.status === "PUBLISHED" && record.publicPath && (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[var(--success-100)] p-5 shadow-sm sm:p-6">
          <div>
            <p className="font-display text-base font-bold text-[var(--success-700)]">
              Tin đăng đã được duyệt và hiển thị công khai
            </p>
            <p className="mt-1 text-xs text-[var(--ink-700)]">
              Mọi yêu cầu chỉnh sửa sau khi đã đăng vui lòng liên hệ trực tiếp hotline {hotline}.
            </p>
          </div>
          <Link
            href={record.publicPath}
            className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-full bg-[var(--navy-900)] px-5 py-2.5 text-xs font-bold text-white"
          >
            <span>Xem tin đang hiển thị</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </section>
      )}

      {record.canEdit ? (
        <SubmissionEditForm
          values={formValues}
          regions={regions}
          saving={saving}
          onChange={handleFieldChange}
          onPropertyTypeChange={handlePropertyTypeChange}
          onTransactionChange={handleTransactionChange}
          onSubmit={handleResubmit}
        />
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-[var(--surface-card)] p-5 text-sm shadow-sm">
          <p className="text-[var(--ink-700)]">
            Hồ sơ ở trạng thái hiện tại không mở chỉnh sửa trực tuyến. Nếu cần trao đổi thêm, vui lòng liên hệ trực tiếp.
          </p>
          <div className="flex gap-2">
            <a
              href={`tel:${hotline.replace(/\s+/g, "")}`}
              className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-full bg-[var(--navy-900)] px-4 py-2 text-xs font-semibold text-white"
            >
              <Phone className="h-3.5 w-3.5 text-[var(--gold-400)]" aria-hidden="true" />
              <span>Gọi {hotline}</span>
            </a>
            <a
              href={zaloUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-full bg-[var(--surface-bg)] px-4 py-2 text-xs font-semibold text-[var(--navy-900)]"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Nhắn Zalo</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
