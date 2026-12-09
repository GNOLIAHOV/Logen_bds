"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Copy,
  FileCheck2,
  Loader2,
  Lock,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { PROPERTY_TYPES } from "@/lib/constants";
import { ImageUploader } from "@/components/ui/ImageUploader";
import { formatPriceMillion } from "@/lib/format";

interface ListingSubmissionFormProps {
  brandName?: string;
  regions: string[];
  hotline: string;
  zaloUrl: string;
}

const PREP_LEGAL_OPTIONS = [
  {
    id: "so-hong",
    label: "Sổ hồng hoặc sổ đỏ",
    docs: [
      "Ảnh chụp Sổ hồng/Sổ đỏ (có thể che số vào sổ)",
      "CCCD chủ sở hữu (chỉ cần khi xác minh hoặc có thể che số)",
      "Giấy ủy quyền công chứng (nếu đăng hộ)",
      "Giấy phép xây dựng / bản vẽ hoàn công (nếu là nhà phố)",
    ],
  },
  {
    id: "hdmb",
    label: "Hợp đồng mua bán với Chủ đầu tư",
    docs: [
      "Ảnh trang bìa & trang thông tin căn hộ trên HĐMB",
      "Bảng kê các đợt đã thanh toán / hóa đơn VAT",
      "CCCD chủ sở hữu đứng tên HĐMB",
      "Xác nhận chưa nộp hồ sơ cấp sổ (nếu đã có)",
    ],
  },
  {
    id: "cho-so",
    label: "Đang chờ cấp sổ",
    docs: [
      "Biên nhận nộp hồ sơ cấp GCN tại văn phòng đăng ký đất đai",
      "Hợp đồng chuyển nhượng hoặc HĐMB gốc",
      "CCCD người đứng tên hồ sơ",
    ],
  },
  {
    id: "khac",
    label: "Giấy tờ khác / Cần kiểm tra thêm",
    docs: [
      "Chụp giấy tờ mua bán hiện có, biên bản bàn giao hoặc vi bằng (nếu có)",
      "Địa chỉ cụ thể để chuyên viên hỗ trợ kiểm tra quy hoạch sơ bộ",
    ],
  },
];

export function ListingSubmissionForm({
  brandName = "LOGEN",
  regions,
  hotline,
  zaloUrl,
}: ListingSubmissionFormProps) {
  const [prepTab, setPrepTab] = useState("so-hong");

  const [transactionType, setTransactionType] = useState<"BUY" | "RENT">("BUY");
  const [propertyType, setPropertyType] = useState("Căn hộ");
  const [region, setRegion] = useState(regions[0] || "TP.HCM");
  const [district, setDistrict] = useState("");
  const [address, setAddress] = useState("");
  const [areaSqm, setAreaSqm] = useState("75");
  const [bedrooms, setBedrooms] = useState("2");
  const [bathrooms, setBathrooms] = useState("2");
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
  const [ownerPhone, setOwnerPhone] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedResult, setSubmittedResult] = useState<{
    submissionCode: string;
    title: string;
    trackingPath: string;
  } | null>(null);

  const computedPriceMillion = (() => {
    if (negotiable || !priceValue.trim()) return null;
    const n = Number(priceValue);
    if (!Number.isFinite(n) || n <= 0) return null;
    return priceUnit === "TY" ? n * 1000 : n;
  })();

  const previewTitle =
    title.trim() ||
    `${transactionType === "BUY" ? "Bán" : "Cho thuê"} ${propertyType} ${areaSqm || "..."}m² tại ${
      district.trim() || "…"
    }, ${region}`;

  const activePrep =
    PREP_LEGAL_OPTIONS.find((x) => x.id === prepTab) || PREP_LEGAL_OPTIONS[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (district.trim().length < 2) nextErrors.district = "Vui lòng nhập quận/huyện.";
    if (address.trim().length < 4) nextErrors.address = "Vui lòng nhập địa chỉ cụ thể.";
    if (!Number(areaSqm) || Number(areaSqm) <= 0) {
      nextErrors.areaSqm = "Diện tích phải lớn hơn 0.";
    }
    if (ownerName.trim().length < 2) nextErrors.ownerName = "Vui lòng nhập họ tên chủ nhà / người gửi.";
    if (!/^(0|\+84)[0-9]{8,10}$/.test(ownerPhone.replace(/[\s.-]/g, ""))) {
      nextErrors.ownerPhone = "Số điện thoại Việt Nam chưa hợp lệ.";
    }
    if (!consent) {
      nextErrors.consent = "Bạn cần xác nhận quyền đăng tin và đồng ý quy trình kiểm duyệt.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Vui lòng kiểm tra lại các trường còn thiếu.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transactionType,
          propertyType,
          region,
          district,
          address,
          areaSqm: Number(areaSqm),
          bedrooms:
            propertyType === "Đất nền"
              ? null
              : bedrooms
                ? Number(bedrooms)
                : null,
          bathrooms:
            propertyType === "Đất nền"
              ? null
              : bathrooms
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
          ownerPhone,
          ownerEmail,
          consent,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Không thể gửi hồ sơ. Vui lòng thử lại.");
        return;
      }

      toast.success("Đã gửi tin đăng thành công! Hồ sơ đang chờ bộ phận kiểm duyệt.");
      setSubmittedResult({
        submissionCode: data.submissionCode,
        title: data.title,
        trackingPath: data.trackingPath || "/tra-cuu-tin",
      });
    } catch {
      toast.error("Lỗi kết nối máy chủ. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedResult) {
    return (
      <div className="rounded-3xl border border-[var(--gold-500)]/50 bg-[var(--surface-card)] p-8 shadow-sm">
        <div className="mx-auto max-w-2xl text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--success-100)] text-[var(--success-700)]">
            <CheckCircle2 className="h-8 w-8" />
          </span>
          <h2 className="mt-4 font-display text-2xl font-extrabold text-[var(--navy-900)]">
            Đã tiếp nhận hồ sơ đăng tin của bạn
          </h2>
          <p className="mt-2 text-sm text-[var(--ink-600)]">
            Mã hồ sơ tiếp nhận:{" "}
            <strong className="rounded-lg bg-[var(--gold-100)] px-2.5 py-1 text-[var(--navy-900)]">
              {submittedResult.submissionCode}
            </strong>
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-700)]">
            Tin <strong>{submittedResult.title}</strong> đang ở trạng thái <strong>Chờ kiểm duyệt</strong>. Nếu thiếu ảnh hoặc thông tin, bộ phận kiểm duyệt của {brandName} sẽ gửi phản hồi để bạn tự bổ sung tại link bên dưới.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-3 text-xs">
            <span className="font-semibold text-[var(--ink-700)]">
              Link theo dõi & bổ sung:
            </span>
            <Link
              href={submittedResult.trackingPath}
              className="font-bold text-[var(--navy-900)] underline"
            >
              Mở trang theo dõi hồ sơ
            </Link>
            <button
              type="button"
              onClick={() => {
                const url = `${window.location.origin}${submittedResult.trackingPath}`;
                navigator.clipboard.writeText(url);
                toast.success("Đã copy link theo dõi hồ sơ.");
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2.5 py-1 font-semibold text-[var(--navy-900)]"
            >
              <Copy className="h-3 w-3" aria-hidden="true" />
              <span>Copy link</span>
            </button>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href={submittedResult.trackingPath}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--gold-500)] px-5 py-2.5 text-sm font-bold text-[var(--navy-950)]"
            >
              <span>Theo dõi & bổ sung tin</span>
            </Link>
            <a
              href={`tel:${hotline.replace(/\s+/g, "")}`}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--navy-900)] px-5 py-2.5 text-sm font-semibold text-white"
            >
              <Phone className="h-4 w-4 text-[var(--gold-400)]" aria-hidden="true" />
              <span>Gọi hotline: {hotline}</span>
            </a>
            <a
              href={zaloUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] px-5 py-2.5 text-sm font-semibold text-[var(--navy-900)]"
            >
              <span>Nhắn Zalo bổ sung gấp</span>
            </a>
            <Link
              href="/san-pham"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] px-5 py-2.5 text-sm font-semibold text-[var(--navy-900)]"
            >
              <span>Xem sản phẩm đang mở</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* Preparation Checklist */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--navy-900)]">
              Chuẩn bị nhanh giấy tờ trước khi gửi
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--gold-100)] px-3 py-1 text-xs font-semibold text-[var(--navy-900)]">
            <Lock className="h-3.5 w-3.5 text-[var(--gold-600)]" aria-hidden="true" />
            <span>Được phép che số giấy tờ khi chụp</span>
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {PREP_LEGAL_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setPrepTab(opt.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                prepTab === opt.id
                  ? "bg-[var(--navy-900)] text-white"
                  : "bg-[var(--surface-bg)] text-[var(--ink-700)] hover:bg-[var(--gold-100)]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {activePrep.docs.map((doc, i) => (
            <li
              key={i}
              className="flex items-start gap-2 rounded-xl bg-[var(--surface-bg)] px-3.5 py-2.5 text-xs text-[var(--ink-700)]"
            >
              <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-600)]" aria-hidden="true" />
              <span>{doc}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Main Form + Live Card Preview */}
      <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          <div className="hidden" aria-hidden="true">
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          {/* Cluster 1: Property info */}
          <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6">
            <h2 className="font-display text-lg font-bold text-[var(--navy-900)]">
              1. Thông tin bất động sản
            </h2>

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
                <label htmlFor="sub-type" className="block text-xs font-semibold text-[var(--ink-900)]">
                  Loại bất động sản
                </label>
                <select
                  id="sub-type"
                  value={propertyType}
                  onChange={(e) => {
                    const nextType = e.target.value;
                    setPropertyType(nextType);
                    if (nextType === "Đất nền") {
                      setBedrooms("");
                      setBathrooms("");
                    } else if (!bedrooms && !bathrooms) {
                      setBedrooms("2");
                      setBathrooms("2");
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

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="sub-region" className="block text-xs font-semibold text-[var(--ink-900)]">
                  Khu vực (Tỉnh / Thành phố)
                </label>
                <select
                  id="sub-region"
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
                <label htmlFor="sub-district" className="block text-xs font-semibold text-[var(--ink-900)]">
                  Quận / Huyện <span className="text-[var(--danger-700)]">*</span>
                </label>
                <input
                  id="sub-district"
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="VD: TP. Thủ Đức hoặc Quận 7"
                  className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm leading-5"
                />
                {errors.district && (
                  <p className="mt-1 text-xs text-[var(--danger-700)]">{errors.district}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="sub-address" className="block text-xs font-semibold text-[var(--ink-900)]">
                Địa chỉ / Tên dự án <span className="text-[var(--danger-700)]">*</span>
              </label>
              <input
                id="sub-address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="VD: 18 Xuân Thủy, Thảo Điền (hoặc Tên dự án + phân khu)"
                className="mt-1.5 h-10 w-full rounded-xl border border-[var(--border-subtle)] px-3 text-sm"
              />
              {errors.address && (
                <p className="mt-1 text-xs text-[var(--danger-700)]">{errors.address}</p>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-4">
              <div>
                <label htmlFor="sub-area" className="block text-xs font-semibold text-[var(--ink-900)]">
                  Diện tích (m²) <span className="text-[var(--danger-700)]">*</span>
                </label>
                <input
                  id="sub-area"
                  type="number"
                  min={1}
                  step={0.5}
                  value={areaSqm}
                  onChange={(e) => setAreaSqm(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm leading-5"
                />
                {errors.areaSqm && (
                  <p className="mt-1 text-xs text-[var(--danger-700)]">{errors.areaSqm}</p>
                )}
              </div>

              {propertyType !== "Đất nền" && (
                <>
                  <div>
                    <label htmlFor="sub-pn" className="block text-xs font-semibold text-[var(--ink-900)]">
                      Phòng ngủ
                    </label>
                    <input
                      id="sub-pn"
                      type="number"
                      min={0}
                      max={20}
                      value={bedrooms}
                      onChange={(e) => setBedrooms(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm leading-5"
                    />
                  </div>

                  <div>
                    <label htmlFor="sub-wc" className="block text-xs font-semibold text-[var(--ink-900)]">
                      Phòng tắm
                    </label>
                    <input
                      id="sub-wc"
                      type="number"
                      min={0}
                      max={20}
                      value={bathrooms}
                      onChange={(e) => setBathrooms(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm leading-5"
                    />
                  </div>
                </>
              )}

              <div>
                <label htmlFor="sub-orient" className="block text-xs font-semibold text-[var(--ink-900)]">
                  Hướng nhà
                </label>
                <select
                  id="sub-orient"
                  value={orientation}
                  onChange={(e) => setOrientation(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] px-2.5 py-2 text-sm leading-5"
                >
                  <option value="">Chưa rõ</option>
                  <option value="Đông">Đông</option>
                  <option value="Tây">Tây</option>
                  <option value="Nam">Nam</option>
                  <option value="Bắc">Bắc</option>
                  <option value="Đông Nam">Đông Nam</option>
                  <option value="Đông Bắc">Đông Bắc</option>
                  <option value="Tây Nam">Tây Nam</option>
                  <option value="Tây Bắc">Tây Bắc</option>
                </select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="sub-price" className="text-xs font-semibold text-[var(--ink-900)]">
                    Giá mong muốn ({priceUnit === "TY" ? "Tỷ VNĐ" : "Triệu VNĐ"})
                  </label>
                  <div className="flex rounded-lg border border-[var(--border-subtle)] p-0.5 text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={() => setPriceUnit("TRIEU")}
                      className={`rounded px-2 py-0.5 ${
                        priceUnit === "TRIEU" ? "bg-[var(--navy-900)] text-white" : ""
                      }`}
                    >
                      Triệu
                    </button>
                    <button
                      type="button"
                      onClick={() => setPriceUnit("TY")}
                      className={`rounded px-2 py-0.5 ${
                        priceUnit === "TY" ? "bg-[var(--navy-900)] text-white" : ""
                      }`}
                    >
                      Tỷ
                    </button>
                  </div>
                </div>
                <input
                  id="sub-price"
                  type="number"
                  min={0}
                  step="0.1"
                  disabled={negotiable}
                  value={priceValue}
                  onChange={(e) => setPriceValue(e.target.value)}
                  placeholder={priceUnit === "TY" ? "VD: 5.4" : "VD: 18"}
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
                <label htmlFor="sub-title" className="block text-xs font-semibold text-[var(--ink-900)]">
                  Tiêu đề gợi ý (tùy chọn)
                </label>
                <input
                  id="sub-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Để trống để hệ thống tự gợi ý tiêu đề chuẩn"
                  className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm leading-5"
                />
              </div>
            </div>
          </div>

          {/* Cluster 2: Legal & Real Image Uploads */}
          <div className="space-y-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6">
            <h2 className="font-display text-lg font-bold text-[var(--navy-900)]">
              2. Pháp lý & hình ảnh thực tế
            </h2>

            <div>
              <label htmlFor="sub-legal" className="block text-xs font-semibold text-[var(--ink-900)]">
                Tình trạng giấy tờ hiện có
              </label>
              <select
                id="sub-legal"
                value={legalStatus}
                onChange={(e) => setLegalStatus(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm leading-5"
              >
                <option value="Sổ hồng riêng">Sổ hồng / Sổ đỏ riêng</option>
                <option value="Hợp đồng mua bán">Hợp đồng mua bán với Chủ đầu tư</option>
                <option value="Đang chờ cấp sổ">Đang chờ cấp sổ</option>
                <option value="Giấy tờ khác">Giấy tờ khác / Cần rà soát thêm</option>
              </select>
            </div>

            <ImageUploader
              mode="public"
              values={images}
              maxFiles={8}
              label="Ảnh bất động sản công khai (tối đa 8 ảnh)"
              helperText="Gợi ý chụp 4 góc: mặt tiền/phòng khách, phòng ngủ, bếp/WC, ban công hoặc đường trước nhà. Mỗi ảnh <= 5 MB."
              onChange={setImages}
            />

            <div className="rounded-xl border border-[var(--gold-500)]/40 bg-[var(--gold-100)]/30 p-4">
              <ImageUploader
                mode="private"
                values={privateDocImages}
                maxFiles={4}
                label="Ảnh giấy tờ pháp lý để bộ phận kiểm duyệt đối chiếu (tùy chọn, bảo mật riêng)"
                helperText="Ảnh này được lưu ở vùng riêng tư, chỉ bộ phận kiểm duyệt xem khi thẩm định và không bao giờ hiển thị công khai."
                onChange={setPrivateDocImages}
              />
            </div>

            <div>
              <label htmlFor="sub-desc" className="block text-xs font-semibold text-[var(--ink-900)]">
                Mô tả thêm (nội thất, hiện trạng, lưu ý giờ xem nhà)
              </label>
              <textarea
                id="sub-desc"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="VD: Căn góc thoáng mát, để lại toàn bộ nội thất gỗ, hiện đang trống có thể xem nhà bất cứ lúc nào…"
                className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Cluster 3: Private Owner Contact */}
          <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6">
            <h2 className="font-display text-lg font-bold text-[var(--navy-900)]">
              3. Thông tin liên hệ chủ nhà (bảo mật nội bộ)
            </h2>
            <p className="text-xs text-[var(--ink-600)]">
              Số điện thoại và email của bạn chỉ dùng để chuyên viên gọi xác minh và làm việc trực tiếp, không hiển thị công khai trên website.
            </p>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="sub-owner-name" className="block text-xs font-semibold text-[var(--ink-900)]">
                  Họ tên người gửi <span className="text-[var(--danger-700)]">*</span>
                </label>
                <input
                  id="sub-owner-name"
                  type="text"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="Nguyễn Văn A"
                  className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm leading-5"
                />
                {errors.ownerName && (
                  <p className="mt-1 text-xs text-[var(--danger-700)]">{errors.ownerName}</p>
                )}
              </div>

              <div>
                <label htmlFor="sub-owner-phone" className="block text-xs font-semibold text-[var(--ink-900)]">
                  Số điện thoại <span className="text-[var(--danger-700)]">*</span>
                </label>
                <input
                  id="sub-owner-phone"
                  type="tel"
                  value={ownerPhone}
                  onChange={(e) => setOwnerPhone(e.target.value)}
                  placeholder="0901 234 567"
                  className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm leading-5"
                />
                {errors.ownerPhone && (
                  <p className="mt-1 text-xs text-[var(--danger-700)]">{errors.ownerPhone}</p>
                )}
              </div>

              <div>
                <label htmlFor="sub-owner-email" className="block text-xs font-semibold text-[var(--ink-900)]">
                  Email (tùy chọn)
                </label>
                <input
                  id="sub-owner-email"
                  type="email"
                  value={ownerEmail}
                  onChange={(e) => setOwnerEmail(e.target.value)}
                  placeholder="tenban@gmail.com"
                  className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-sm leading-5"
                />
              </div>
            </div>

            <div>
              <label className="flex items-start gap-2.5 text-xs text-[var(--ink-700)]">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[var(--navy-900)]"
                />
                <span>
                  Tôi xác nhận mình là chủ sở hữu hoặc người được ủy quyền hợp pháp và đồng ý để bộ phận kiểm duyệt xác minh trước khi hiển thị tin lên website.
                </span>
              </label>
              {errors.consent && (
                <p className="mt-1 text-xs text-[var(--danger-700)]">{errors.consent}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--gold-500)] px-6 py-3.5 text-sm font-bold text-[var(--navy-950)] transition-colors hover:bg-[var(--gold-400)] disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{submitting ? "Đang gửi hồ sơ…" : "Gửi tin chờ duyệt"}</span>
            </button>
          </div>
        </form>

        {/* Live Preview Card */}
        <aside className="h-fit space-y-4 lg:sticky lg:top-24">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-[var(--navy-900)]">
                Xem trước thẻ tin
              </h2>
              <span className="rounded-full bg-[var(--warning-100)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--warning-700)]">
                Chưa đăng (Chờ duyệt)
              </span>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)]">
              <div className="aspect-[4/3] w-full overflow-hidden bg-[var(--surface-muted)]">
                <img
                  src={images[0] || (propertyType === "Đất nền" ? "/images/seed/listing-land-plot.webp" : "/images/seed/listing-apt-living.webp")}
                  alt="Ảnh xem trước tin đăng"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between text-xs text-[var(--ink-600)]">
                  <span className="font-semibold text-[var(--navy-900)]">
                    {transactionType === "BUY" ? "Mua bán" : "Cho thuê"}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--gold-100)] px-2 py-0.5 font-medium text-[var(--navy-900)]">
                    <ShieldCheck className="h-3 w-3 text-[var(--gold-600)]" aria-hidden="true" />
                    {legalStatus}
                  </span>
                </div>
                <p className="mt-2 font-display text-base font-bold text-[var(--ink-900)]">
                  {previewTitle}
                </p>
                <p className="mt-1.5 flex items-center gap-1 text-xs text-[var(--ink-600)]">
                  <MapPin className="h-3.5 w-3.5 text-[var(--gold-600)]" aria-hidden="true" />
                  <span>
                    {district.trim() || "Quận/Huyện"}, {region}
                  </span>
                </p>
                <div className="mt-3 flex items-baseline justify-between border-t border-[var(--border-subtle)] pt-3">
                  <span className="font-display text-lg font-bold text-[var(--navy-900)]">
                    {formatPriceMillion(computedPriceMillion, transactionType)}
                  </span>
                  <span className="text-xs text-[var(--ink-600)]">{areaSqm || "Chưa rõ"} m²</span>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
