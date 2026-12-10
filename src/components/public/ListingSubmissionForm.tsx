"use client";

import { useState } from "react";
import { FileText, Home, Loader2, Send, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { SubmissionSidebar } from "@/components/public/submission/SubmissionSidebar";
import { SubmissionSuccessCard } from "@/components/public/submission/SubmissionSuccessCard";
import { ImageUploader } from "@/components/ui/ImageUploader";
import { LEGAL_STATUSES, ORIENTATIONS, PROPERTY_TYPES } from "@/lib/constants";
import { convertPriceInputUnit } from "@/lib/format";
import { getSubmissionChecklistStatus } from "@/lib/submission-data";
import { VN_PHONE_REGEX } from "@/lib/validation";

interface ListingSubmissionFormProps {
  brandName?: string;
  regions: string[];
  hotline: string;
  zaloUrl: string;
}

const INPUT_CLASS =
  "mt-1.5 h-10 w-full rounded-xl bg-[var(--surface-bg)] px-3 text-sm text-[var(--ink-900)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold-500)]";

const SELECT_CLASS =
  "mt-1.5 h-10 w-full rounded-xl bg-[var(--surface-bg)] px-3 text-sm text-[var(--ink-900)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold-500)]";

/**
 * 3-cluster owner listing submission form paired with sticky preview and live dossier checklist.
 */
export function ListingSubmissionForm({
  brandName = "Logen",
  regions,
  hotline,
  zaloUrl,
}: ListingSubmissionFormProps) {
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
    `${transactionType === "BUY" ? "Bán" : "Cho thuê"} ${propertyType} ${areaSqm || "…"}m² tại ${
      district.trim() || "…"
    }, ${region}`;

  const checklistRows = getSubmissionChecklistStatus({
    district,
    address,
    areaSqm,
    legalStatus,
    imagesCount: images.length,
    ownerName,
    ownerPhone,
    consent,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (district.trim().length < 2) nextErrors.district = "Vui lòng nhập quận/huyện.";
    if (address.trim().length < 4) nextErrors.address = "Vui lòng nhập địa chỉ cụ thể.";
    if (!Number(areaSqm) || Number(areaSqm) <= 0) {
      nextErrors.areaSqm = "Diện tích phải lớn hơn 0.";
    }
    if (ownerName.trim().length < 2) {
      nextErrors.ownerName = "Vui lòng nhập họ tên chủ nhà / người gửi.";
    }
    if (!VN_PHONE_REGEX.test(ownerPhone.replace(/[\s.-]/g, ""))) {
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
          bedrooms: propertyType === "Đất nền" ? null : bedrooms ? Number(bedrooms) : null,
          bathrooms: propertyType === "Đất nền" ? null : bathrooms ? Number(bathrooms) : null,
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
      <SubmissionSuccessCard
        brandName={brandName}
        submissionCode={submittedResult.submissionCode}
        title={submittedResult.title}
        trackingPath={submittedResult.trackingPath}
        hotline={hotline}
        zaloUrl={zaloUrl}
      />
    );
  }

  return (
    <section
      id="gui-tin"
      className="scroll-mt-24 space-y-6 rounded-3xl bg-[var(--surface-slate)]/75 p-4 sm:p-8 lg:p-10"
    >
      <div className="max-w-2xl">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.025em] text-[var(--navy-900)] sm:text-3xl">
          Điền thông tin tài sản
        </h2>
        <p className="mt-1.5 text-sm text-[var(--ink-600)] sm:text-base">
          Ba cụm ngắn. Ô nào tùy chọn đều ghi rõ ngay cạnh nhãn.
        </p>
      </div>

      {/* Mobile Jump Bar */}
      <div className="sticky top-16 z-20 grid grid-cols-[1fr_1.35fr_1fr] gap-1.5 rounded-2xl bg-[var(--surface-card)] p-1.5 shadow-sm lg:hidden">
        {[
          { href: "#cum-tai-san", label: "1. Tài sản" },
          { href: "#cum-giay-to", label: "2. Giấy tờ & ảnh" },
          { href: "#cum-lien-he", label: "3. Liên hệ" },
        ].map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="whitespace-nowrap rounded-xl bg-[var(--surface-bg)] px-2 py-2 text-center text-[11px] font-semibold text-[var(--navy-900)]"
          >
            {item.label}
          </a>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.45fr_1fr]">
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

          {/* Cluster 1: Tài sản */}
          <div
            id="cum-tai-san"
            className="scroll-mt-32 space-y-4 rounded-3xl bg-[var(--surface-card)] p-5 shadow-md sm:p-7"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--surface-slate)] text-[var(--navy-900)]">
                <Home className="h-4 w-4" aria-hidden="true" />
              </span>
              <h3 className="font-display text-lg font-bold text-[var(--navy-900)]">
                1. Tài sản
              </h3>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <span className="block text-xs font-semibold text-[var(--navy-900)]">
                  Bạn muốn
                </span>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setTransactionType("BUY");
                      setPriceUnit("TY");
                    }}
                    className={`rounded-xl py-2 text-sm font-semibold transition-colors ${
                      transactionType === "BUY"
                        ? "bg-[var(--navy-900)] text-white"
                        : "bg-[var(--surface-bg)] text-[var(--ink-700)] hover:bg-[var(--gold-100)]"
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
                    className={`rounded-xl py-2 text-sm font-semibold transition-colors ${
                      transactionType === "RENT"
                        ? "bg-[var(--navy-900)] text-white"
                        : "bg-[var(--surface-bg)] text-[var(--ink-700)] hover:bg-[var(--gold-100)]"
                    }`}
                  >
                    Cho thuê
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="sub-type" className="block text-xs font-semibold text-[var(--navy-900)]">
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
                  className={SELECT_CLASS}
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
                <label htmlFor="sub-region" className="block text-xs font-semibold text-[var(--navy-900)]">
                  Khu vực
                </label>
                <select
                  id="sub-region"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className={SELECT_CLASS}
                >
                  {regions.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="sub-district" className="block text-xs font-semibold text-[var(--navy-900)]">
                  Quận / Huyện *
                </label>
                <input
                  id="sub-district"
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="TP. Thủ Đức, Quận 7…"
                  className={INPUT_CLASS}
                />
                {errors.district && (
                  <p className="mt-1 text-xs text-[var(--danger-700)]">{errors.district}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="sub-address" className="block text-xs font-semibold text-[var(--navy-900)]">
                Địa chỉ / Tên dự án *
              </label>
              <input
                id="sub-address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Số nhà, tên đường hoặc tên dự án + phân khu"
                className={INPUT_CLASS}
              />
              {errors.address && (
                <p className="mt-1 text-xs text-[var(--danger-700)]">{errors.address}</p>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-4">
              <div>
                <label htmlFor="sub-area" className="block text-xs font-semibold text-[var(--navy-900)]">
                  Diện tích (m²) *
                </label>
                <input
                  id="sub-area"
                  type="number"
                  min={1}
                  step={0.5}
                  value={areaSqm}
                  onChange={(e) => setAreaSqm(e.target.value)}
                  className={INPUT_CLASS}
                />
                {errors.areaSqm && (
                  <p className="mt-1 text-xs text-[var(--danger-700)]">{errors.areaSqm}</p>
                )}
              </div>

              {propertyType !== "Đất nền" && (
                <>
                  <div>
                    <label htmlFor="sub-pn" className="block text-xs font-semibold text-[var(--navy-900)]">
                      Phòng ngủ
                    </label>
                    <input
                      id="sub-pn"
                      type="number"
                      min={0}
                      max={20}
                      value={bedrooms}
                      onChange={(e) => setBedrooms(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="sub-wc" className="block text-xs font-semibold text-[var(--navy-900)]">
                      Phòng tắm
                    </label>
                    <input
                      id="sub-wc"
                      type="number"
                      min={0}
                      max={20}
                      value={bathrooms}
                      onChange={(e) => setBathrooms(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                </>
              )}

              <div>
                <label htmlFor="sub-orient" className="block text-xs font-semibold text-[var(--navy-900)]">
                  Hướng nhà
                </label>
                <select
                  id="sub-orient"
                  value={orientation}
                  onChange={(e) => setOrientation(e.target.value)}
                  className={SELECT_CLASS}
                >
                  <option value="">Chưa rõ</option>
                  {ORIENTATIONS.map((ori) => (
                    <option key={ori} value={ori}>
                      {ori}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="sub-price" className="text-xs font-semibold text-[var(--navy-900)]">
                    Giá mong muốn ({priceUnit === "TY" ? "Tỷ" : "Triệu"})
                  </label>
                  <div className="flex rounded-lg bg-[var(--surface-bg)] p-0.5 text-[11px] font-semibold">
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
                  id="sub-price"
                  type="number"
                  min={0}
                  step="0.1"
                  disabled={negotiable}
                  value={priceValue}
                  onChange={(e) => setPriceValue(e.target.value)}
                  placeholder={priceUnit === "TY" ? "VD: 5.4" : "VD: 18"}
                  className={`${INPUT_CLASS} disabled:opacity-60`}
                />
                <label className="mt-1.5 inline-flex items-center gap-2 text-xs text-[var(--ink-600)]">
                  <input
                    type="checkbox"
                    checked={negotiable}
                    onChange={(e) => setNegotiable(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[var(--navy-900)]"
                  />
                  <span>Để giá thỏa thuận</span>
                </label>
              </div>

              <div>
                <label htmlFor="sub-title" className="block text-xs font-semibold text-[var(--navy-900)]">
                  Tiêu đề gợi ý (tùy chọn)
                </label>
                <input
                  id="sub-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Để trống để tự tạo tiêu đề chuẩn"
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          </div>

          {/* Cluster 2: Giấy tờ và ảnh */}
          <div
            id="cum-giay-to"
            className="scroll-mt-32 space-y-5 rounded-3xl bg-[var(--surface-card)] p-5 shadow-md sm:p-7"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--surface-slate)] text-[var(--navy-900)]">
                <FileText className="h-4 w-4" aria-hidden="true" />
              </span>
              <h3 className="font-display text-lg font-bold text-[var(--navy-900)]">
                2. Giấy tờ và ảnh
              </h3>
            </div>

            <div>
              <label htmlFor="sub-legal" className="block text-xs font-semibold text-[var(--navy-900)]">
                Giấy tờ hiện có
              </label>
              <select
                id="sub-legal"
                value={legalStatus}
                onChange={(e) => setLegalStatus(e.target.value)}
                className={SELECT_CLASS}
              >
                {LEGAL_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <ImageUploader
              mode="public"
              values={images}
              maxFiles={8}
              label="Ảnh bất động sản công khai (tối đa 8 ảnh)"
              helperText="Chụp mặt tiền/phòng khách, phòng ngủ, bếp và ban công. Mỗi ảnh <= 5 MB."
              onChange={setImages}
            />

            <div className="rounded-2xl bg-[var(--gold-100)]/45 p-4">
              <ImageUploader
                mode="private"
                values={privateDocImages}
                maxFiles={4}
                label="Ảnh giấy tờ pháp lý (tùy chọn, lưu bảo mật riêng)"
                helperText="Chỉ bộ phận kiểm duyệt xem khi đối chiếu, không hiển thị công khai."
                onChange={setPrivateDocImages}
              />
            </div>

            <div>
              <label htmlFor="sub-desc" className="block text-xs font-semibold text-[var(--navy-900)]">
                Mô tả thêm (tùy chọn)
              </label>
              <textarea
                id="sub-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Hiện trạng, nội thất, khung giờ thuận tiện xem nhà…"
                className="mt-1.5 w-full rounded-xl bg-[var(--surface-bg)] p-3 text-sm text-[var(--ink-900)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold-500)]"
              />
            </div>
          </div>

          {/* Cluster 3: Liên hệ */}
          <div
            id="cum-lien-he"
            className="scroll-mt-32 space-y-4 rounded-3xl bg-[var(--surface-card)] p-5 shadow-md sm:p-7"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--surface-slate)] text-[var(--navy-900)]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <h3 className="font-display text-lg font-bold text-[var(--navy-900)]">
                3. Liên hệ chủ nhà (bảo mật nội bộ)
              </h3>
            </div>
            <p className="text-xs text-[var(--ink-600)]">
              Số điện thoại chỉ dùng để {brandName} gọi xác minh và không hiển thị công khai.
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="sub-owner-name" className="block text-xs font-semibold text-[var(--navy-900)]">
                  Họ tên *
                </label>
                <input
                  id="sub-owner-name"
                  type="text"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="Họ và tên chủ nhà"
                  className={INPUT_CLASS}
                />
                {errors.ownerName && (
                  <p className="mt-1 text-xs text-[var(--danger-700)]">{errors.ownerName}</p>
                )}
              </div>

              <div>
                <label htmlFor="sub-owner-phone" className="block text-xs font-semibold text-[var(--navy-900)]">
                  Số điện thoại *
                </label>
                <input
                  id="sub-owner-phone"
                  type="tel"
                  value={ownerPhone}
                  onChange={(e) => setOwnerPhone(e.target.value)}
                  placeholder={`Số để ${brandName} xác minh`}
                  className={INPUT_CLASS}
                />
                {errors.ownerPhone && (
                  <p className="mt-1 text-xs text-[var(--danger-700)]">{errors.ownerPhone}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="sub-owner-email" className="block text-xs font-semibold text-[var(--navy-900)]">
                  Email (tùy chọn)
                </label>
                <input
                  id="sub-owner-email"
                  type="email"
                  value={ownerEmail}
                  onChange={(e) => setOwnerEmail(e.target.value)}
                  placeholder="Email nhận thông báo kiểm duyệt"
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div>
              <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[var(--ink-700)]">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[var(--navy-900)]"
                />
                <span>
                  Tôi xác nhận có quyền đăng tài sản này và đồng ý để {brandName} liên hệ kiểm duyệt.
                </span>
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
              {submitting ? (
                <Loader2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Send className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{submitting ? "Đang gửi hồ sơ…" : "Gửi tin chờ duyệt"}</span>
            </button>
          </div>
        </form>

        <SubmissionSidebar
          transactionType={transactionType}
          propertyType={propertyType}
          region={region}
          district={district}
          areaSqm={areaSqm}
          legalStatus={legalStatus}
          previewTitle={previewTitle}
          priceMillion={computedPriceMillion}
          coverImage={images[0]}
          checklistRows={checklistRows}
        />
      </div>
    </section>
  );
}
