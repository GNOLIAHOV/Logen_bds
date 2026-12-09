"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  MessageCircle,
  Phone,
  Search,
  Send,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { ImageUploader } from "@/components/ui/ImageUploader";
import { LEGAL_STATUSES, ORIENTATIONS, PROPERTY_TYPES } from "@/lib/constants";
import { convertPriceInputUnit, LISTING_STATUS_LABELS } from "@/lib/format";
import { MODERATION_ISSUE_LABELS } from "@/lib/moderation";

interface TrackedSubmission {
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

  // Editable customer fields when unlocked
  const [transactionType, setTransactionType] = useState<"BUY" | "RENT">("BUY");
  const [propertyType, setPropertyType] = useState("Căn hộ");
  const [region, setRegion] = useState(regions[0] || "TP.HCM");
  const [district, setDistrict] = useState("");
  const [address, setAddress] = useState("");
  const [areaSqm, setAreaSqm] = useState("");
  const [bedrooms, setBedrooms] = useState("");
  const [bathrooms, setBathrooms] = useState("");
  const [orientation, setOrientation] = useState("");
  const [priceUnit, setPriceUnit] = useState<"TY" | "TRIEU">("TY");
  const [priceValue, setPriceValue] = useState("");
  const [negotiable, setNegotiable] = useState(false);
  const [title, setTitle] = useState("");
  const [legalStatus, setLegalStatus] = useState("Sổ hồng riêng");
  const [description, setDescription] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [privateDocImages, setPrivateDocImages] = useState<string[]>([]);
  const [ownerName, setOwnerName] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [saving, setSaving] = useState(false);

  const hydrateFormFromRecord = (item: TrackedSubmission) => {
    setRecord(item);
    setTransactionType(item.transactionType);
    setPropertyType(item.propertyType);
    setRegion(item.region);
    setDistrict(item.district);
    setAddress(item.address);
    setAreaSqm(String(item.areaSqm));
    setBedrooms(item.bedrooms !== null ? String(item.bedrooms) : "");
    setBathrooms(item.bathrooms !== null ? String(item.bathrooms) : "");
    setOrientation(item.orientation || "");
    const unit: "TY" | "TRIEU" = item.transactionType === "RENT" ? "TRIEU" : "TY";
    setPriceUnit(unit);
    if (item.priceMillion === null || item.priceMillion <= 0) {
      setNegotiable(true);
      setPriceValue("");
    } else {
      setNegotiable(false);
      setPriceValue(
        unit === "TY" ? String(Math.round((item.priceMillion / 1000) * 1000) / 1000) : String(item.priceMillion),
      );
    }
    setTitle(item.title);
    setLegalStatus(item.legalStatus);
    setDescription(item.description || "");
    setImages(item.images);
    setPrivateDocImages(item.privateDocImages);
    setOwnerName(item.ownerName);
    setOwnerEmail(item.ownerEmail || "");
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
      hydrateFormFromRecord(data.item);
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

  const computedPriceMillion = (() => {
    if (negotiable || !priceValue.trim()) return null;
    const n = Number(priceValue);
    if (!Number.isFinite(n) || n <= 0) return null;
    return priceUnit === "TY" ? n * 1000 : n;
  })();

  const handleResubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!record) return;
    setSaving(true);
    try {
      const res = await fetch("/api/submissions/track", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionCode: record.submissionCode,
          token: record.editToken,
          transactionType,
          propertyType,
          region,
          district,
          address,
          areaSqm: Number(areaSqm),
          bedrooms:
            propertyType === "Đất nền"
              ? null
              : bedrooms.trim()
                ? Number(bedrooms)
                : null,
          bathrooms:
            propertyType === "Đất nền"
              ? null
              : bathrooms.trim()
                ? Number(bathrooms)
                : null,
          orientation,
          priceMillion: computedPriceMillion,
          title,
          legalStatus,
          description,
          images,
          privateDocImages,
          ownerName,
          ownerEmail,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Không thể lưu cập nhật. Vui lòng kiểm tra lại thông tin.");
        return;
      }
      hydrateFormFromRecord(data.item);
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
      <div className="mx-auto max-w-xl rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6 shadow-sm sm:p-8">
        <h2 className="font-display text-xl font-bold text-[var(--navy-900)]">
          Nhập thông tin tra cứu hồ sơ
        </h2>
        <p className="mt-1.5 text-sm text-[var(--ink-600)]">
          Nhập đúng mã hồ sơ bạn nhận khi gửi tin và số điện thoại chủ nhà để xem phản hồi kiểm duyệt hoặc tự bổ sung thông tin.
        </p>

        <form onSubmit={handleLookupSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="track-code" className="block text-xs font-semibold text-[var(--ink-900)]">
              Mã hồ sơ
            </label>
            <input
              id="track-code"
              type="text"
              value={lookupCode}
              onChange={(e) => setLookupCode(e.target.value)}
              placeholder="VD: LG-SUB-261209-B202"
              className="mt-1.5 h-11 w-full rounded-xl border border-[var(--border-subtle)] px-3.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="track-phone" className="block text-xs font-semibold text-[var(--ink-900)]">
              Số điện thoại đã đăng ký
            </label>
            <input
              id="track-phone"
              type="tel"
              value={lookupPhone}
              onChange={(e) => setLookupPhone(e.target.value)}
              placeholder="VD: 0919 333 444"
              className="mt-1.5 h-11 w-full rounded-xl border border-[var(--border-subtle)] px-3.5 text-sm"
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
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--navy-900)] px-5 py-3 text-sm font-bold text-white transition-opacity hover:opacity-95 disabled:opacity-60"
          >
            {lookingUp ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Search className="h-4 w-4 text-[var(--gold-400)]" aria-hidden="true" />
            )}
            <span>{lookingUp ? "Đang tra cứu…" : "Tra cứu hồ sơ"}</span>
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Status Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 sm:p-6">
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
          className="rounded-full border border-[var(--border-subtle)] px-4 py-2 text-xs font-semibold text-[var(--navy-900)] hover:bg-[var(--surface-bg)]"
        >
          Tra cứu hồ sơ khác
        </button>
      </div>

      {resubmitDone && (
        <div className="flex items-start gap-3 rounded-2xl border border-[var(--success-700)]/30 bg-[var(--success-100)] p-4 text-sm text-[var(--success-700)]">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-bold">Đã gửi bổ sung thành công</p>
            <p className="mt-0.5 text-xs">
              Hồ sơ của bạn đã tự động chuyển lại trạng thái Chờ duyệt để bộ phận kiểm duyệt của {brandName} xem xét lại.
            </p>
          </div>
        </div>
      )}

      {/* Moderation Feedback Callout */}
      {(record.status === "NEEDS_INFO" || record.status === "REJECTED") && (
        <section
          className={`rounded-2xl border p-5 sm:p-6 ${
            record.status === "NEEDS_INFO"
              ? "border-[var(--warning-700)]/40 bg-[var(--warning-100)]/55"
              : "border-[var(--danger-700)]/40 bg-[var(--danger-100)]/60"
          }`}
        >
          <h3 className="font-display text-base font-bold text-[var(--navy-900)]">
            {record.status === "NEEDS_INFO"
              ? "Các mục bộ phận kiểm duyệt đề nghị bạn bổ sung"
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
            <p className="mt-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3.5 text-sm text-[var(--ink-700)]">
              <strong>Lời nhắn từ bộ phận kiểm duyệt:</strong> {record.moderationNote}
            </p>
          )}
        </section>
      )}

      {record.status === "PUBLISHED" && record.publicPath && (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--success-700)]/30 bg-[var(--success-100)] p-5">
          <div>
            <p className="font-display text-base font-bold text-[var(--success-700)]">
              Tin đăng của bạn đã được duyệt và hiển thị công khai
            </p>
            <p className="mt-1 text-xs text-[var(--ink-700)]">
              Mọi yêu cầu chỉnh sửa sau khi đã đăng vui lòng liên hệ trực tiếp hotline {hotline}.
            </p>
          </div>
          <Link
            href={record.publicPath}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--navy-900)] px-5 py-2.5 text-xs font-bold text-white"
          >
            <span>Xem tin đang hiển thị</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </section>
      )}

      {/* Self-Fix Form for NEEDS_INFO or PENDING */}
      {record.canEdit ? (
        <form
          onSubmit={handleResubmit}
          className="space-y-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6"
        >
          <div>
            <h3 className="font-display text-lg font-bold text-[var(--navy-900)]">
              Chỉnh sửa và bổ sung thông tin hồ sơ
            </h3>
            <p className="mt-1 text-xs text-[var(--ink-600)]">
              Cập nhật đúng các điểm còn thiếu rồi bấm nút gửi duyệt lại ở cuối trang.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[var(--ink-900)]">Nhu cầu</label>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setTransactionType("BUY");
                    setPriceUnit("TY");
                  }}
                  className={`rounded-xl border py-2 text-sm font-semibold ${
                    transactionType === "BUY"
                      ? "border-[var(--navy-900)] bg-[var(--navy-900)] text-white"
                      : "border-[var(--border-subtle)] bg-[var(--surface-bg)]"
                  }`}
                >
                  Cần bán
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTransactionType("RENT");
                    setPriceUnit("TRIEU");
                  }}
                  className={`rounded-xl border py-2 text-sm font-semibold ${
                    transactionType === "RENT"
                      ? "border-[var(--navy-900)] bg-[var(--navy-900)] text-white"
                      : "border-[var(--border-subtle)] bg-[var(--surface-bg)]"
                  }`}
                >
                  Cho thuê
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="fix-type" className="block text-xs font-semibold text-[var(--ink-900)]">
                Loại bất động sản
              </label>
              <select
                id="fix-type"
                value={propertyType}
                onChange={(e) => {
                  const next = e.target.value;
                  setPropertyType(next);
                  if (next === "Đất nền") {
                    setBedrooms("");
                    setBathrooms("");
                  }
                }}
                className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm leading-5"
              >
                {PROPERTY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="fix-region" className="block text-xs font-semibold text-[var(--ink-900)]">
                Khu vực
              </label>
              <select
                id="fix-region"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm leading-5"
              >
                {regions.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="fix-district" className="block text-xs font-semibold text-[var(--ink-900)]">
                Quận / Huyện
              </label>
              <input
                id="fix-district"
                type="text"
                required
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="fix-legal" className="block text-xs font-semibold text-[var(--ink-900)]">
                Pháp lý hiện có
              </label>
              <select
                id="fix-legal"
                value={legalStatus}
                onChange={(e) => setLegalStatus(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm leading-5"
              >
                {LEGAL_STATUSES.map((ls) => (
                  <option key={ls} value={ls}>
                    {ls}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="fix-address" className="block text-xs font-semibold text-[var(--ink-900)]">
              Địa chỉ cụ thể / Tên dự án
            </label>
            <input
              id="fix-address"
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            <div>
              <label htmlFor="fix-area" className="block text-xs font-semibold text-[var(--ink-900)]">
                Diện tích (m²)
              </label>
              <input
                id="fix-area"
                type="number"
                min={1}
                step="0.5"
                required
                value={areaSqm}
                onChange={(e) => setAreaSqm(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
              />
            </div>
            {propertyType !== "Đất nền" && (
              <>
                <div>
                  <label htmlFor="fix-pn" className="block text-xs font-semibold text-[var(--ink-900)]">
                    Phòng ngủ
                  </label>
                  <input
                    id="fix-pn"
                    type="number"
                    min={0}
                    max={20}
                    value={bedrooms}
                    onChange={(e) => setBedrooms(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="fix-wc" className="block text-xs font-semibold text-[var(--ink-900)]">
                    Phòng tắm
                  </label>
                  <input
                    id="fix-wc"
                    type="number"
                    min={0}
                    max={20}
                    value={bathrooms}
                    onChange={(e) => setBathrooms(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
                  />
                </div>
              </>
            )}
            <div>
              <label htmlFor="fix-orient" className="block text-xs font-semibold text-[var(--ink-900)]">
                Hướng
              </label>
              <select
                id="fix-orient"
                value={orientation}
                onChange={(e) => setOrientation(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm leading-5"
              >
                <option value="">Chưa rõ</option>
                {ORIENTATIONS.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="fix-price" className="text-xs font-semibold text-[var(--ink-900)]">
                  Giá mong muốn ({priceUnit === "TY" ? "Tỷ VNĐ" : "Triệu VNĐ"})
                </label>
                <div className="flex rounded-lg border border-[var(--border-subtle)] p-0.5 text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => {
                      setPriceValue(convertPriceInputUnit(priceValue, priceUnit, "TRIEU"));
                      setPriceUnit("TRIEU");
                    }}
                    className={`rounded px-2 py-0.5 ${
                      priceUnit === "TRIEU" ? "bg-[var(--navy-900)] text-white" : ""
                    }`}
                  >
                    Triệu
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPriceValue(convertPriceInputUnit(priceValue, priceUnit, "TY"));
                      setPriceUnit("TY");
                    }}
                    className={`rounded px-2 py-0.5 ${
                      priceUnit === "TY" ? "bg-[var(--navy-900)] text-white" : ""
                    }`}
                  >
                    Tỷ
                  </button>
                </div>
              </div>
              <input
                id="fix-price"
                type="number"
                min={0}
                step="0.1"
                disabled={negotiable}
                value={priceValue}
                onChange={(e) => setPriceValue(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm disabled:bg-[var(--surface-muted)]"
              />
              <label className="mt-1.5 inline-flex items-center gap-2 text-xs text-[var(--ink-600)]">
                <input
                  type="checkbox"
                  checked={negotiable}
                  onChange={(e) => setNegotiable(e.target.checked)}
                  className="h-3.5 w-3.5"
                />
                <span>Để giá thỏa thuận</span>
              </label>
            </div>

            <div>
              <label htmlFor="fix-title" className="block text-xs font-semibold text-[var(--ink-900)]">
                Tiêu đề tin đăng
              </label>
              <input
                id="fix-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="fix-desc" className="block text-xs font-semibold text-[var(--ink-900)]">
              Mô tả chi tiết hiện trạng & điều kiện giao dịch
            </label>
            <textarea
              id="fix-desc"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm"
            />
          </div>

          <ImageUploader
            mode="public"
            values={images}
            maxFiles={8}
            label="Ảnh bất động sản công khai (tối đa 8 ảnh)"
            helperText="Bổ sung thêm ảnh phòng khách, phòng ngủ, bếp, WC hoặc đường trước nhà."
            onChange={setImages}
          />

          <div className="rounded-xl border border-[var(--gold-500)]/40 bg-[var(--gold-100)]/30 p-4">
            <ImageUploader
              mode="private"
              values={privateDocImages}
              maxFiles={4}
              label="Ảnh giấy tờ pháp lý (bảo mật nội bộ, không hiển thị công khai)"
              helperText="Tải thêm ảnh Sổ hồng/Sổ đỏ hoặc HĐMB nếu bộ phận kiểm duyệt yêu cầu bổ sung."
              onChange={setPrivateDocImages}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="fix-name" className="block text-xs font-semibold text-[var(--ink-900)]">
                Họ tên chủ nhà / người gửi
              </label>
              <input
                id="fix-name"
                type="text"
                required
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="fix-email" className="block text-xs font-semibold text-[var(--ink-900)]">
                Email nhận thông báo (tùy chọn)
              </label>
              <input
                id="fix-email"
                type="email"
                value={ownerEmail}
                onChange={(e) => setOwnerEmail(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--gold-500)] px-6 py-3.5 text-sm font-bold text-[var(--navy-950)] hover:bg-[var(--gold-400)] disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{saving ? "Đang lưu cập nhật…" : "Lưu bổ sung & gửi duyệt lại"}</span>
          </button>
        </form>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 text-sm">
          <p className="text-[var(--ink-700)]">
            Hồ sơ ở trạng thái hiện tại không mở chỉnh sửa trực tuyến. Nếu cần trao đổi thêm, vui lòng liên hệ trực tiếp.
          </p>
          <div className="flex gap-2">
            <a
              href={`tel:${hotline.replace(/\s+/g, "")}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--navy-900)] px-4 py-2 text-xs font-semibold text-white"
            >
              <Phone className="h-3.5 w-3.5 text-[var(--gold-400)]" aria-hidden="true" />
              <span>Gọi {hotline}</span>
            </a>
            <a
              href={zaloUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] px-4 py-2 text-xs font-semibold text-[var(--navy-900)]"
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
